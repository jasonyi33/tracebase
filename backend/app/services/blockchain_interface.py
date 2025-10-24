"""
Blockchain service interface that abstracts blockchain operations.
"""
import hashlib
import json
import uuid
import asyncio
import logging
from typing import List, Dict, Optional, Any, Protocol
from datetime import datetime, timezone

from app.models.consent import ConsentRecord

logger = logging.getLogger(__name__)

class BlockchainService(Protocol):
    """
    Protocol (interface) for blockchain services.
    All blockchain service implementations should follow this interface.
    """
    
    async def anchor_hash(self, proof_hash: str) -> Dict[str, Any]:
        """
        Anchor a single hash to the blockchain
        
        Args:
            proof_hash: Hash to anchor (hexadecimal string)
            
        Returns:
            Dict with transaction ID and block information
        """
        ...
    
    async def anchor_batch(self, proof_hashes: List[str]) -> Dict[str, Any]:
        """
        Anchor a batch of hashes to the blockchain using a Merkle tree
        
        Args:
            proof_hashes: List of hashes to anchor (hexadecimal strings)
            
        Returns:
            Dict with transaction ID, Merkle root, and block information
        """
        ...
    
    async def verify_proof(self, proof_hash: str, tx_id: str) -> bool:
        """
        Verify that a hash was anchored in a specific transaction
        
        Args:
            proof_hash: Hash to verify (hexadecimal string)
            tx_id: Transaction ID where the hash should be found
            
        Returns:
            True if the hash was found in the transaction, False otherwise
        """
        ...
    
    async def get_transaction_info(self, tx_id: str) -> Dict[str, Any]:
        """
        Get information about a blockchain transaction
        
        Args:
            tx_id: Transaction ID to retrieve
            
        Returns:
            Dict with transaction details
        """
        ...