"""
Tests for real on-chain consent verification.

The verify_consent() method should perform actual blockchain verification
when the consent has been anchored — not just return DB data.

TDD: These tests define the expected behavior BEFORE implementation.
"""

import pytest
from typing import Optional, List
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime, timezone
from app.services.consent_service import ConsentService
from app.models.consent import ConsentRecord


@pytest.fixture
def mock_supabase():
    """Mock Supabase client."""
    with patch("app.services.consent_service.get_supabase") as mock:
        mock.return_value = MagicMock()
        yield mock.return_value


@pytest.fixture
def mock_blockchain_service():
    """Mock blockchain service with verify_proof method."""
    service = AsyncMock()
    service.verify_proof = AsyncMock(return_value=True)
    service.get_transaction = AsyncMock(return_value={
        "tx_id": "0xabc123",
        "status": "confirmed",
        "block_number": 12345,
        "simulated": False,
    })
    service.generate_proof_hash = MagicMock(return_value="0x" + "a" * 64)
    return service


@pytest.fixture
def consent_service(mock_supabase, mock_blockchain_service):
    """Create ConsentService with mocked dependencies."""
    with patch("app.services.consent_service.get_blockchain_service", return_value=mock_blockchain_service):
        with patch("app.services.consent_service.settings") as mock_settings:
            mock_settings.ALLOW_DEMO_AUTH = False
            mock_settings.USE_MOCK_BLOCKCHAIN = False
            mock_settings.DEBUG = False
            service = ConsentService()
            service.blockchain_service = mock_blockchain_service
            return service


def _make_consent(
    status: str = "anchored",
    blockchain_tx_id: Optional[str] = "0xabc123",
    proof_hash: Optional[str] = "0x" + "a" * 64,
    merkle_root: Optional[str] = "0x" + "b" * 64,
    merkle_path: Optional[List[str]] = None,
    revoked: bool = False,
):
    """Helper to create a ConsentRecord for testing."""
    consent = ConsentRecord(
        consent_id="test-consent-001",
        user_id="user-1",
        user_id_hash="hash-1",
        company_id="company-1",
        policy_id="policy-1",
        policy_version="1.0",
        purposes=["ml_training"],
        data_types=["chat_messages"],
        retention_period="2_years",
        status=status,
        proof_hash=proof_hash,
        blockchain_tx_id=blockchain_tx_id,
        merkle_path=merkle_path if merkle_path is not None else ["0x111", "0x222"],
        merkle_root=merkle_root,
        created_at=datetime(2025, 1, 1, tzinfo=timezone.utc),
        anchored_at=datetime(2025, 1, 1, 0, 15, tzinfo=timezone.utc),
        revoked=revoked,
    )
    return consent


