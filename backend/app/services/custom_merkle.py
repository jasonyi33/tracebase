"""
Custom implementation of a minimal Merkle Tree service
to avoid dependency on external merkletools package
"""
import hashlib
from typing import List, Optional

class CustomMerkleTools:
    """A simple implementation of Merkle tree functionality"""
    
    def __init__(self, hash_type="sha256"):
        self.hash_type = hash_type
        self.reset_tree()
    
    def reset_tree(self):
        """Reset the tree state"""
        self.leaves = []
        self.tree = []
        self.levels = 0
        self.is_ready = False
    
    def add_leaf(self, value, do_hash=True):
        """Add a leaf to the tree"""
        if do_hash:
            value = hashlib.sha256(value.encode('utf-8') if isinstance(value, str) else value).hexdigest()
        self.leaves.append(value)
        self.is_ready = False
    
    def add_leaves(self, values, do_hash=True):
        """Add multiple leaves at once"""
        for value in values:
            self.add_leaf(value, do_hash)
    
    def make_tree(self):
        """Generate the Merkle tree"""
        if len(self.leaves) == 0:
            return False
        
        self.is_ready = False
        self.tree = [self.leaves]
        level_count = len(self.leaves)
        
        while level_count > 1:
            current_level = self.tree[-1]
            next_level = []
            
            for i in range(0, level_count, 2):
                if i + 1 < level_count:
                    # Concatenate and hash the pair
                    combined = current_level[i] + current_level[i + 1]
                    next_hash = hashlib.sha256(combined.encode('utf-8')).hexdigest()
                else:
                    # Odd number of elements, duplicate the last one
                    next_hash = current_level[i]
                
                next_level.append(next_hash)
            
            self.tree.append(next_level)
            level_count = len(next_level)
        
        self.levels = len(self.tree)
        self.is_ready = True
        return True
    
    def get_merkle_root(self) -> Optional[str]:
        """Get the Merkle root"""
        if not self.is_ready:
            self.make_tree()
        
        if self.is_ready and len(self.tree) > 0:
            return self.tree[-1][0]
        
        return None
    
    def get_proof(self, target) -> List[dict]:
        """
        Get the proof path for a leaf
        Can accept either an index (int) or a leaf hash (str)
        """
        if not self.is_ready:
            return []
        
        # Check if target is a leaf hash
        if isinstance(target, str):
            try:
                index = self.leaves.index(target)
            except ValueError:
                return []  # Leaf not found
        elif isinstance(target, int):
            index = target
        else:
            return []
            
        if index >= len(self.leaves):
            return []
        
        proof = []
        for i in range(self.levels - 1):
            level_index = index // (2 ** i)
            level = self.tree[i]
            is_right_node = level_index % 2 == 0
            
            if is_right_node and level_index + 1 < len(level):
                proof.append({
                    'position': 'right',
                    'data': level[level_index + 1]
                })
            elif not is_right_node:
                proof.append({
                    'position': 'left',
                    'data': level[level_index - 1]
                })
            
            # Update index for next level
            index = level_index // 2
        
        return proof
    
    def validate_proof(self, proof: List[dict], target_hash: str, merkle_root: str) -> bool:
        """Validate a proof path"""
        if not proof or not target_hash or not merkle_root:
            return False
        
        current_hash = target_hash
        
        for node in proof:
            position = node.get('position', '')
            data = node.get('data', '')
            
            if not position or not data:
                return False
            
            if position == 'left':
                current_hash = hashlib.sha256((data + current_hash).encode('utf-8')).hexdigest()
            else:
                current_hash = hashlib.sha256((current_hash + data).encode('utf-8')).hexdigest()
        
        return current_hash == merkle_root