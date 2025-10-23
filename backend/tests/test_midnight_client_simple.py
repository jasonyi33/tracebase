#!/usr/bin/env python3
"""
Tests for Midnight blockchain client (simplified implementation)
Tests the mock functionality that's currently available
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock, patch
from typing import Dict, Any, List

# Test imports
import sys
from pathlib import Path
PROJECT_ROOT = Path(__file__).parent.parent.parent
sys.path.append(str(PROJECT_ROOT))

from app.services.midnight_client_simple import MidnightClient, MidnightBlockchainService


class TestMidnightClientSimple:
    """Test suite for simplified MidnightClient implementation"""
    
    @pytest.fixture
    def client(self):
        """Create a test client instance"""
        return MidnightClient(
            private_key="0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
            contract_address="0x1111111111111111111111111111111111111111"
        )
    
    @pytest.mark.asyncio
    async def test_client_connection(self, client):
        """Test that client can connect"""
        result = await client.connect()
        assert result is True
        assert client._connected is True
    
    @pytest.mark.asyncio
    async def test_anchor_hash(self, client):
        """Test hash anchoring functionality"""
        test_hash = "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
        
        tx_id = await client.anchor_hash(test_hash)
        
        assert tx_id is not None
        assert tx_id.startswith("0xmidnight")
        assert len(tx_id) > 10
    
    @pytest.mark.asyncio
    async def test_anchor_batch(self, client):
        """Test batch anchoring functionality"""
        merkle_root = "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
        leaf_count = 10
        
        result = await client.anchor_batch(merkle_root, leaf_count)
        
        assert result["success"] is True
        assert result["tx_id"].startswith("0xbatch")
        assert result["merkle_root"] == merkle_root
        assert result["leaf_count"] == leaf_count
        assert "block_number" in result
        assert "anchored_at" in result
    
    @pytest.mark.asyncio
    async def test_verify_proof(self, client):
        """Test proof verification"""
        leaf_hash = "0xabcdef"
        merkle_proof = ["0x1234", "0x5678"]
        merkle_root = "0x9abc"
        
        result = await client.verify_proof(leaf_hash, merkle_proof, merkle_root)
        
        assert result is True
    
    @pytest.mark.asyncio
    async def test_verify_proof_invalid_inputs(self, client):
        """Test proof verification with invalid inputs"""
        # Empty leaf hash should return False
        result = await client.verify_proof("", ["0x1234"], "0x9abc")
        assert result is False
    
    @pytest.mark.asyncio
    async def test_get_transaction_status(self, client):
        """Test transaction status query"""
        tx_hash = "0x1234567890abcdef"
        
        status = await client.get_transaction_status(tx_hash)
        
        assert status["status"] == "confirmed"
        assert status["transaction_hash"] == tx_hash
        assert "block_number" in status
    
    @pytest.mark.asyncio
    async def test_get_account_balance(self, client):
        """Test account balance query"""
        balance = await client.get_account_balance()
        
        assert isinstance(balance, float)
        assert balance >= 0
    
    @pytest.mark.asyncio
    async def test_health_check(self, client):
        """Test health check functionality"""
        health = await client.health_check()
        
        assert health["network_connected"] is True
        assert health["contract_loaded"] is True
        assert "account_balance" in health
        assert "block_number" in health
        assert "network" in health


class TestMidnightBlockchainServiceSimple:
    """Test suite for MidnightBlockchainService using simplified client"""
    
    @pytest.fixture
    def service(self):
        """Create a test service instance"""
        return MidnightBlockchainService()
    
    @pytest.mark.asyncio
    async def test_service_initialization(self, service):
        """Test that service initializes correctly"""
        assert service is not None
        assert service.client is not None
        assert isinstance(service.client, MidnightClient)
    
    @pytest.mark.asyncio
    async def test_service_anchor_hash(self, service):
        """Test service anchor_hash method"""
        test_hash = "0xabcdef1234567890"
        
        result = await service.anchor_hash(test_hash)
        
        assert result["success"] is True
        assert "tx_id" in result
        assert result["tx_id"] is not None
    
    @pytest.mark.asyncio
    async def test_service_anchor_batch(self, service):
        """Test service batch anchoring"""
        hashes = [
            "0xhash1",
            "0xhash2", 
            "0xhash3"
        ]
        
        result = await service.anchor_batch(hashes)
        
        assert result["success"] is True
        assert "tx_id" in result
        assert "merkle_root" in result
        assert result["leaf_count"] == len(hashes)
    
    @pytest.mark.asyncio
    async def test_service_verify_hash(self, service):
        """Test service hash verification"""
        hash_value = "0xhash1234567890abcdef"
        tx_id = "0x1234567890abcdef"
        
        result = await service.verify_hash(hash_value, tx_id)
        
        assert result is True
    
    @pytest.mark.asyncio
    async def test_service_verify_merkle_proof(self, service):
        """Test service Merkle proof verification"""
        leaf_hash = "0xleaf"
        merkle_root = "0xroot"
        merkle_proof = ["0xproof1", "0xproof2"]
        
        result = await service.verify_merkle_proof(leaf_hash, merkle_root, merkle_proof)
        
        assert result is True
    
    @pytest.mark.asyncio
    async def test_service_health_check(self, service):
        """Test service health check"""
        health = await service.health_check()
        
        assert health["network_connected"] is True
        assert health["contract_loaded"] is True
        assert "network" in health
    
    @pytest.mark.asyncio
    async def test_service_cleanup(self, service):
        """Test service cleanup"""
        # Client should be connected initially after first use
        assert service.client is not None
        
        # Clean up should not throw errors
        await service.cleanup()
        
        # Client should be disconnected after cleanup
        assert service.client._connected is False


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