class TestOnChainVerification:
    """Tests that verify_consent() performs real blockchain verification."""

    @pytest.mark.asyncio
    async def test_verify_consent_not_found_returns_invalid(self, consent_service):
        """When consent doesn't exist, return valid=False."""
        consent_service.get_consent = AsyncMock(return_value=None)

        result = await consent_service.verify_consent("nonexistent-id")

        assert result["valid"] is False
        assert "not found" in result["error"].lower()

    @pytest.mark.asyncio
    async def test_verify_pending_consent_returns_pending_status(self, consent_service):
        """Pending consents should return status=pending_anchor, no on-chain check."""
        consent = _make_consent(status="pending_anchor", blockchain_tx_id=None)
        consent_service.get_consent = AsyncMock(return_value=consent)

        result = await consent_service.verify_consent("test-consent-001")

        assert result["valid"] is True
        assert result["status"] == "pending_anchor"
        assert "on_chain_verified" not in result or result.get("on_chain_verified") is None
        # Should NOT call blockchain service for pending consents
        consent_service.blockchain_service.verify_proof.assert_not_called()

    @pytest.mark.asyncio
    async def test_verify_anchored_consent_calls_blockchain(self, consent_service):
        """Anchored consents should call blockchain verify_proof for real verification."""
        consent = _make_consent(
            status="anchored",
            merkle_root="0x" + "b" * 64,
            merkle_path=["0x111", "0x222"],
        )
        consent_service.get_consent = AsyncMock(return_value=consent)
        consent_service.blockchain_service.verify_proof.return_value = True

        result = await consent_service.verify_consent("test-consent-001")

        assert result["valid"] is True
        assert result["status"] == "anchored"
        assert result["on_chain_verified"] is True
        # verify_proof should be called with proof_hash, merkle_path, merkle_root
        consent_service.blockchain_service.verify_proof.assert_called_once_with(
            consent.proof_hash,
            consent.merkle_path,
            "0x" + "b" * 64,
        )

    @pytest.mark.asyncio
    async def test_verify_anchored_consent_blockchain_returns_false(self, consent_service):
        """When blockchain says proof is invalid, on_chain_verified should be False."""
        consent = _make_consent(
            merkle_root="0x" + "b" * 64,
            merkle_path=["0x111", "0x222"],
        )
        consent_service.get_consent = AsyncMock(return_value=consent)
        consent_service.blockchain_service.verify_proof.return_value = False

        result = await consent_service.verify_consent("test-consent-001")

        assert result["valid"] is True  # Record exists in DB
        assert result["on_chain_verified"] is False  # But blockchain says no

    @pytest.mark.asyncio
    async def test_verify_anchored_consent_includes_tx_verification(self, consent_service):
        """Verification should also check transaction status on blockchain."""
        consent = _make_consent(
            merkle_root="0x" + "b" * 64,
            merkle_path=["0x111", "0x222"],
        )
        consent_service.get_consent = AsyncMock(return_value=consent)
        consent_service.blockchain_service.verify_proof.return_value = True
        consent_service.blockchain_service.get_transaction.return_value = {
            "tx_id": "0xabc123",
            "status": "confirmed",
            "block_number": 12345,
            "simulated": False,
        }

        result = await consent_service.verify_consent("test-consent-001")

        assert result["on_chain_verified"] is True
        assert result["block_number"] == 12345
        consent_service.blockchain_service.get_transaction.assert_called_once_with(
            "0xabc123"
        )

    @pytest.mark.asyncio
    async def test_verify_blockchain_error_falls_back_gracefully(self, consent_service):
        """If blockchain call fails, return valid=True but on_chain_verified=None."""
        consent = _make_consent(
            merkle_root="0x" + "b" * 64,
            merkle_path=["0x111", "0x222"],
        )
        consent_service.get_consent = AsyncMock(return_value=consent)
        consent_service.blockchain_service.verify_proof.side_effect = Exception("RPC timeout")

        result = await consent_service.verify_consent("test-consent-001")

        assert result["valid"] is True  # DB record is valid
        assert result["on_chain_verified"] is None  # Blockchain check failed
        assert "verification_error" in result

    @pytest.mark.asyncio
    async def test_verify_revoked_consent_still_checks_blockchain(self, consent_service):
        """Revoked consents should still report on-chain status for audit trail."""
        consent = _make_consent(
            revoked=True,
            merkle_root="0x" + "b" * 64,
            merkle_path=["0x111", "0x222"],
        )
        consent_service.get_consent = AsyncMock(return_value=consent)
        consent_service.blockchain_service.verify_proof.return_value = True

        result = await consent_service.verify_consent("test-consent-001")

        assert result["revoked"] is True
        assert result["on_chain_verified"] is True
        # Should still verify even though revoked (audit trail)
        consent_service.blockchain_service.verify_proof.assert_called_once()

    @pytest.mark.asyncio
    async def test_verify_simulated_consent_returns_simulated_flag(self, consent_service):
        """Consents from mock blockchain should be flagged as simulated."""
        consent = _make_consent(blockchain_tx_id="simulated_tx_12345")
        consent_service.get_consent = AsyncMock(return_value=consent)

        result = await consent_service.verify_consent("test-consent-001")

        assert result["valid"] is True
        assert result["simulated"] is True
        # Should NOT call real blockchain for simulated transactions
        consent_service.blockchain_service.verify_proof.assert_not_called()

    @pytest.mark.asyncio
    async def test_verify_consent_without_merkle_data_skips_proof_check(self, consent_service):
        """Anchored consent without merkle_root/path should skip proof verification."""
        consent = _make_consent(
            merkle_root=None,
            merkle_path=None,
        )
        consent_service.get_consent = AsyncMock(return_value=consent)

        result = await consent_service.verify_consent("test-consent-001")

        assert result["valid"] is True
        assert result["status"] == "anchored"
        # No merkle data = can't verify proof, but TX still valid
        assert result.get("on_chain_verified") is None or result.get("on_chain_verified") is True
        consent_service.blockchain_service.verify_proof.assert_not_called()

    @pytest.mark.asyncio
    async def test_verify_response_includes_all_required_fields(self, consent_service):
        """Verification response should include all fields needed by frontend/SDK."""
        consent = _make_consent(
            merkle_root="0x" + "b" * 64,
            merkle_path=["0x111", "0x222"],
        )
        consent_service.get_consent = AsyncMock(return_value=consent)
        consent_service.blockchain_service.verify_proof.return_value = True
        consent_service.blockchain_service.get_transaction.return_value = {
            "tx_id": "0xabc123",
            "status": "confirmed",
            "block_number": 12345,
            "simulated": False,
        }

        result = await consent_service.verify_consent("test-consent-001")

        # Required fields per PRD FR-29
        assert "valid" in result
        assert "status" in result
        assert "consent_id" in result
        assert "created_at" in result
        assert "proof_hash" in result
        assert "blockchain_tx_id" in result
        assert "on_chain_verified" in result
        assert "revoked" in result
