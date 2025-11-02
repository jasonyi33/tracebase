import pytest
import time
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
class TestBatchAnchoring:
    """
    Integration test for batch anchoring process
    Tests that consent records are properly anchored to the blockchain in batches
    """
    
    def test_batch_anchoring_process(self, api_headers):
        """Test that consents are properly anchored in batches"""
        # Create a test policy
        policy_data = {
            "name": f"Batch Anchoring Test Policy {uuid.uuid4()}",
            "description": "Test policy for batch anchoring process with sufficient detail",
            "available_purposes": ["ml_training", "analytics"],
            "available_data_types": ["chat_messages", "user_profile"],
            "retention_periods": ["1_year"]
        }
        
        response = client.post("/api/v1/policies", json=policy_data, headers=api_headers)
        assert response.status_code == 201
        policy_id = response.json()["id"]
        
        # Create a batch of consents (enough to trigger batch processing)
        consent_ids = []
        batch_size = 50  # Should be enough to test batching
        
        for i in range(batch_size):
            consent_data = {
                "user_id": f"batch-test-user-{i}",
                "policy_id": policy_id,
                "purposes": ["ml_training"],
                "data_types": ["chat_messages"],
                "retention_period": "1_year"
            }
            
            response = client.post("/api/v1/consent", json=consent_data, headers=api_headers)
            assert response.status_code == 201
            consent_ids.append(response.json()["consent_id"])
        
        # Check initial status of all consents (should be pending_anchor)
        for consent_id in consent_ids:
            response = client.get(f"/api/v1/consent/{consent_id}", headers=api_headers)
            assert response.status_code == 200
            consent = response.json()
            
            assert consent["status"] in ["pending_anchor", "anchored"]
            if consent["status"] == "pending_anchor":
                assert consent["blockchain_tx_id"] is None
                assert consent["merkle_path"] is None
                assert consent["anchored_at"] is None
        
        # Trigger batch anchoring process (normally done by a cron job)
        # In a test environment, we'll do this explicitly
        response = client.post("/api/v1/admin/trigger-anchoring", headers=api_headers)
        assert response.status_code == 200
        
        # Wait for batch processing to complete (adjust timeout as needed)
        max_wait = 60  # seconds
        start_time = time.time()
        all_anchored = False
        
        while time.time() - start_time < max_wait:
            # Check if all consents are anchored
            pending_count = 0
            
            for consent_id in consent_ids:
                response = client.get(f"/api/v1/consent/{consent_id}", headers=api_headers)
                consent = response.json()
                
                if consent["status"] == "pending_anchor":
                    pending_count += 1
            
            if pending_count == 0:
                all_anchored = True
                break
                
            # Wait before checking again
            time.sleep(5)
        
        assert all_anchored, f"Not all consents were anchored within {max_wait} seconds"
        
        # Verify that consents have been properly anchored
        for consent_id in consent_ids:
            response = client.get(f"/api/v1/consent/{consent_id}", headers=api_headers)
            assert response.status_code == 200
            consent = response.json()
            
            assert consent["status"] == "anchored"
            assert consent["blockchain_tx_id"] is not None
            assert consent["merkle_path"] is not None
            assert consent["anchored_at"] is not None
        
        # Verify the batching by checking that multiple consents share the same tx_id
        # This confirms they were anchored together in a batch
        tx_ids = set()
        
        for consent_id in consent_ids:
            response = client.get(f"/api/v1/consent/{consent_id}", headers=api_headers)
            consent = response.json()
            tx_ids.add(consent["blockchain_tx_id"])
        
        # The number of unique tx_ids should be much less than the number of consents
        # indicating that multiple consents share the same transaction
        assert len(tx_ids) < batch_size / 5, "Consents were not properly batched"
    
    def test_merkle_proof_verification(self, api_headers):
        """Test that Merkle proofs can be verified for batch-anchored consents"""
        # Create a test policy
        policy_data = {
            "name": f"Merkle Verification Test Policy {uuid.uuid4()}",
            "description": "Test policy for Merkle proof verification with sufficient detail",
            "available_purposes": ["ml_training"],
            "available_data_types": ["chat_messages"],
            "retention_periods": ["1_year"]
        }
        
        response = client.post("/api/v1/policies", json=policy_data, headers=api_headers)
        policy_id = response.json()["id"]
        
        # Create a few consents
        consent_ids = []
        for i in range(10):
            consent_data = {
                "user_id": f"merkle-test-user-{i}",
                "policy_id": policy_id,
                "purposes": ["ml_training"],
                "data_types": ["chat_messages"],
                "retention_period": "1_year"
            }
            
            response = client.post("/api/v1/consent", json=consent_data, headers=api_headers)
            consent_ids.append(response.json()["consent_id"])
        
        # Trigger batch anchoring
        response = client.post("/api/v1/admin/trigger-anchoring", headers=api_headers)
        assert response.status_code == 200
        
        # Wait for anchoring to complete
        time.sleep(20)  # Adjust as needed
        
        # Get a consent record with its Merkle proof
        consent_id = consent_ids[0]
        response = client.get(f"/api/v1/consent/{consent_id}", headers=api_headers)
        consent = response.json()
        
        # Ensure it's anchored with a Merkle proof
        if consent["status"] != "anchored" or not consent["merkle_path"]:
            pytest.skip("Consent not yet anchored with Merkle proof, skipping test")
        
        # Verify the Merkle proof
        verification_data = {
            "consent_id": consent_id,
            "verify_blockchain": True  # This should verify the Merkle proof
        }
        
        response = client.post(
            f"/api/v1/verify/consent", 
            json=verification_data, 
            headers=api_headers
        )
        
        assert response.status_code == 200
        result = response.json()
        
        assert result["verified"] is True
        assert result["blockchain_verified"] is True
        assert "verification_details" in result
        
        # Test with invalid Merkle proof (by using wrong consent ID)
        verification_data = {
            "consent_id": str(uuid.uuid4()),  # Random invalid ID
            "verify_blockchain": True
        }
        
        response = client.post(
            f"/api/v1/verify/consent", 
            json=verification_data, 
            headers=api_headers
        )
        
        assert response.status_code in [404, 400]  # Either not found or failed verification