"""
Blockchain Service Factory Pattern

This factory provides a single interface for blockchain operations that automatically
switches between mock and real implementations based on environment configuration.

Dev2: Use get_blockchain_service() everywhere you need blockchain functionality.
      It automatically returns MockBlockchainService when USE_MOCK_BLOCKCHAIN=true.

Dev1: When you complete MidnightBlockchainService, just flip the environment variable
      and all code automatically uses the real blockchain. No code changes needed!
"""

from typing import Union
from app.core.config import settings
from app.services.mock_blockchain_service import MockBlockchainService

# Import will be added by dev1 when ready:
# from app.services.midnight_blockchain_service import MidnightBlockchainService


class BlockchainServiceInterface:
    """
    Interface contract between dev1 and dev2.

    Both MockBlockchainService and MidnightBlockchainService must implement these methods.
    This ensures dev2's code works with either implementation.
    """

    async def anchor_consent(self, proof_hash: str, consent_id: str) -> dict:
        """
        Anchor a single consent proof hash to the blockchain.

        Args:
            proof_hash: SHA-256 hash of consent data
            consent_id: Unique consent identifier for tracking

        Returns:
            {
                "blockchain_tx_id": str,  # Transaction ID on blockchain
                "status": str,            # "anchored" or "pending"
                "anchored_at": str,       # ISO 8601 timestamp
                "simulated": bool         # True for mock, False for real
            }
        """
        raise NotImplementedError

    async def anchor_batch(self, proof_hashes: list[dict[str, str]]) -> dict:
        """
        Anchor a batch of consent hashes using Merkle tree for cost efficiency.

        Args:
            proof_hashes: List of {"proof_hash": str, "consent_id": str}

        Returns:
            {
                "blockchain_tx_id": str,     # Transaction ID
                "merkle_root": str,          # Root hash of Merkle tree
                "batch_size": int,           # Number of consents in batch
                "proofs": [                  # Individual Merkle proofs
                    {
                        "consent_id": str,
                        "merkle_path": [str],  # Path to root
                        "leaf_index": int
                    }
                ],
                "simulated": bool            # True for mock, False for real
            }
        """
        raise NotImplementedError

    async def verify_proof(self, proof_hash: str, merkle_proof: list[str],
                          merkle_root: str) -> bool:
        """
        Verify that a consent proof hash was included in a Merkle tree batch.

        Args:
            proof_hash: SHA-256 hash to verify
            merkle_proof: Path from leaf to root
            merkle_root: Root hash anchored on blockchain

        Returns:
            True if proof is valid, False otherwise
        """
        raise NotImplementedError

    async def get_transaction(self, tx_id: str) -> dict:
        """
        Retrieve transaction details from the blockchain.

        Args:
            tx_id: Blockchain transaction ID

        Returns:
            {
                "tx_id": str,
                "block_number": int,
                "block_timestamp": str,
                "status": str,           # "confirmed", "pending", or "failed"
                "merkle_root": str,
                "simulated": bool
            }
        """
        raise NotImplementedError

    async def create_commitment(
        self, dataset_hash: str, user_id: int, salt: str
    ) -> dict:
        """
        Create a commitment to a dataset-user pair for provenance tracking.

        Args:
            dataset_hash: 32-byte hex hash of the dataset
            user_id: uint32 user identifier
            salt: 32-byte hex random salt (kept private)

        Returns:
            {
                "commitment": str,         # 32-byte hex commitment hash
                "blockchain_tx_id": str,   # Transaction ID on blockchain
                "block_number": int,       # Block number
                "simulated": bool          # True for mock, False for real
            }
        """
        raise NotImplementedError

    async def spend_commitment(
        self,
        commitment: str,
        model_id: str,
        dataset_hash: str,
        user_id: int,
        salt: str,
    ) -> dict:
        """
        Spend a commitment by linking it to a model, producing a nullifier.

        Args:
            commitment: 32-byte hex commitment to spend
            model_id: 32-byte hex model identifier
            dataset_hash: 32-byte hex dataset hash (witness)
            user_id: uint32 user identifier (witness)
            salt: 32-byte hex salt (witness)

        Returns:
            {
                "nullifier": str,          # 32-byte hex nullifier hash
                "blockchain_tx_id": str,   # Transaction ID on blockchain
                "block_number": int,       # Block number
                "simulated": bool          # True for mock, False for real
            }

        Raises:
            ValueError: if witness doesn't match, commitment unknown, or double-spend
        """
        raise NotImplementedError

    async def generate_proof_hash(self, consent_data: dict) -> str:
        """
        Generate SHA-256 hash of consent data for blockchain anchoring.

        Args:
            consent_data: {
                "user_id": str,
                "purposes": [str],
                "data_types": [str],
                "policy_version": str,
                "timestamp": str
            }

        Returns:
            "0x" + 64-character hex string (SHA-256 hash)
        """
        raise NotImplementedError


def get_blockchain_service() -> Union[MockBlockchainService, "MidnightBlockchainService"]:
    """
    Factory function that returns the appropriate blockchain service implementation.

    **Dev2: Use this function everywhere you need blockchain functionality!**

    Example usage:
        from app.services.blockchain_factory import get_blockchain_service

        blockchain = get_blockchain_service()
        result = await blockchain.anchor_consent(proof_hash, consent_id)

    Returns:
        MockBlockchainService if USE_MOCK_BLOCKCHAIN=true (dev2 development)
        MidnightBlockchainService if USE_MOCK_BLOCKCHAIN=false (production)
    """
    if settings.USE_MOCK_BLOCKCHAIN:
        return MockBlockchainService()
    else:
        # Dev1: MidnightBlockchainService is ready — import and return it
        from app.services.midnight_blockchain_service import MidnightBlockchainService
        return MidnightBlockchainService()


# Singleton instance for caching (optional performance optimization)
_blockchain_service_instance = None

def get_blockchain_service_singleton() -> Union[MockBlockchainService, "MidnightBlockchainService"]:
    """
    Same as get_blockchain_service() but caches the instance for reuse.

    Use this if you want to reuse the same service instance across multiple requests
    (saves initialization overhead). Most endpoints can just use get_blockchain_service().
    """
    global _blockchain_service_instance

    if _blockchain_service_instance is None:
        _blockchain_service_instance = get_blockchain_service()

    return _blockchain_service_instance


def validate_blockchain_service_config() -> None:
    """
    Validate blockchain service configuration on startup.
    Logs the active service type and relevant configuration.
    """
    import logging
    logger = logging.getLogger(__name__)

    service = get_blockchain_service()

    if settings.USE_MOCK_BLOCKCHAIN:
        logger.info("✅ Mock blockchain service active (development mode)")
    else:
        logger.info("✅ Midnight blockchain service active (production mode)")
        logger.info(f"   Network: {settings.MIDNIGHT_NETWORK}")
        logger.info(f"   RPC: {settings.MIDNIGHT_RPC_URL}")
        logger.info(f"   Contract: {settings.MIDNIGHT_CONTRACT_ADDRESS[:16]}...")
