"""
Unit tests for CCPA service
Tests the CCPA Right to Know data export functionality
"""

import pytest
from unittest.mock import Mock, AsyncMock, patch
from datetime import datetime
from app.services.ccpa_service import CCPAService


@pytest.fixture
def ccpa_service():
    """Fixture for CCPA service in demo mode"""
    with patch('app.services.ccpa_service.settings') as mock_settings:
        mock_settings.DEBUG = True  # Force demo mode
        service = CCPAService()
        return service


@pytest.fixture
def mock_consent_events():
    """Mock consent events data"""
    return [
        {
            "id": "consent_001",
            "user_id": "test_user_123",
            "company_id": "test_company",
            "policy_id": "policy_001",
            "policy_version": "1.0.0",
            "purposes": ["ml_training", "analytics"],
            "data_types": ["chat_messages"],
            "retention_period": "1_year",
            "status": "anchored",
            "created_at": "2025-10-15T14:22:00Z",
            "anchored_at": "2025-10-15T14:23:00Z",
            "blockchain_tx_id": "tx_001",
            "proof_hash": "hash_001",
            "revoked": False,
            "revoked_at": None,
            "expires_at": "2026-10-15T14:22:00Z",
            "regulation_type": "CCPA"
        },
        {
            "id": "consent_002",
            "user_id": "test_user_123",
            "company_id": "test_company",
            "policy_id": "policy_002",
            "policy_version": "1.0.0",
            "purposes": ["analytics"],
            "data_types": ["usage_data"],
            "retention_period": "90_days",
            "status": "anchored",
            "created_at": "2025-11-01T10:00:00Z",
            "anchored_at": "2025-11-01T10:01:00Z",
            "blockchain_tx_id": "tx_002",
            "proof_hash": "hash_002",
            "revoked": False,
            "revoked_at": None,
            "expires_at": "2026-01-30T10:00:00Z",
            "regulation_type": "CCPA"
        },
        {
            "id": "consent_003",
            "user_id": "test_user_123",
            "company_id": "test_company",
            "policy_id": "policy_001",
            "policy_version": "1.0.0",
            "purposes": ["ml_training"],
            "data_types": ["chat_messages"],
            "retention_period": "1_year",
            "status": "revoked",
            "created_at": "2025-09-01T10:00:00Z",
            "anchored_at": "2025-09-01T10:01:00Z",
            "blockchain_tx_id": "tx_003",
            "proof_hash": "hash_003",
            "revoked": True,
            "revoked_at": "2025-10-01T15:00:00Z",
            "expires_at": None,
            "regulation_type": "CCPA"
        }
    ]


@pytest.fixture
def mock_policies():
    """Mock policy data"""
    return [
        {
            "id": "policy_001",
            "name": "AI Training Policy",
            "description": "Policy for AI training data",
            "version": "1.0.0",
            "regulation_type": "CCPA",
            "jurisdictions": ["US-CA"],
            "created_at": "2025-09-01T00:00:00Z",
            "company_id": "test_company",
            "ccpa_metadata": {
                "do_not_sell_link": "https://example.com/do-not-sell",
                "opt_out_link": "https://example.com/opt-out",
                "data_sale_disclosure": "We do not sell your data",
                "third_party_categories": ["analytics_providers"],
                "verified_request_process": "Email verification required"
            }
        },
        {
            "id": "policy_002",
            "name": "Analytics Policy",
            "description": "Policy for analytics",
            "version": "1.0.0",
            "regulation_type": "CCPA",
            "jurisdictions": ["US-CA"],
            "created_at": "2025-10-01T00:00:00Z",
            "company_id": "test_company",
            "ccpa_metadata": {
                "do_not_sell_link": "https://example.com/do-not-sell",
                "opt_out_link": "https://example.com/opt-out",
                "data_sale_disclosure": "We do not sell your data",
                "third_party_categories": ["analytics_providers"],
                "verified_request_process": "Email verification required"
            }
        }
    ]


