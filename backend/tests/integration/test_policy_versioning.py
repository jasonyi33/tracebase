import pytest
import uuid
from fastapi.testclient import TestClient

from main import app

# Setup test client
client = TestClient(app)

# Use a fixed API key for tests
TEST_API_KEY = "tb_test_sk_12345"

@pytest.fixture
def api_headers():
    return {"Authorization": f"Bearer {TEST_API_KEY}"}

@pytest.mark.integration
class TestPolicyVersioning:
    """
    Integration test for policy versioning: create → update → verify version increments
    """
    
    def test_policy_versioning(self, api_headers):
        # Step 1: Create initial policy
        policy_data = {
            "name": f"Test Policy {uuid.uuid4()}",
            "description": "Initial version of test policy with sufficient detail",
            "available_purposes": ["ml_training", "analytics"],
            "available_data_types": ["chat_messages", "user_profile"],
            "retention_periods": ["2_years", "5_years"]
        }
        
        response = client.post("/api/v1/policies", json=policy_data, headers=api_headers)
        assert response.status_code == 201
        policy_response = response.json()
        policy_id = policy_response["id"]
        assert policy_id is not None
        assert policy_response["version"] == "1.0"
        
        # Step 2: Update policy (minor change)
        policy_data["description"] = "Updated description with minor change and more detail"
        
        response = client.put(f"/api/v1/policies/{policy_id}", json=policy_data, headers=api_headers)
        assert response.status_code == 200
        updated_policy = response.json()
        assert updated_policy["version"] == "1.1"  # Minor version increment
        assert updated_policy["description"] == "Updated description with minor change and more detail"
        
        # Step 3: Make major change to policy
        policy_data["available_purposes"] = ["ml_training", "analytics", "marketing"]  # Added marketing
        policy_data["available_data_types"] = ["chat_messages", "user_profile", "location_data"]  # Added location data
        
        response = client.put(f"/api/v1/policies/{policy_id}", json=policy_data, headers=api_headers)
        assert response.status_code == 200
        major_update = response.json()
        assert major_update["version"] == "2.0"  # Major version increment
        
        # Step 4: Verify all policy versions are retrievable
        response = client.get(f"/api/v1/policies/{policy_id}/versions", headers=api_headers)
        assert response.status_code == 200
        versions = response.json()["versions"]
        assert len(versions) == 3
        
        version_numbers = [v["version"] for v in versions]
        assert "1.0" in version_numbers
        assert "1.1" in version_numbers
        assert "2.0" in version_numbers
        
        # Step 5: Verify we can get a specific version
        response = client.get(
            f"/api/v1/policies/{policy_id}", 
            params={"version": "1.0"}, 
            headers=api_headers
        )
        assert response.status_code == 200
        original_version = response.json()
        assert original_version["version"] == "1.0"
        assert original_version["description"] == "Initial version of test policy"
        
        # Get latest version by default
        response = client.get(f"/api/v1/policies/{policy_id}", headers=api_headers)
        assert response.status_code == 200
        latest = response.json()
        assert latest["version"] == "2.0"