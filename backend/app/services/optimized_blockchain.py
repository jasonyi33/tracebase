from typing import List, Dict, Any, Optional, Tuple
import time
import logging
import asyncio
from functools import lru_cache
from datetime import datetime
import hashlib
import json

from app.models.consent import ConsentRecord
from app.services.merkle_tree import MerkleTree

logger = logging.getLogger(__name__)

class OptimizedBlockchainService:
    """
    Optimized blockchain service for efficient consent anchoring
    Implements performance improvements:
    - Caching for Merkle roots
    - Adaptive batch timing
    - Improved error handling with retry logic
    """

    def __init__(self, db, midnight_client, config):
        self.db = db
        self.midnight_client = midnight_client
        self.config = config
        self.merkle_tree = MerkleTree()
        
        # Configuration with defaults
        self.batch_size_min = config.get("BATCH_SIZE_MIN", 10)
        self.batch_size_optimal = config.get("BATCH_SIZE_OPTIMAL", 100)
        self.batch_size_max = config.get("BATCH_SIZE_MAX", 1000)
        self.batch_timeout_min = config.get("BATCH_TIMEOUT_MIN", 60)  # 1 minute
        self.batch_timeout_max = config.get("BATCH_TIMEOUT_MAX", 900)  # 15 minutes
        self.max_retries = config.get("MAX_RETRIES", 3)
        
        # Internal state
        self._last_batch_time = time.time()
        self._current_batch_timeout = self.batch_timeout_max

    @lru_cache(maxsize=100)
    def _calculate_merkle_root(self, hashes_tuple: Tuple[str]):
        """
        Calculate Merkle root from a tuple of hashes
        Uses LRU cache to avoid recalculating for the same hashes
        """
        # Convert tuple back to list (tuples needed for lru_cache)
        hashes = list(hashes_tuple)
        
        # Build Merkle tree and return root
        self.merkle_tree.build_tree(hashes)
        return self.merkle_tree.get_root()

    def _calculate_batch_timeout(self, pending_count: int) -> int:
        """
        Calculate adaptive batch timeout based on pending consent count
        Returns timeout in seconds
        """
        if pending_count >= self.batch_size_optimal:
            # Many pending consents - process quickly
            return self.batch_timeout_min
        
        # Scale timeout linearly based on pending count
        scale_factor = 1.0 - (pending_count / self.batch_size_optimal)
        timeout = self.batch_timeout_min + scale_factor * (self.batch_timeout_max - self.batch_timeout_min)
        
        # Ensure within bounds
        return max(self.batch_timeout_min, min(int(timeout), self.batch_timeout_max))

    async def get_pending_consents(self) -> List[ConsentRecord]:
        """Get all consent records with pending_anchor status"""
        # This is a placeholder - actual implementation would depend on your ORM
        query = (
            self.db.query(ConsentRecord)
            .filter(ConsentRecord.status == "pending_anchor")
            .order_by(ConsentRecord.created_at.asc())
            .limit(self.batch_size_max)
        )
        return await query.all()

    async def anchor_batch(self, pending_consents: List[ConsentRecord]) -> Dict[str, Any]:
        """
        Anchor a batch of consent records to the blockchain
        Implements optimized batching with retry logic
        """
        if not pending_consents:
            return {"success": True, "skipped": True, "message": "No pending consents to anchor"}
        
        start_time = time.time()
        batch_size = len(pending_consents)
        
        try:
            # Extract hashes from consent records
            hashes = [consent.proof_hash for consent in pending_consents]
            
            # Calculate Merkle root using cached function
            # Convert list to tuple for cache key
            root = self._calculate_merkle_root(tuple(hashes))
            
            # Generate proofs for each consent hash
            proofs = [self.merkle_tree.get_proof(hash_val) for hash_val in hashes]
            
            # Submit root hash to blockchain with retry logic
            tx_id = await self._submit_to_blockchain_with_retry(root)
            
            # Update consent records with blockchain info
            timestamp = datetime.now()
            for i, consent in enumerate(pending_consents):
                await self._update_consent(
                    consent.consent_id,
                    {
                        "status": "anchored",
                        "blockchain_tx_id": tx_id,
                        "merkle_path": proofs[i],
                        "anchored_at": timestamp,
                    }
                )
            
            duration_ms = int((time.time() - start_time) * 1000)
            logger.info(f"Successfully anchored batch of {batch_size} consents in {duration_ms}ms", {
                "tx_id": tx_id,
                "batch_size": batch_size,
                "duration_ms": duration_ms,
            })
            
            # Update batch timing metrics
            self._last_batch_time = time.time()
            
            return {
                "success": True,
                "tx_id": tx_id,
                "batch_size": batch_size,
                "duration_ms": duration_ms,
                "merkle_root": root,
            }
            
        except Exception as e:
            duration_ms = int((time.time() - start_time) * 1000)
            logger.error(f"Failed to anchor batch after {duration_ms}ms", {
                "error": str(e),
                "batch_size": batch_size,
                "duration_ms": duration_ms,
            })
            
            # Propagate the exception to be handled by the caller
            raise

    async def _submit_to_blockchain_with_retry(self, merkle_root: str) -> str:
        """
        Submit Merkle root to blockchain with retry logic
        Returns transaction ID on success
        """
        retries = 0
        last_error = None
        
        while retries <= self.max_retries:
            try:
                # Add delay for retries using exponential backoff
                if retries > 0:
                    backoff_seconds = 2 ** (retries - 1)  # 1s, 2s, 4s, etc.
                    logger.info(f"Retry {retries}/{self.max_retries} for anchoring, waiting {backoff_seconds}s")
                    await asyncio.sleep(backoff_seconds)
                
                # Attempt to submit to blockchain
                tx_id = await self.midnight_client.anchor_hash(merkle_root)
                return tx_id
                
            except Exception as e:
                retries += 1
                last_error = e
                logger.warning(f"Blockchain anchoring attempt {retries} failed: {str(e)}")
        
        # If we get here, all retries failed
        raise Exception(f"Failed to anchor after {self.max_retries} retries: {str(last_error)}")

    async def _update_consent(self, consent_id: str, update_data: Dict[str, Any]):
        """Update a consent record with the provided data"""
        # This is a placeholder - actual implementation would depend on your ORM
        consent = await self.db.get(ConsentRecord, consent_id)
        
        for key, value in update_data.items():
            setattr(consent, key, value)
        
        await self.db.commit()

    async def process_pending_consents(self) -> Dict[str, Any]:
        """
        Main function to process all pending consents
        Implements adaptive batch timing
        """
        # Get pending consents
        pending_consents = await self.get_pending_consents()
        pending_count = len(pending_consents)
        
        # Calculate if batch should be processed now
        time_since_last_batch = time.time() - self._last_batch_time
        current_timeout = self._calculate_batch_timeout(pending_count)
        
        # Decide whether to process batch based on count and timing
        should_process = (
            (pending_count >= self.batch_size_optimal) or  # Enough consents to process efficiently
            (pending_count > 0 and time_since_last_batch >= current_timeout)  # Timeout reached with some consents
        )
        
        if not should_process:
            remaining_time = int(current_timeout - time_since_last_batch)
            return {
                "success": True,
                "action": "wait",
                "pending_count": pending_count,
                "next_batch_in": remaining_time,
                "message": f"Waiting for more consents or timeout ({remaining_time}s remaining)"
            }
        
        # Process the batch
        if pending_count > 0:
            result = await self.anchor_batch(pending_consents)
            
            # Update adaptive timeout based on new pending count
            new_pending_count = await self.db.query(ConsentRecord).filter(
                ConsentRecord.status == "pending_anchor"
            ).count()
            
            self._current_batch_timeout = self._calculate_batch_timeout(new_pending_count)
            
            return {
                **result,
                "action": "processed",
                "pending_count": pending_count,
                "remaining_count": new_pending_count,
                "next_batch_in": self._current_batch_timeout,
            }
        
        return {"success": True, "action": "none", "message": "No pending consents to process"}

    def get_status(self) -> Dict[str, Any]:
        """Get current status of the blockchain service"""
        return {
            "last_batch_time": datetime.fromtimestamp(self._last_batch_time).isoformat(),
            "current_batch_timeout": self._current_batch_timeout,
            "next_batch_no_later_than": datetime.fromtimestamp(
                self._last_batch_time + self._current_batch_timeout
            ).isoformat(),
        }

# For testing and demonstration
def calculate_hash(data: Dict[str, Any]) -> str:
    """Calculate SHA-256 hash of data object"""
    data_json = json.dumps(data, sort_keys=True)
    return hashlib.sha256(data_json.encode()).hexdigest()