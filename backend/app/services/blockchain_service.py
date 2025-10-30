"""
Blockchain service factory for creating the appropriate blockchain service.
"""
import logging
from typing import Dict, List, Any, Optional, Union
import hashlib
import json
from datetime import datetime, timezone

from app.core.config import settings
from app.services.merkle_tree import MerkleTreeService
from app.models.consent import ConsentRecord
from app.services.mock_blockchain_service import MockBlockchainService

# Import the MidnightBlockchainService and init_anchoring_job only if they exist
try:
    from app.services.midnight_blockchain_service import MidnightBlockchainService
except ImportError:
    # Create a mock version if the real implementation doesn't exist yet
    class MidnightBlockchainService(MockBlockchainService):
        pass

try:
    from app.services.anchoring_job import init_anchoring_job
except ImportError:
    def init_anchoring_job(*args, **kwargs):
        return None

logger = logging.getLogger(__name__)

class BaseBlockchainService:
    """
    Base blockchain service with common functionality
    """
    
    def __init__(self):
        self.merkle_tree = MerkleTreeService()
        
    def generate_proof_hash(self, consent_data: Dict[str, Any]) -> str:
        """
        Generate a deterministic hash of consent data for blockchain anchoring
        
        Args:
            consent_data: Dict with consent data
            
        Returns:
            SHA-256 hash as hexadecimal string
        """
        # Sort keys for deterministic JSON serialization
        normalized_data = json.dumps(consent_data, sort_keys=True)
        
        # Generate SHA-256 hash
        proof_hash = hashlib.sha256(normalized_data.encode('utf-8')).hexdigest()
        
        # Add 0x prefix for consistency with blockchain hashes
        return f"0x{proof_hash}"

