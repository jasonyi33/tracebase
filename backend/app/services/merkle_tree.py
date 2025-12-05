from typing import List, Dict, Any, Optional
import hashlib
import json
import os

# Use our custom implementation instead of trying to import merkletools
from app.services.custom_merkle import CustomMerkleTools as MerkleTools
import logging

logger = logging.getLogger(__name__)

class MerkleTreeService:
    """
    Service for creating Merkle trees to efficiently batch multiple consent records
    into a single blockchain transaction.
    """
    
    def __init__(self):
        # Initialize MerkleTools with SHA-256
        self.merkle_tools = MerkleTools(hash_type="sha256")
    
    def build_tree(self, hashes: List[str]) -> str:
        """
        Build a Merkle tree from a list of hashes and return the root hash.
        
        Args:
            hashes: List of hexadecimal hash strings (with or without 0x prefix)
            
        Returns:
            str: Merkle root hash as hex string with 0x prefix
        """
        # Reset the tree for a new batch
        self.merkle_tools.reset_tree()
        
        # Filter out None values and normalize hashes
        normalized_hashes = []
        for h in hashes:
            if not h:
                continue
                
            # Remove 0x prefix if present
            if isinstance(h, str) and h.startswith("0x"):
                h = h[2:]
            normalized_hashes.append(h)
        
        if not normalized_hashes:
            return ""  # Return empty string if no valid hashes
        
        # Add leaves to the tree one by one (do_hash=False since these are already hashes)
        for hash_value in normalized_hashes:
            self.merkle_tools.add_leaf(hash_value, False)
        
        # Make the tree
        self.merkle_tools.make_tree()
        
        # Get the merkle root
        merkle_root = self.merkle_tools.get_merkle_root()
        if merkle_root:
            return f"0x{merkle_root}"
        return ""  # Return empty string instead of None
    
    def get_merkle_root(self) -> str:
        """
        Get the Merkle root of the current tree.
        
        Returns:
            str: Merkle root hash as hex string with 0x prefix
        """
        merkle_root = self.merkle_tools.get_merkle_root()
        if merkle_root:
            return f"0x{merkle_root}"
        return ""  # Return empty string instead of None
        
    def get_proof(self, leaf_hash: str) -> List[Dict[str, Any]]:
        """
        Get the Merkle proof for a specific leaf hash.
        
        Args:
            leaf_hash: Hex string hash (with or without 0x prefix)
            
        Returns:
            List: Merkle proof as a list of dictionaries containing position and hash
        """
        if not leaf_hash:
            return []
            
        # Remove 0x prefix if present
        if isinstance(leaf_hash, str) and leaf_hash.startswith("0x"):
            leaf_hash = leaf_hash[2:]
        
        # Try to get the proof
        try:
            # In this version of merkletools, we need to work differently
            # This will look for the proof by the leaf value itself
            proof = self.merkle_tools.get_proof(leaf_hash)
            return proof if proof else []  # Return empty list if proof is None
        except Exception as e:
            logger.error("Error getting Merkle proof: {e}")
            return []  # Return empty list on error
    
    def verify_proof(self, leaf_hash: str, proof: List[Dict[str, Any]], merkle_root: str) -> bool:
        """
        Verify that a leaf hash is part of a Merkle tree with the given root.
        
        Args:
            leaf_hash: Hex string hash (with or without 0x prefix)
            proof: Merkle proof as returned by get_proof
            merkle_root: Merkle root hash (with or without 0x prefix)
            
        Returns:
            bool: True if the proof is valid, False otherwise
        """
        # Remove 0x prefix if present
        if leaf_hash.startswith("0x"):
            leaf_hash = leaf_hash[2:]
        
        if merkle_root.startswith("0x"):
            merkle_root = merkle_root[2:]
        
        try:
            return self.merkle_tools.validate_proof(proof, leaf_hash, merkle_root)
        except Exception as e:
            logger.error("Error validating Merkle proof: {e}")
            return False
    
    def proof_to_json_serializable(self, proof: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Convert a Merkle proof to a JSON-serializable format.
        
        Args:
            proof: Merkle proof as returned by get_proof (format: [{'position': 'left/right', 'data': 'hash'}])
            
        Returns:
            List: JSON-serializable representation of the proof
        """
        if not proof:
            return []  # Return empty list instead of None
        
        serializable_proof = []
        for item in proof:
            # CustomMerkleTools returns format: {'position': 'left/right', 'data': 'hash'}
            position = item.get("position", "")
            data = item.get("data", "")
            
            # Ensure data is prefixed with 0x if it's a valid hex string
            if data and not data.startswith("0x"):
                data = f"0x{data}"
            
            serializable_proof.append({
                "direction": position,
                "data": data
            })
        
        return serializable_proof
    
    def serialize_proof(self, proof: List[Dict[str, Any]]) -> str:
        """
        Serialize a Merkle proof to a JSON string.
        
        Args:
            proof: Merkle proof as returned by get_proof
            
        Returns:
            str: JSON string representation of the proof
        """
        serializable = self.proof_to_json_serializable(proof)
        return json.dumps(serializable)
    
    def deserialize_proof(self, serialized_proof: str) -> List[Dict[str, Any]]:
        """
        Deserialize a JSON string back to a Merkle proof.
        
        Args:
            serialized_proof: JSON string representation of the proof
            
        Returns:
            List: Merkle proof in the format expected by validate_proof
        """
        if not serialized_proof:
            return []  # Return empty list instead of None
        
        proof_data = json.loads(serialized_proof)
        proof = []
        
        for item in proof_data:
            direction = item.get("direction")
            data = item.get("data")
            
            # Remove 0x prefix if present
            if data.startswith("0x"):
                data = data[2:]
            
            # Add the data to the correct direction
            if direction == "right":
                proof.append({"right": data})
            else:
                proof.append({"left": data})
        
        return proof