class TestCCPAService:
    """Test suite for CCPA service"""

    @pytest.mark.asyncio
    async def test_get_user_data_export_success_demo_mode(self, ccpa_service):
        """Test successful data export in demo mode"""
        result = await ccpa_service.get_user_data_export(
            user_id="test_user_123",
            company_id="test_company",
            include_policies=True
        )

        # Verify structure
        assert "request_date" in result
        assert "user_id" in result
        assert result["user_id"] == "test_user_123"
        assert "user_id_hash" in result
        assert "company_id" in result
        assert result["company_id"] == "test_company"
        assert "data_summary" in result
        assert "consent_events" in result
        assert "policies" in result
        assert "rights_information" in result

        # Verify data summary
        assert result["data_summary"]["total_consents"] == 2
        assert result["data_summary"]["active_consents"] == 2
        assert result["data_summary"]["revoked_consents"] == 0
        assert result["data_summary"]["policies_involved"] == 2

        # Verify consent events
        assert len(result["consent_events"]) == 2
        assert all("consent_id" in event for event in result["consent_events"])
        assert all("policy_id" in event for event in result["consent_events"])

        # Verify policies included
        assert len(result["policies"]) == 2
        assert all("policy_id" in policy for policy in result["policies"])

        # Verify rights information
        assert "right_to_delete" in result["rights_information"]
        assert "right_to_opt_out" in result["rights_information"]
        assert "right_to_non_discrimination" in result["rights_information"]

    @pytest.mark.asyncio
    async def test_get_user_data_export_without_policies(self, ccpa_service):
        """Test data export without policy details"""
        result = await ccpa_service.get_user_data_export(
            user_id="test_user_123",
            company_id="test_company",
            include_policies=False
        )

        # Policies should be empty when include_policies=False
        assert result["policies"] == []
        # Other fields should still be present
        assert "consent_events" in result
        assert len(result["consent_events"]) > 0

    @pytest.mark.asyncio
    async def test_format_consent_events(self, ccpa_service, mock_consent_events, mock_policies):
        """Test formatting of consent events"""
        formatted = ccpa_service._format_consent_events(mock_consent_events, mock_policies)

        assert len(formatted) == 3

        # Check first event (active)
        assert formatted[0]["consent_id"] == "consent_001"
        assert formatted[0]["policy_name"] == "AI Training Policy"
        assert formatted[0]["status"] == "anchored"
        assert formatted[0]["revoked"] is False

        # Check revoked event
        revoked_event = next(e for e in formatted if e["consent_id"] == "consent_003")
        assert revoked_event["revoked"] is True
        assert revoked_event["revoked_at"] is not None

    @pytest.mark.asyncio
    async def test_format_policies(self, ccpa_service, mock_policies):
        """Test formatting of policies"""
        formatted = ccpa_service._format_policies(mock_policies)

        assert len(formatted) == 2

        # Check structure
        for policy in formatted:
            assert "policy_id" in policy
            assert "name" in policy
            assert "description" in policy
            assert "version" in policy
            assert "regulation_type" in policy
            assert "jurisdictions" in policy
            assert "created_at" in policy

        # Check CCPA metadata included
        assert "ccpa_metadata" in formatted[0]
        assert formatted[0]["ccpa_metadata"]["do_not_sell_link"] is not None

    def test_get_rights_information(self, ccpa_service):
        """Test rights information structure"""
        rights = ccpa_service._get_rights_information()

        assert "right_to_delete" in rights
        assert "right_to_opt_out" in rights
        assert "right_to_non_discrimination" in rights
        assert "verification_process" in rights
        assert "response_timeline" in rights
        assert "contact_info" in rights

        # Check specific values
        assert "POST /api/v1/ccpa/deletion-request" in rights["right_to_delete"]
        assert "POST /api/v1/ccpa/do-not-sell" in rights["right_to_opt_out"]
        assert "45 days" in rights["response_timeline"]

    def test_hash_user_id(self, ccpa_service):
        """Test user ID hashing"""
        hash1 = ccpa_service._hash_user_id("user_123", "company_abc")
        hash2 = ccpa_service._hash_user_id("user_123", "company_abc")
        hash3 = ccpa_service._hash_user_id("user_456", "company_abc")

        # Same inputs should produce same hash
        assert hash1 == hash2

        # Different inputs should produce different hash
        assert hash1 != hash3

        # Hash should be SHA-256 (64 hex characters)
        assert len(hash1) == 64
        assert all(c in "0123456789abcdef" for c in hash1)

    @pytest.mark.asyncio
    async def test_get_user_data_export_database_mode(self, mock_consent_events, mock_policies):
        """Test data export with database (non-demo mode)"""
        with patch('app.services.ccpa_service.settings') as mock_settings, \
             patch('app.services.ccpa_service.get_supabase') as mock_supabase:

            mock_settings.DEBUG = False  # Database mode

            # Mock Supabase responses
            mock_supabase_instance = Mock()
            mock_supabase.return_value = mock_supabase_instance

            # Mock consent events query
            mock_consent_result = Mock()
            mock_consent_result.data = mock_consent_events
            mock_supabase_instance.table.return_value.select.return_value.eq.return_value.eq.return_value.order.return_value.execute.return_value = mock_consent_result

            # Mock policies query
            mock_policy_result = Mock()
            mock_policy_result.data = mock_policies
            mock_supabase_instance.table.return_value.select.return_value.in_.return_value.eq.return_value.execute.return_value = mock_policy_result

            # Create service
            service = CCPAService()

            result = await service.get_user_data_export(
                user_id="test_user_123",
                company_id="test_company",
                include_policies=True
            )

            # Verify result structure
            assert result["user_id"] == "test_user_123"
            assert result["company_id"] == "test_company"
            assert len(result["consent_events"]) == 3
            assert len(result["policies"]) == 2

            # Verify data summary calculations
            assert result["data_summary"]["total_consents"] == 3
            assert result["data_summary"]["active_consents"] == 2  # 2 anchored, not revoked
            assert result["data_summary"]["revoked_consents"] == 1
            assert result["data_summary"]["policies_involved"] == 2

    @pytest.mark.asyncio
    async def test_get_user_data_export_no_consents_raises_error(self):
        """Test that ValueError is raised when user has no consents"""
        with patch('app.services.ccpa_service.settings') as mock_settings, \
             patch('app.services.ccpa_service.get_supabase') as mock_supabase:

            mock_settings.DEBUG = False

            # Mock empty consent result
            mock_supabase_instance = Mock()
            mock_supabase.return_value = mock_supabase_instance
            mock_consent_result = Mock()
            mock_consent_result.data = []  # No consents
            mock_supabase_instance.table.return_value.select.return_value.eq.return_value.eq.return_value.order.return_value.execute.return_value = mock_consent_result

            service = CCPAService()

            # Should raise ValueError for 404
            with pytest.raises(ValueError, match="No consent records found"):
                await service.get_user_data_export(
                    user_id="nonexistent_user",
                    company_id="test_company",
                    include_policies=True
                )

    @pytest.mark.asyncio
    async def test_get_mock_export_data_structure(self, ccpa_service):
        """Test mock export data has correct structure"""
        result = ccpa_service._get_mock_export_data(
            user_id="test_user",
            company_id="test_company",
            include_policies=True
        )

        # Verify all required fields
        assert "request_date" in result
        assert "user_id" in result
        assert "user_id_hash" in result
        assert "company_id" in result
        assert "data_summary" in result
        assert "consent_events" in result
        assert "policies" in result
        assert "rights_information" in result

        # Verify data types
        assert isinstance(result["consent_events"], list)
        assert isinstance(result["policies"], list)
        assert isinstance(result["data_summary"], dict)
        assert isinstance(result["rights_information"], dict)

        # Verify consent events have required fields
        for event in result["consent_events"]:
            assert "consent_id" in event
            assert "policy_id" in event
            assert "purposes" in event
            assert "data_types" in event
            assert "status" in event

        # Verify policies have required fields
        for policy in result["policies"]:
            assert "policy_id" in policy
            assert "name" in policy
            assert "regulation_type" in policy
            assert "ccpa_metadata" in policy


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