class BlockchainService:
    """
    Service class for blockchain operations.
    Acts as a facade for the real implementation (mock or Midnight).
    """
    
    def __init__(self, db_session=None, use_mock=True):
        """
        Initialize the blockchain service.
        
        Args:
            db_session: Database session for queries and updates
            use_mock: Whether to use the mock implementation (default: True)
        """
        self.db_session = db_session
        
        # Use the mock implementation for development or real implementation for production
        if use_mock:
            self.client = MockBlockchainService()
            logger.info("Using mock blockchain service for development")
        else:
            # Use the real Midnight blockchain service
            self.client = MidnightBlockchainService()
            logger.info(f"Using Midnight blockchain service on {settings.MIDNIGHT_NETWORK}")
            
        self.merkle_tree = MerkleTreeService()
        
        # Initialize anchoring job
        if db_session:
            self.anchoring_job = init_anchoring_job(db_session, self)
        
        logger.info("Blockchain service initialized with mock client")
    
    def generate_proof_hash(self, consent_data: Dict[str, Any]) -> str:
        """
        Generate a hash for consent data that will be anchored to blockchain.
        Uses SHA-256 to create a deterministic hash of the consent data.
        
        Args:
            consent_data: Dictionary containing consent data
            
        Returns:
            str: Proof hash with 0x prefix
        """
        return self.client.generate_proof_hash(consent_data)
    
    async def anchor_hash(self, hash_value: str) -> Dict[str, Any]:
        """
        Anchor a single hash to the blockchain.
        
        Args:
            hash_value: Hash to anchor
            
        Returns:
            Dict: Transaction result with tx_id
        """
        return await self.client.anchor_batch([hash_value])
    
    async def anchor_batch(self, hashes: List[str]) -> Dict[str, Any]:
        """
        Anchor a batch of hashes to the blockchain.
        
        Args:
            hashes: List of hashes to anchor
            
        Returns:
            Dict: Transaction result with tx_id and merkle_root
        """
        # Filter out None values
        valid_hashes = [h for h in hashes if h is not None]
        if not valid_hashes:
            return {"success": False, "error": "No valid hashes to anchor"}
            
        return await self.client.anchor_batch(valid_hashes)
    
    async def verify_hash(self, hash_value: str, tx_id: str) -> bool:
        """
        Verify if a hash is included in a blockchain transaction.
        
        Args:
            hash_value: Hash to verify
            tx_id: Transaction ID
            
        Returns:
            bool: True if hash is verified
        """
        if not hash_value or not tx_id:
            return False
        return await self.client.verify_hash(hash_value, tx_id)
    
    async def verify_merkle_proof(self, leaf_hash: str, merkle_root: str, merkle_path: List[str]) -> bool:
        """
        Verify a Merkle proof for a given hash.
        
        Args:
            leaf_hash: Hash to verify
            merkle_root: Merkle root hash
            merkle_path: Merkle proof path
            
        Returns:
            bool: True if proof is valid
        """
        if not leaf_hash or not merkle_root or not merkle_path:
            return False
        return await self.client.verify_merkle_proof(leaf_hash, merkle_root, merkle_path)
    
    async def get_transaction_status(self, tx_id: str) -> Dict[str, Any]:
        """
        Get the status of a blockchain transaction.
        
        Args:
            tx_id: Transaction ID
            
        Returns:
            Dict: Transaction status
        """
        if not tx_id:
            return {"status": "invalid", "error": "No transaction ID provided"}
        return await self.client.get_transaction_status(tx_id)
    
    async def get_pending_consents(self) -> List[ConsentRecord]:
        """
        Get all consent records with pending_anchor status.
        
        Returns:
            List: List of consent records
        """
        if not self.db_session:
            logger.error("No database session available")
            return []
        
        try:
            # Use string-based queries instead of attribute access
            query = self.db_session.query(ConsentRecord)
            filtered = query.filter(ConsentRecord.status == "pending_anchor")
            ordered = filtered.order_by(ConsentRecord.created_at)
            limited = ordered.limit(100)  # Limit batch size
            
            return limited.all()
        except Exception as e:
            logger.error(f"Error getting pending consents: {e}")
            return []
    
    async def anchor_pending_consents(self) -> Dict[str, Any]:
        """
        Process all pending consents and anchor them to blockchain.
        This is called by the cron job/scheduler.
        
        Returns:
            Dict: Result of operation
        """
        logger.info("Starting batch anchoring of pending consents")
        
        if not self.db_session:
            logger.error("No database session available")
            return {"success": False, "error": "No database session"}
        
        try:
            # Get pending consents
            pending_consents = await self.get_pending_consents()
            
            if not pending_consents:
                logger.info("No pending consents to anchor")
                return {"success": True, "message": "No pending consents to anchor"}
            
            logger.info(f"Found {len(pending_consents)} pending consents to anchor")
            
            # Extract hashes from consent records and filter None values
            hashes = []
            for consent in pending_consents:
                if hasattr(consent, 'proof_hash') and consent.proof_hash:
                    hashes.append(consent.proof_hash)
            
            if not hashes:
                logger.warning("No valid proof hashes found in pending consents")
                return {"success": False, "error": "No valid proof hashes found"}
            
            # Build Merkle tree
            merkle_root = self.merkle_tree.build_tree(hashes)
            
            if not merkle_root:
                logger.error("Failed to generate Merkle root")
                return {"success": False, "error": "Failed to generate Merkle root"}
            
            logger.info(f"Generated Merkle root: {merkle_root}")
            
            # Anchor root hash to blockchain
            result = await self.anchor_batch([merkle_root])
            tx_id = result.get("tx_id")
            
            if not tx_id:
                logger.error("Failed to get transaction ID from anchoring result")
                return {"success": False, "error": "Failed to anchor to blockchain"}
            
            logger.info(f"Successfully anchored to blockchain, TX ID: {tx_id}")
            
            # Update consents with blockchain info
            timestamp = datetime.now(timezone.utc)
            update_count = 0
            
            for i, consent in enumerate(pending_consents):
                try:
                    if consent.proof_hash in hashes:
                        idx = hashes.index(consent.proof_hash)
                        # Ensure proof_hash is a string before passing to get_proof
                        proof_hash_str = str(consent.proof_hash) if consent.proof_hash is not None else ""
                        proof = self.merkle_tree.get_proof(proof_hash_str)
                        
                        # Serialize proof to JSON string for storage
                        serialized_proof = self.merkle_tree.serialize_proof(proof)
                        
                        # Update consent attributes
                        consent.status = "anchored"
                        consent.blockchain_tx_id = tx_id
                        # Store as JSON string, database model should expect this
                        consent.merkle_path = json.dumps(proof) if proof else "[]"
                        consent.anchored_at = timestamp
                        update_count += 1
                except Exception as e:
                    logger.error(f"Error updating consent {consent.consent_id}: {e}")
            
            # Commit changes to database
            self.db_session.commit()
            logger.info(f"Updated {update_count} consents with blockchain info")
            
            return {
                "success": True,
                "tx_id": tx_id,
                "merkle_root": merkle_root,
                "consents_anchored": update_count
            }
            
        except Exception as e:
            logger.error(f"Error in batch anchoring: {str(e)}")
            if self.db_session:
                self.db_session.rollback()
            return {"success": False, "error": str(e)}