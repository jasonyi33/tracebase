"""
Integration tests for Midnight blockchain service.

WARNING: These tests submit real transactions to testnet-02.
Requires funded test wallet.

Run with:
    INTEGRATION_TEST_WALLET=0x... pytest tests/integration/test_midnight_integration.py -v -s
"""

import pytest
import os
import time
from unittest.mock import patch

# Skip entire module if integration wallet not configured
pytestmark = pytest.mark.skipif(
    not os.getenv("INTEGRATION_TEST_WALLET"),
    reason="INTEGRATION_TEST_WALLET environment variable not set",
)


@pytest.fixture
def blockchain_service():
    """Create MidnightBlockchainService with test wallet."""
    # Override settings for integration tests
    with patch.dict(os.environ, {
        "USE_MOCK_BLOCKCHAIN": "false",
        "MIDNIGHT_PRIVATE_KEY": os.getenv("INTEGRATION_TEST_WALLET", ""),
        "MIDNIGHT_RPC_URL": os.getenv(
            "INTEGRATION_TEST_RPC",
            "https://rpc.testnet-02.midnight.network",
        ),
        "MIDNIGHT_CHAIN_ID": os.getenv("INTEGRATION_TEST_CHAIN_ID", "2400"),
    }):
        from app.services.midnight_blockchain_service import MidnightBlockchainService
        service = MidnightBlockchainService()
        yield service


class TestMidnightIntegration:
    """Integration tests against real Midnight testnet."""

    @pytest.mark.asyncio
    async def test_rpc_connectivity(self, blockchain_service):
        """Test RPC connection to testnet."""
        block_number = await blockchain_service._get_block_number()
        assert block_number > 0
        print(f"\n✅ Testnet block number: {block_number}")

    @pytest.mark.asyncio
    async def test_wallet_balance(self, blockchain_service):
        """Test wallet has sufficient balance."""
        balance = await blockchain_service._get_balance()
        assert balance > 0
        print(f"\n✅ Wallet balance: {balance} wei ({balance / 1e18:.6f} ETH)")

    @pytest.mark.asyncio
    async def test_generate_proof_hash(self, blockchain_service):
        """Test proof hash generation is deterministic."""
        consent_data = {
            "user_id_hash": "abc123",
            "company_id": "company-1",
            "policy_id": "policy-1",
            "policy_version": "1.0",
            "purposes": ["ml_training", "analytics"],
            "data_types": ["chat_messages"],
            "retention_period": "2_years",
            "created_at": "2025-01-01T00:00:00Z",
        }

        hash1 = blockchain_service.generate_proof_hash(consent_data)
        hash2 = blockchain_service.generate_proof_hash(consent_data)

        assert hash1 == hash2
        assert hash1.startswith("0x")
        assert len(hash1) == 66  # 0x + 64 hex chars
        print(f"\n✅ Proof hash: {hash1}")

    @pytest.mark.asyncio
    async def test_anchor_single_consent(self, blockchain_service):
        """Test anchoring single consent to real testnet."""
        consent_id = f"test-{int(time.time())}"
        proof_hash = "0x" + "a" * 64

        result = await blockchain_service.anchor_consent(proof_hash, consent_id)

        assert result["blockchain_tx_id"]
        assert result["status"] == "anchored"
        assert result["simulated"] is False

        print(f"\n✅ Anchored consent {consent_id}")
        print(f"   TX ID: {result['blockchain_tx_id']}")

    @pytest.mark.asyncio
    async def test_anchor_batch(self, blockchain_service):
        """Test batch anchoring to testnet."""
        ts = int(time.time())
        hashes = [
            f"0x{'a' * 64}",
            f"0x{'b' * 64}",
            f"0x{'c' * 64}",
        ]

        result = await blockchain_service.anchor_batch(hashes)

        assert result.get("tx_id") or result.get("blockchain_tx_id")
        assert result.get("merkle_root")
        assert result.get("status") in ("confirmed", "anchored")

        tx = result.get("tx_id") or result.get("blockchain_tx_id")
        print(f"\n✅ Batch anchored: {tx}")
        print(f"   Merkle root: {result['merkle_root']}")

    @pytest.mark.asyncio
    async def test_get_transaction(self, blockchain_service):
        """Test retrieving transaction status after anchoring."""
        # First anchor something
        proof_hash = "0x" + "d" * 64
        consent_id = f"test-tx-{int(time.time())}"

        anchor_result = await blockchain_service.anchor_consent(proof_hash, consent_id)
        tx_id = anchor_result["blockchain_tx_id"]

        # Now check transaction status
        tx_status = await blockchain_service.get_transaction(tx_id)

        assert tx_status["tx_id"] == tx_id
        assert tx_status["status"] in ("confirmed", "pending")

        print(f"\n✅ Transaction {tx_id[:16]}... status: {tx_status['status']}")
