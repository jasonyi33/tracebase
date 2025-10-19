import pytest
import uuid
from fastapi.testclient import TestClient
import asyncio
from datetime import datetime

from app.main import app
from app.services.blockchain_service import BlockchainService
from app.schemas.consent import ConsentCreate

# Setup test client
client = TestClient(app)

# Use a fixed API key for tests
TEST_API_KEY = "tb_test_sk_12345"

@pytest.fixture
def api_headers():
    return {"Authorization": f"Bearer {TEST_API_KEY}"}

@pytest.mark.integration
class TestConsentLifecycle:
    """
    Integration test for full consent lifecycle: create → anchor → verify → revoke
    """
    
    def test_consent_lifecycle(self, api_headers):
        # Step 1: Create consent
        user_id = f"test-user-{uuid.uuid4()}"
        consent_data = {
            "user_id": user_id,
            "policy_id": "550e8400-e29b-41d4-a716-446655440000",
            "purposes": ["ml_training", "analytics"],
            "data_types": ["chat_messages", "user_profile"],
            "retention_period": "2_years",
            "metadata": {"test": True}
        }
        
        response = client.post("/api/v1/consent", json=consent_data, headers=api_headers)
        assert response.status_code == 201
        consent_response = response.json()
        consent_id = consent_response["consent_id"]
        assert consent_id is not None
        assert consent_response["status"] == "pending_anchor"
        
        # Step 2: Trigger blockchain anchoring
        # This is normally done by a cron job, but we'll trigger it manually for testing
        # We need to get the actual service from app state
        blockchain_service = app.state.blockchain_service
        
        # Get all pending consents
        response = client.get(
            "/api/v1/consent", 
            params={"status": "pending_anchor"}, 
            headers=api_headers
        )
        assert response.status_code == 200
        pending_consents = response.json()["consents"]
        
        # Check our consent is pending
        pending_ids = [c["consent_id"] for c in pending_consents]
        assert consent_id in pending_ids
        
        # Trigger anchoring manually
        # This would normally happen in background
        loop = asyncio.get_event_loop()
        loop.run_until_complete(blockchain_service.anchor_pending_consents())
        
        # Step 3: Verify consent is now anchored
        response = client.get(f"/api/v1/consent/{consent_id}", headers=api_headers)
        assert response.status_code == 200
        consent = response.json()
        assert consent["status"] == "anchored"
        assert consent["blockchain_tx_id"] is not None
        assert consent["anchored_at"] is not None
        
        # Step 4: Verify consent via public verification endpoint
        response = client.get(f"/api/v1/verify/{consent_id}")
        assert response.status_code == 200
        verification = response.json()
        assert verification["valid"] is True
        assert verification["revoked"] is False
        
        # Step 5: Revoke consent
        response = client.delete(
            f"/api/v1/consent/{consent_id}", 
            json={"reason": "user_request"}, 
            headers=api_headers
        )
        assert response.status_code == 200
        revoked_consent = response.json()
        assert revoked_consent["revoked"] is True
        assert revoked_consent["revoked_at"] is not None
        assert revoked_consent["revocation_reason"] == "user_request"
        
        # Step 6: Verify revocation via verification endpoint
        response = client.get(f"/api/v1/verify/{consent_id}")
        assert response.status_code == 200
        verification = response.json()
        assert verification["valid"] is True
        assert verification["revoked"] is True