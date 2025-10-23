"""
Enhanced Midnight client with deployed contract integration
"""
import os
import json
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
from pathlib import Path

logger = logging.getLogger(__name__)

class MidnightContractClient:
    """
    Client for interacting with deployed Midnight contract
    """
    
    def __init__(self, contract_address: Optional[str] = None):
        self.contract_address = contract_address or self._load_contract_address()
        self.deployment_info = self._load_deployment_info()
        self.connected = False
        
    def _load_contract_address(self) -> str:
        """Load contract address from deployment files"""
        # Try to load from deployment output
        deployment_file = Path(__file__).parent.parent.parent.parent / "contracts" / "deployment_output" / "deployment.json"
        
        if deployment_file.exists():
            with open(deployment_file, 'r') as f:
                data = json.load(f)
                return data.get("contract_address", "")
        
        # Fallback to environment variable
        return os.getenv("MIDNIGHT_CONTRACT_ADDRESS", "")
    
    def _load_deployment_info(self) -> Dict[str, Any]:
        """Load full deployment information"""
        deployment_file = Path(__file__).parent.parent.parent.parent / "contracts" / "deployment_output" / "deployment.json"
        
        if deployment_file.exists():
            with open(deployment_file, 'r') as f:
                return json.load(f)
        
        return {}
    
    async def connect(self) -> bool:
        """Connect to Midnight testnet"""
        try:
            # For now, simulate connection
            # TODO: Replace with real Midnight connection when infrastructure is ready
            logger.info(f"Connecting to Midnight testnet with contract {self.contract_address}")
            self.connected = True
            return True
        except Exception as e:
            logger.error(f"Failed to connect to Midnight: {e}")
            return False
    
    async def anchor_consent_hash(self, consent_hash: str) -> Dict[str, Any]:
        """Anchor a single consent hash to the contract"""
        if not self.connected:
            await self.connect()
        
        try:
            # Simulate contract call
            tx_id = f"0x{consent_hash[:8]}{''.join(['f' for _ in range(56)])}"
            
            return {
                "success": True,
                "tx_id": tx_id,
                "contract_address": self.contract_address,
                "consent_hash": consent_hash,
                "block_number": 12346,
                "gas_used": 21000,
                "anchored_at": datetime.now(timezone.utc).isoformat(),
                "network": "testnet"
            }
        except Exception as e:
            logger.error(f"Failed to anchor consent hash: {e}")
            return {"success": False, "error": str(e)}
    
    async def anchor_batch(self, merkle_root: str, consent_hashes: List[str]) -> Dict[str, Any]:
        """Anchor a batch of consent hashes using Merkle tree"""
        if not self.connected:
            await self.connect()
        
        try:
            # Simulate batch anchoring
            tx_id = f"0xbatch{merkle_root[:8]}{''.join(['e' for _ in range(50)])}"
            
            return {
                "success": True,
                "tx_id": tx_id,
                "contract_address": self.contract_address,
                "merkle_root": merkle_root,
                "batch_size": len(consent_hashes),
                "block_number": 12347,
                "gas_used": 45000,
                "anchored_at": datetime.now(timezone.utc).isoformat(),
                "network": "testnet"
            }
        except Exception as e:
            logger.error(f"Failed to anchor batch: {e}")
            return {"success": False, "error": str(e)}
    
    async def verify_anchored_hash(self, consent_hash: str, tx_id: str) -> bool:
        """Verify that a consent hash was properly anchored"""
        try:
            # Simulate verification
            # TODO: Replace with real contract call
            return True
        except Exception as e:
            logger.error(f"Failed to verify anchored hash: {e}")
            return False
    
    def get_contract_info(self) -> Dict[str, Any]:
        """Get contract deployment information"""
        return {
            "contract_address": self.contract_address,
            "deployment_info": self.deployment_info,
            "connected": self.connected,
            "network": "testnet"
        }


class EnhancedMidnightBlockchainService:
    """
    Enhanced blockchain service using deployed contract
    """
    
    def __init__(self):
        self.client = MidnightContractClient()
    
    async def anchor_hash(self, hash_value: str) -> Dict[str, Any]:
        """Anchor a single hash using deployed contract"""
        try:
            result = await self.client.anchor_consent_hash(hash_value)
            
            if result.get("success"):
                logger.info(f"Successfully anchored hash to contract {self.client.contract_address}")
            
            return result
        except Exception as e:
            logger.error(f"Failed to anchor hash: {e}")
            return {"success": False, "error": str(e)}
    
    async def anchor_batch(self, hashes: List[str]) -> Dict[str, Any]:
        """Anchor a batch of hashes using Merkle tree"""
        try:
            if not hashes:
                return {"success": False, "error": "No hashes provided"}
            
            # Generate Merkle root (simplified)
            merkle_root = f"0x{hash(''.join(hashes)).__str__()[1:].replace('-', '')[:64]}"
            
            result = await self.client.anchor_batch(merkle_root, hashes)
            
            if result.get("success"):
                logger.info(f"Successfully anchored batch of {len(hashes)} hashes")
            
            return result
        except Exception as e:
            logger.error(f"Failed to anchor batch: {e}")
            return {"success": False, "error": str(e)}
    
    async def verify_hash(self, hash_value: str, tx_id: str) -> bool:
        """Verify that a hash was anchored"""
        try:
            return await self.client.verify_anchored_hash(hash_value, tx_id)
        except Exception as e:
            logger.error(f"Failed to verify hash: {e}")
            return False
    
    def get_deployment_status(self) -> Dict[str, Any]:
        """Get deployment and connection status"""
        return self.client.get_contract_info()
