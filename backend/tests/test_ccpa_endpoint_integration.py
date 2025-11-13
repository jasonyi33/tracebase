"""
Integration tests for CCPA endpoints
Tests the full API endpoint flow including authentication
"""

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, Mock
from app.main import app


@pytest.fixture
def client():
    """Test client fixture"""
    return TestClient(app)


@pytest.fixture
def mock_api_key():
    """Mock API key for authentication"""
    return "sk_test_12345"


@pytest.fixture
def mock_api_key_data():
    """Mock API key data from get_api_key dependency"""
    return {
        "company_id": "test_company",
        "key_type": "secret",
        "environment": "test"
    }


class TestCCPAUserDataEndpoint:
    """Integration tests for CCPA Right to Know endpoint"""

    def test_ccpa_user_data_requires_authentication(self, client):
        """Test that endpoint requires API key"""
        response = client.get("/api/v1/ccpa/user-data/test_user_123")

        assert response.status_code == 403
        assert "detail" in response.json()

    def test_ccpa_user_data_success_demo_mode(self, client, mock_api_key, mock_api_key_data):
        """Test successful data export in demo mode"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data):
            response = client.get(
                "/api/v1/ccpa/user-data/test_user_123",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response.status_code == 200

            data = response.json()

            # Verify structure
            assert "request_date" in data
            assert "user_id" in data
            assert data["user_id"] == "test_user_123"
            assert "user_id_hash" in data
            assert "company_id" in data
            assert data["company_id"] == "test_company"
            assert "data_summary" in data
            assert "consent_events" in data
            assert "policies" in data
            assert "rights_information" in data

            # Verify data summary structure
            assert "total_consents" in data["data_summary"]
            assert "active_consents" in data["data_summary"]
            assert "revoked_consents" in data["data_summary"]
            assert "policies_involved" in data["data_summary"]

            # Verify rights information
            assert "right_to_delete" in data["rights_information"]
            assert "right_to_opt_out" in data["rights_information"]
            assert "POST /api/v1/ccpa/deletion-request" in data["rights_information"]["right_to_delete"]
            assert "POST /api/v1/ccpa/do-not-sell" in data["rights_information"]["right_to_opt_out"]

    def test_ccpa_user_data_with_include_policies_false(self, client, mock_api_key, mock_api_key_data):
        """Test data export without policy details"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data):
            response = client.get(
                "/api/v1/ccpa/user-data/test_user_123?include_policies=false",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response.status_code == 200

            data = response.json()

            # Policies should be empty
            assert data["policies"] == []

            # Other data should still be present
            assert len(data["consent_events"]) > 0
            assert "data_summary" in data

    def test_ccpa_user_data_with_include_policies_true(self, client, mock_api_key, mock_api_key_data):
        """Test data export with policy details"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data):
            response = client.get(
                "/api/v1/ccpa/user-data/test_user_123?include_policies=true",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response.status_code == 200

            data = response.json()

            # Policies should be included
            assert len(data["policies"]) > 0
            assert "policy_id" in data["policies"][0]
            assert "name" in data["policies"][0]
            assert "regulation_type" in data["policies"][0]

    def test_ccpa_user_data_consent_events_structure(self, client, mock_api_key, mock_api_key_data):
        """Test consent events have correct structure"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data):
            response = client.get(
                "/api/v1/ccpa/user-data/test_user_123",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response.status_code == 200

            data = response.json()
            consent_events = data["consent_events"]

            assert len(consent_events) > 0

            # Check first event structure
            event = consent_events[0]
            assert "consent_id" in event
            assert "policy_id" in event
            assert "policy_name" in event
            assert "policy_version" in event
            assert "regulation_type" in event
            assert "purposes" in event
            assert isinstance(event["purposes"], list)
            assert "data_types" in event
            assert isinstance(event["data_types"], list)
            assert "retention_period" in event
            assert "status" in event
            assert "created_at" in event
            assert "proof_hash" in event
            assert "revoked" in event
            assert isinstance(event["revoked"], bool)

    def test_ccpa_user_data_no_consents_returns_404(self, client, mock_api_key, mock_api_key_data):
        """Test 404 when user has no consents (database mode)"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data), \
             patch('app.services.ccpa_service.settings') as mock_settings, \
             patch('app.services.ccpa_service.get_supabase') as mock_supabase:

            mock_settings.DEBUG = False  # Force database mode

            # Mock empty consent result
            mock_supabase_instance = Mock()
            mock_supabase.return_value = mock_supabase_instance
            mock_consent_result = Mock()
            mock_consent_result.data = []
            mock_supabase_instance.table.return_value.select.return_value.eq.return_value.eq.return_value.order.return_value.execute.return_value = mock_consent_result

            response = client.get(
                "/api/v1/ccpa/user-data/nonexistent_user",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response.status_code == 404
            assert "detail" in response.json()
            assert "No consent records found" in response.json()["detail"]

    def test_ccpa_user_data_different_user_ids(self, client, mock_api_key, mock_api_key_data):
        """Test export for different user IDs"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data):
            # First user
            response1 = client.get(
                "/api/v1/ccpa/user-data/user_abc",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            # Second user
            response2 = client.get(
                "/api/v1/ccpa/user-data/user_xyz",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response1.status_code == 200
            assert response2.status_code == 200

            data1 = response1.json()
            data2 = response2.json()

            # User IDs should be different
            assert data1["user_id"] == "user_abc"
            assert data2["user_id"] == "user_xyz"

            # User ID hashes should be different
            assert data1["user_id_hash"] != data2["user_id_hash"]

    def test_ccpa_user_data_response_schema_validation(self, client, mock_api_key, mock_api_key_data):
        """Test that response matches CCPAUserDataExport schema"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data):
            response = client.get(
                "/api/v1/ccpa/user-data/test_user",
                headers={"Authorization": f"Bearer {mock_api_key}"}
            )

            assert response.status_code == 200

            data = response.json()

            # Top-level fields
            required_fields = [
                "request_date",
                "user_id",
                "user_id_hash",
                "company_id",
                "data_summary",
                "consent_events",
                "policies",
                "rights_information"
            ]

            for field in required_fields:
                assert field in data, f"Missing required field: {field}"

            # Data summary fields
            summary_fields = ["total_consents", "active_consents", "revoked_consents", "policies_involved"]
            for field in summary_fields:
                assert field in data["data_summary"]
                assert isinstance(data["data_summary"][field], int)

            # Rights information fields
            rights_fields = [
                "right_to_delete",
                "right_to_opt_out",
                "right_to_non_discrimination",
                "verification_process",
                "response_timeline",
                "contact_info"
            ]
            for field in rights_fields:
                assert field in data["rights_information"]
                assert isinstance(data["rights_information"][field], str)


class TestCCPADoNotSellEndpoint:
    """Integration tests for existing CCPA Do Not Sell endpoint"""

    def test_do_not_sell_requires_authentication(self, client):
        """Test that endpoint requires API key"""
        response = client.post(
            "/api/v1/ccpa/do-not-sell",
            json={"user_id": "test_user"}
        )

        assert response.status_code == 403

    def test_do_not_sell_with_valid_api_key(self, client, mock_api_key, mock_api_key_data):
        """Test Do Not Sell with valid authentication"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data), \
             patch('app.services.consent_service.ConsentService.batch_revoke_user_consents',
                   return_value={"revoked_count": 3}):

            response = client.post(
                "/api/v1/ccpa/do-not-sell",
                headers={"Authorization": f"Bearer {mock_api_key}"},
                json={"user_id": "test_user"}
            )

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert "revoked_consents" in data
            assert data["revoked_consents"] == 3


class TestCCPADeletionEndpoint:
    """Integration tests for existing CCPA Deletion endpoint"""

    def test_deletion_requires_authentication(self, client):
        """Test that endpoint requires API key"""
        response = client.post(
            "/api/v1/ccpa/deletion-request",
            json={"user_id": "test_user"}
        )

        assert response.status_code == 403

    def test_deletion_with_valid_api_key(self, client, mock_api_key, mock_api_key_data):
        """Test Deletion with valid authentication"""
        with patch('app.core.security.get_api_key', return_value=mock_api_key_data), \
             patch('app.services.consent_service.ConsentService.batch_revoke_user_consents',
                   return_value={"revoked_count": 5}):

            response = client.post(
                "/api/v1/ccpa/deletion-request",
                headers={"Authorization": f"Bearer {mock_api_key}"},
                json={"user_id": "test_user"}
            )

            assert response.status_code == 200
            data = response.json()
            assert data["success"] is True
            assert "revoked_consents" in data
            assert data["revoked_consents"] == 5


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
