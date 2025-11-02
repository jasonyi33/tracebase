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

@pytest.fixture
def create_test_consents(api_headers):
    """Create a batch of test consents for dataset verification"""
    created_consents = []
    
    # Create a policy first
    policy_data = {
        "name": f"Dataset Verification Policy {uuid.uuid4()}",
        "description": "Test policy for dataset verification with comprehensive coverage",
        "available_purposes": ["ml_training", "analytics", "product_improvement"],
        "available_data_types": ["chat_messages", "user_profile", "usage_statistics"],
        "retention_periods": ["2_years"]
    }
    
    response = client.post("/api/v1/policies", json=policy_data, headers=api_headers)
    policy_id = response.json()["id"]
    
    # Create 1000 consents (with 3 different user patterns)
    for i in range(1000):
        # Alternate between 3 user patterns (fully consented, partial, and minimal)
        pattern = i % 3
        
        if pattern == 0:  # Full consent
            purposes = ["ml_training", "analytics", "product_improvement"]
            data_types = ["chat_messages", "user_profile", "usage_statistics"]
        elif pattern == 1:  # Partial consent
            purposes = ["ml_training", "analytics"]
            data_types = ["chat_messages", "usage_statistics"]
        else:  # Minimal consent
            purposes = ["ml_training"]
            data_types = ["chat_messages"]
            
        user_id = f"dataset-test-user-{i}"
        
        consent_data = {
            "user_id": user_id,
            "policy_id": policy_id,
            "purposes": purposes,
            "data_types": data_types,
            "retention_period": "2_years"
        }
        
        response = client.post("/api/v1/consent", json=consent_data, headers=api_headers)
        created_consents.append({
            "user_id": user_id,
            "consent_id": response.json()["consent_id"],
            "purposes": purposes,
            "data_types": data_types
        })
    
    return created_consents

@pytest.mark.integration
class TestDatasetVerification:
    """
    Integration test for dataset verification with large dataset (1000 users)
    """
    
    def test_dataset_verification(self, api_headers, create_test_consents):
        consents = create_test_consents
        
        # Extract all user IDs
        user_ids = [c["user_id"] for c in consents]
        
        # Test 1: Verify full dataset (all users)
        verification_request = {
            "user_ids": user_ids,
            "required_purposes": ["ml_training"],
            "required_data_types": ["chat_messages"]
        }
        
        response = client.post(
            "/api/v1/verify/dataset", 
            json=verification_request, 
            headers=api_headers
        )
        assert response.status_code == 200
        result = response.json()
        
        assert result["total_records"] == 1000
        assert result["verified_records"] == 1000  # All should have chat_messages + ml_training
        assert result["coverage_percentage"] == 100.0
        
        # Test 2: Verify with stricter requirements (analytics purpose)
        verification_request = {
            "user_ids": user_ids,
            "required_purposes": ["ml_training", "analytics"],
            "required_data_types": ["chat_messages"]
        }
        
        response = client.post(
            "/api/v1/verify/dataset", 
            json=verification_request, 
            headers=api_headers
        )
        assert response.status_code == 200
        result = response.json()
        
        # Only 2/3 of the users have analytics consent (patterns 0 and 1)
        assert result["total_records"] == 1000
        assert result["verified_records"] == 667  # ~667 (2/3 of 1000) should match
        assert 66.0 <= result["coverage_percentage"] <= 67.0  # Should be ~66.7%
        
        # Test 3: Very specific requirements that only fully consented users match
        verification_request = {
            "user_ids": user_ids,
            "required_purposes": ["ml_training", "analytics", "product_improvement"],
            "required_data_types": ["chat_messages", "user_profile", "usage_statistics"]
        }
        
        response = client.post(
            "/api/v1/verify/dataset", 
            json=verification_request, 
            headers=api_headers
        )
        assert response.status_code == 200
        result = response.json()
        
        # Only 1/3 of the users have full consent (pattern 0)
        assert result["total_records"] == 1000
        assert result["verified_records"] == 334  # ~334 (1/3 of 1000) should match
        assert 33.0 <= result["coverage_percentage"] <= 34.0  # Should be ~33.4%
        
        # Test 4: Test with non-existent users
        verification_request = {
            "user_ids": ["non-existent-user-1", "non-existent-user-2"],
            "required_purposes": ["ml_training"],
            "required_data_types": ["chat_messages"]
        }
        
        response = client.post(
            "/api/v1/verify/dataset", 
            json=verification_request, 
            headers=api_headers
        )
        assert response.status_code == 200
        result = response.json()
        
        assert result["total_records"] == 2
        assert result["verified_records"] == 0
        assert result["coverage_percentage"] == 0.0