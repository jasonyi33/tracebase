import hashlib
import uuid
import time
import asyncio
from typing import List, Dict, Optional, Any
from datetime import datetime, timezone
import json
import random
import string

# Import ConsentRecord model
from app.models.consent import ConsentRecord
import logging

logger = logging.getLogger(__name__)

class MockBlockchainService:
    """
    Mock blockchain service for development before real Midnight integration.
    Simulates blockchain anchoring with fake transaction IDs and proofs.
    """
    
    def __init__(self):
        self.anchored_data = {}
        self.block_height = 1000000  # Start with arbitrary block height
        # Commitment-nullifier state
        self.commitments: Dict[str, bool] = {}
        self.nullifiers: Dict[str, bool] = {}
        self.nullifier_to_model: Dict[str, str] = {}
    
    def _generate_mock_tx_id(self) -> str:
        """Generate a fake transaction ID that looks like a blockchain TX ID"""
        random_hex = ''.join(random.choices(string.hexdigits.lower(), k=64))
        return f"0x{random_hex}"
    
    def _generate_mock_block(self) -> Dict[str, Any]:
        """Generate a fake block with timestamp and height"""
        self.block_height += 1
        return {
            "height": self.block_height,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "hash": f"0x{hashlib.sha256(str(self.block_height).encode()).hexdigest()}"
        }
    
    def _create_mock_merkle_proof(self, leaf_hash: str, root_hash: str) -> List[str]:
        """Create a fake Merkle proof path"""
        # Generate 4-7 random hashes to simulate a Merkle proof path
        path_length = random.randint(4, 7)
        path = []
        
        for _ in range(path_length):
            random_hash = hashlib.sha256(str(uuid.uuid4()).encode()).hexdigest()
            path.append(f"0x{random_hash}")
        
        return path
    
    async def anchor_batch(self, hashes: List[str]) -> Dict[str, Any]:
        """
        Simulate anchoring a batch of hashes to the blockchain.
        Returns fake transaction details.
        """
        # Create a fake Merkle root
        concatenated = "".join(hashes)
        root_hash = f"0x{hashlib.sha256(concatenated.encode()).hexdigest()}"
        
        # Create fake transaction
        tx_id = self._generate_mock_tx_id()
        block = self._generate_mock_block()
        
        # Store the anchored data for later verification
        self.anchored_data[root_hash] = {
            "tx_id": tx_id,
            "block": block,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "leaf_count": len(hashes)
        }
        
        # Simulate network delay (0.5-1.5 seconds)
        await asyncio.sleep(random.uniform(0.5, 1.5))
        
        return {
            "tx_id": tx_id,
            "block_number": block["height"],
            "block_timestamp": block["timestamp"],
            "merkle_root": root_hash,
            "simulated": True  # Flag that this is a mock response
        }
    
    async def verify_hash(self, hash_value: str, tx_id: str) -> bool:
        """
        Simulate verification of a hash against a transaction.
        Always returns True for existing mock transactions.
        """
        # Check if the transaction exists in our mock data
        for root_hash, data in self.anchored_data.items():
            if data["tx_id"] == tx_id:
                # Simulate network delay (0.2-0.5 seconds)
                await asyncio.sleep(random.uniform(0.2, 0.5))
                return True
        
        return False
    
    async def verify_merkle_proof(self, leaf_hash: str, merkle_root: str, merkle_path: List[str]) -> bool:
        """
        Simulate verification of a Merkle proof.
        Always returns True for valid format inputs in mock mode.
        """
        # Very basic format validation
        if not leaf_hash or not merkle_root or not merkle_path:
            return False
        
        if not leaf_hash.startswith("0x") or not merkle_root.startswith("0x"):
            return False
        
        # Check if the root exists in our mock data
        if merkle_root in self.anchored_data:
            # Simulate network delay (0.2-0.5 seconds)
            await asyncio.sleep(random.uniform(0.2, 0.5))
            return True
        
        return False
    
    async def get_transaction_status(self, tx_id: str) -> Dict[str, Any]:
        """
        Get the status of a transaction.
        Returns fake confirmation data.
        """
        # Check if the transaction exists in our mock data
        for root_hash, data in self.anchored_data.items():
            if data["tx_id"] == tx_id:
                # Simulate network delay (0.2-0.5 seconds)
                await asyncio.sleep(random.uniform(0.2, 0.5))
                return {
                    "tx_id": tx_id,
                    "status": "confirmed",
                    "block_number": data["block"]["height"],
                    "confirmations": random.randint(5, 20),
                    "timestamp": data["timestamp"],
                    "simulated": True
                }
        
        # Transaction not found
        return {
            "tx_id": tx_id,
            "status": "not_found",
            "simulated": True
        }
    
    def generate_proof_hash(self, consent_data: Dict[str, Any]) -> str:
        """
        Generate a hash for consent data that will be anchored to blockchain.
        Uses SHA-256 to create a deterministic hash of the consent data.
        """
        # Create a stable representation of the consent data for hashing
        hashable_data = {
            "user_id_hash": consent_data.get("user_id_hash"),
            "company_id": consent_data.get("company_id"),
            "policy_id": consent_data.get("policy_id"),
            "policy_version": consent_data.get("policy_version"),
            "purposes": sorted(consent_data.get("purposes", [])),
            "data_types": sorted(consent_data.get("data_types", [])),
            "retention_period": consent_data.get("retention_period"),
            "created_at": consent_data.get("created_at"),
        }
        
        # Convert to sorted JSON string for consistent hashing
        json_str = json.dumps(hashable_data, sort_keys=True)
        
        # Create hash and return with 0x prefix for blockchain compatibility
        return f"0x{hashlib.sha256(json_str.encode()).hexdigest()}"

    # =========================================================================
    # Interface-Compliant Methods (BlockchainServiceInterface)
    # =========================================================================

    async def anchor_consent(
        self,
        proof_hash: str,
        consent_id: str
    ) -> Dict[str, Any]:
        """
        Anchor a single consent proof hash to the blockchain (mock).

        Args:
            proof_hash: SHA-256 hash of consent data
            consent_id: Unique consent identifier for tracking

        Returns:
            Dict with blockchain_tx_id, status, anchored_at, simulated
        """
        # Simulate network delay
        await asyncio.sleep(random.uniform(0.3, 0.8))

        tx_id = self._generate_mock_tx_id()
        block = self._generate_mock_block()

        # Store for later verification
        self.anchored_data[proof_hash] = {
            "tx_id": tx_id,
            "block": block,
            "consent_id": consent_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        return {
            "blockchain_tx_id": tx_id,
            "status": "anchored",
            "anchored_at": datetime.now(timezone.utc).isoformat(),
            "merkle_root": f"0x{hashlib.sha256(proof_hash.encode()).hexdigest()}",
            "merkle_proof": self._create_mock_merkle_proof(proof_hash, "0x0"),
            "leaf_index": 0,
            "simulated": True,
        }

    async def verify_proof(
        self,
        proof_hash: str,
        merkle_proof: List[str],
        merkle_root: str
    ) -> bool:
        """
        Verify that a consent proof hash was included in a Merkle tree batch (mock).
        Delegates to existing verify_merkle_proof().
        """
        return await self.verify_merkle_proof(proof_hash, merkle_root, merkle_proof)

    async def get_transaction(self, tx_id: str) -> Dict[str, Any]:
        """
        Retrieve transaction details from the blockchain (mock).
        Delegates to existing get_transaction_status().
        """
        result = await self.get_transaction_status(tx_id)
        result["simulated"] = True
        return result
        
    async def get_pending_consents(self, db_session=None) -> List[ConsentRecord]:
        """
        Mock implementation for getting pending consents.
        In a real implementation, this would query the database.
        
        Args:
            db_session: Optional database session
            
        Returns:
            List of ConsentRecord objects with pending_anchor status
        """
        # This is a mock method that should be called from the main BlockchainService class
        # which passes the actual db_session
        if not db_session:
            return []
        
        try:
            # Use string-based queries for SQLAlchemy
            query = db_session.query(ConsentRecord)
            filtered = query.filter(ConsentRecord.status == "pending_anchor")
            ordered = filtered.order_by(ConsentRecord.created_at)
            limited = ordered.limit(100)  # Limit batch size
            
            return limited.all()
        except Exception as e:
            logger.error("Error getting pending consents: {e}")
            return []
    
    async def anchor_pending_consents(self, db_session=None, merkle_tree=None) -> Dict[str, Any]:
        """
        Mock implementation for batch anchoring of pending consents.
        
        Args:
            db_session: Optional database session
            merkle_tree: Optional MerkleTree service
            
        Returns:
            Dict with operation result
        """
        # This method should be called from the main BlockchainService class
        if not db_session or not merkle_tree:
            return {"success": False, "error": "No database session or merkle tree service"}
        
        try:
            # Get pending consents
            pending_consents = await self.get_pending_consents(db_session)
            
            if not pending_consents:
                return {"success": True, "message": "No pending consents to anchor"}
            
            # Extract hashes from consent records
            hashes = []
            for consent in pending_consents:
                if hasattr(consent, 'proof_hash') and consent.proof_hash:
                    hashes.append(consent.proof_hash)
            
            if not hashes:
                return {"success": False, "error": "No valid proof hashes found"}
            
            # In the mock implementation, we'll create a fake merkle root
            concatenated = "".join(hashes)
            merkle_root = f"0x{hashlib.sha256(concatenated.encode()).hexdigest()}"
            
            # Simulate anchoring to blockchain
            result = await self.anchor_batch([merkle_root])
            tx_id = result.get("tx_id")
            
            # Update consents with blockchain info
            timestamp = datetime.now(timezone.utc)
            
            for consent in pending_consents:
                if consent.proof_hash in hashes:
                    # Create a fake merkle proof - ensure proof_hash is a string
                    proof_hash = str(consent.proof_hash) if consent.proof_hash is not None else ""
                    proof = self._create_mock_merkle_proof(proof_hash, merkle_root)
                    
                    # Update consent
                    consent.status = "anchored"
                    consent.blockchain_tx_id = tx_id
                    consent.merkle_path = json.dumps(proof)
                    consent.anchored_at = timestamp
            
            # Commit changes to database
            db_session.commit()
            
            return {
                "success": True,
                "tx_id": tx_id,
                "merkle_root": merkle_root,
                "consents_anchored": len(pending_consents)
            }
            
        except Exception as e:
            if db_session:
                db_session.rollback()
            return {"success": False, "error": str(e)}

    # =========================================================================
    # Commitment-Nullifier Methods
    # =========================================================================

    def _compute_commitment(
        self, dataset_hash: str, user_id: int, salt: str
    ) -> str:
        """
        Compute commitment = SHA-256(dataset_hash || user_id_le32 || salt).
        Mirrors the on-chain persistentCommit serialization (canonical form).
        """
        import struct
        data = (
            bytes.fromhex(dataset_hash)
            + struct.pack("<I", user_id)
            + bytes.fromhex(salt)
        )
        return hashlib.sha256(data).hexdigest()

    def _compute_nullifier(self, commitment: str, model_id: str) -> str:
        """
        Compute nullifier = SHA-256(commitment || model_id).
        Mirrors the on-chain persistentHash serialization.
        """
        data = bytes.fromhex(commitment) + bytes.fromhex(model_id)
        return hashlib.sha256(data).hexdigest()

    async def create_commitment(
        self, dataset_hash: str, user_id: int, salt: str
    ) -> Dict[str, Any]:
        """
        Create a commitment to a dataset-user pair (mock).

        Args:
            dataset_hash: 32-byte hex hash of the dataset
            user_id: uint32 user identifier
            salt: 32-byte hex random salt (kept private)

        Returns:
            Dict with commitment hash and transaction details
        """
        commitment = self._compute_commitment(dataset_hash, user_id, salt)
        self.commitments[commitment] = True

        tx_id = self._generate_mock_tx_id()
        block = self._generate_mock_block()

        return {
            "commitment": commitment,
            "blockchain_tx_id": tx_id,
            "block_number": block["height"],
            "simulated": True,
        }

    async def spend_commitment(
        self,
        commitment: str,
        model_id: str,
        dataset_hash: str,
        user_id: int,
        salt: str,
    ) -> Dict[str, Any]:
        """
        Spend a commitment by linking it to a model, producing a nullifier (mock).

        Args:
            commitment: 32-byte hex commitment to spend
            model_id: 32-byte hex model identifier
            dataset_hash: 32-byte hex dataset hash (for witness verification)
            user_id: uint32 user identifier (for witness verification)
            salt: 32-byte hex salt (for witness verification)

        Returns:
            Dict with nullifier hash and transaction details

        Raises:
            ValueError: if witness doesn't match, commitment unknown, or double-spend
        """
        # Verify witness
        expected = self._compute_commitment(dataset_hash, user_id, salt)
        if expected != commitment:
            raise ValueError("Invalid commitment witness")

        # Check commitment exists
        if commitment not in self.commitments:
            raise ValueError("Unknown commitment")

        # Compute nullifier and check for double-spend
        nullifier = self._compute_nullifier(commitment, model_id)
        if nullifier in self.nullifiers:
            raise ValueError("Commitment already spent for this model")

        # Record nullifier
        self.nullifiers[nullifier] = True
        self.nullifier_to_model[nullifier] = model_id

        tx_id = self._generate_mock_tx_id()
        block = self._generate_mock_block()

        return {
            "nullifier": nullifier,
            "blockchain_tx_id": tx_id,
            "block_number": block["height"],
            "simulated": True,
        }

# Import needed for the sleep function
import asyncio