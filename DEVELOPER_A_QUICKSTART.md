# Developer A Quick Start (Backend - Python/FastAPI)

## Your Responsibilities

You own the **backend service** which handles:
- FastAPI REST API endpoints
- Supabase database operations  
- User authentication
- Consent management business logic
- **HTTP client** to call the midnight-service

You **DO NOT** need to:
- Understand ZK proofs or Compact language
- Set up Midnight proof server
- Deploy blockchain contracts
- Write TypeScript/Node.js code

---

## Setup (15 minutes)

### 1. Install Dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Environment Variables

Create `backend/.env`:

```bash
# Database
SUPABASE_URL=https://bepxovowzxeizpavqnvd.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_key_here

# Midnight Service
MIDNIGHT_SERVICE_URL=http://localhost:3001
USE_MOCK_MIDNIGHT=true  # Start with mock, switch to false later

# API
DEBUG=true
PORT=8000
```

### 3. Start Backend with Mock

```bash
cd backend
uvicorn main:app --reload --port 8000
```

Visit http://localhost:8000/docs to see API documentation.

---

## Your Tasks

### Task 1: Create HTTP Client for Midnight Service

**File:** `backend/app/services/midnight_client.py`

```python
import httpx
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class MidnightClient:
    """HTTP client for Midnight ZK proof service."""
    
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.client = httpx.AsyncClient(timeout=30.0)
    
    async def create_consent_proof(
        self, 
        user_id: str, 
        consent_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Create a ZK proof for a consent record.
        
        Args:
            user_id: User identifier
            consent_data: Consent details (policy_id, purposes, data_types, etc.)
        
        Returns:
            Dict with keys: zk_proof, commitment, transaction_id, block_number, anchored_at
        
        Raises:
            httpx.HTTPError: If request fails
        """
        try:
            response = await self.client.post(
                f"{self.base_url}/api/proof/consent/create",
                json={
                    "user_id": user_id,
                    "consent_data": consent_data
                }
            )
            response.raise_for_status()
            result = response.json()
            
            if not result.get("success"):
                raise RuntimeError(f"Proof generation failed: {result.get('error')}")
            
            return result["proof"]
            
        except httpx.HTTPError as e:
            logger.error(f"Midnight service request failed: {e}")
            raise
    
    async def verify_consent_proof(
        self,
        consent_id: str,
        proof: str,
        commitment: str
    ) -> Dict[str, Any]:
        """Verify a ZK proof."""
        response = await self.client.post(
            f"{self.base_url}/api/proof/consent/verify",
            json={
                "consent_id": consent_id,
                "proof": proof,
                "commitment": commitment
            }
        )
        response.raise_for_status()
        return response.json()
    
    async def get_transaction_status(self, transaction_id: str) -> Dict[str, Any]:
        """Get blockchain transaction status."""
        response = await self.client.get(
            f"{self.base_url}/api/proof/transaction/{transaction_id}"
        )
        response.raise_for_status()
        return response.json()
    
    async def health_check(self) -> Dict[str, Any]:
        """Check if midnight service is healthy."""
        response = await self.client.get(f"{self.base_url}/health")
        response.raise_for_status()
        return response.json()
    
    async def close(self):
        """Close HTTP client."""
        await self.client.aclose()
```

### Task 2: Create Mock Client for Testing

**File:** `backend/app/services/midnight_client_mock.py`

```python
import uuid
from datetime import datetime
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class MidnightClientMock:
    """Mock midnight client for testing without real blockchain."""
    
    def __init__(self, base_url: str = None):
        self.base_url = base_url or "http://mock-midnight:3001"
        logger.info("Using MOCK midnight client - no real ZK proofs")
    
    async def create_consent_proof(
        self, 
        user_id: str, 
        consent_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Return fake proof matching API contract."""
        logger.info(f"MOCK: Creating proof for user {user_id}")
        
        return {
            "zk_proof": f"0x{'a' * 130}",  # Fake 66-char hex string
            "commitment": f"0x{'b' * 130}",
            "transaction_id": f"mock-tx-{uuid.uuid4().hex[:16]}",
            "block_number": 999999,
            "anchored_at": datetime.utcnow().isoformat()
        }
    
    async def verify_consent_proof(
        self,
        consent_id: str,
        proof: str,
        commitment: str
    ) -> Dict[str, Any]:
        """Return mock verification result."""
        return {
            "success": True,
            "valid": True,
            "verified_at": datetime.utcnow().isoformat(),
            "on_chain": True,
            "block_number": 999999
        }
    
    async def get_transaction_status(self, transaction_id: str) -> Dict[str, Any]:
        """Return mock transaction status."""
        return {
            "transaction_id": transaction_id,
            "status": "confirmed",
            "block_number": 999999,
            "confirmations": 10,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    async def health_check(self) -> Dict[str, Any]:
        """Return mock health status."""
        return {
            "status": "healthy",
            "services": {
                "proof_server": "mock",
                "midnight_node": "mock",
                "contract": "mock"
            },
            "contract_address": "mock-contract-xyz789"
        }
    
    async def close(self):
        """Nothing to close in mock."""
        pass
```

### Task 3: Update ConsentService

**File:** `backend/app/services/consent_service.py`

```python
from app.services.midnight_client import MidnightClient
from app.services.midnight_client_mock import MidnightClientMock
from app.core.config import settings

class ConsentService:
    def __init__(self):
        self.supabase = get_supabase()
        
        # Choose real or mock client based on config
        if settings.USE_MOCK_MIDNIGHT:
            self.midnight_client = MidnightClientMock()
            logger.info("Using MOCK midnight client")
        else:
            self.midnight_client = MidnightClient(settings.MIDNIGHT_SERVICE_URL)
            logger.info(f"Using REAL midnight client at {settings.MIDNIGHT_SERVICE_URL}")
    
    async def create_consent(
        self, 
        consent_data: Dict[str, Any], 
        company_id: str
    ) -> ConsentRecord:
        """Create consent with ZK proof."""
        
        # Hash user ID for privacy
        user_id_hash = self._hash_user_id(consent_data["user_id"], company_id)
        
        # Prepare consent data for blockchain
        blockchain_data = {
            "policy_id": consent_data["policy_id"],
            "purposes": consent_data["purposes"],
            "data_types": consent_data["data_types"],
            "retention_period": consent_data.get("retention_period", "2_years"),
            "timestamp": datetime.utcnow().isoformat(),
            "user_id_hash": user_id_hash
        }
        
        # Create ZK proof via midnight service
        logger.info(f"Requesting ZK proof for user {consent_data['user_id']}")
        proof_result = await self.midnight_client.create_consent_proof(
            user_id=consent_data["user_id"],
            consent_data=blockchain_data
        )
        
        logger.info(f"✅ ZK proof generated: {proof_result['transaction_id']}")
        
        # Create consent record in database
        consent_record = ConsentRecord(
            user_id=consent_data["user_id"],
            user_id_hash=user_id_hash,
            company_id=company_id,
            policy_id=consent_data["policy_id"],
            purposes=consent_data["purposes"],
            data_types=consent_data["data_types"],
            status="anchored",  # Already anchored via midnight service
            proof_hash=proof_result["commitment"],  # Store commitment as proof_hash
            blockchain_tx_id=proof_result["transaction_id"],
            created_at=datetime.utcnow(),
            anchored_at=datetime.fromisoformat(proof_result["anchored_at"])
        )
        
        # Store in Supabase
        result = self.supabase.table("consent_records").insert(
            consent_record.to_dict()
        ).execute()
        
        return consent_record
```

### Task 4: Add Configuration

**File:** `backend/app/core/config.py`

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Existing settings...
    
    # Midnight Service Configuration
    MIDNIGHT_SERVICE_URL: str = "http://localhost:3001"
    USE_MOCK_MIDNIGHT: bool = True  # Toggle mock vs real
    MIDNIGHT_TIMEOUT_SECONDS: int = 30
    
    class Config:
        env_file = ".env"

settings = Settings()
```

### Task 5: Write Tests

**File:** `backend/tests/test_midnight_client.py`

```python
import pytest
from app.services.midnight_client_mock import MidnightClientMock

@pytest.mark.asyncio
async def test_mock_create_consent_proof():
    """Test mock midnight client."""
    client = MidnightClientMock()
    
    proof = await client.create_consent_proof(
        user_id="test-user-123",
        consent_data={
            "policy_id": "policy-uuid",
            "purposes": ["ml_training"],
            "data_types": ["chat_messages"],
            "timestamp": "2025-11-12T10:00:00Z"
        }
    )
    
    # Verify response matches API contract
    assert "zk_proof" in proof
    assert "commitment" in proof
    assert "transaction_id" in proof
    assert "block_number" in proof
    assert "anchored_at" in proof
    
    # Verify format
    assert proof["zk_proof"].startswith("0x")
    assert proof["commitment"].startswith("0x")
    assert proof["transaction_id"].startswith("mock-tx-")
    assert isinstance(proof["block_number"], int)
```

---

## Testing Your Work

### 1. Unit Tests
```bash
cd backend
pytest tests/test_midnight_client.py -v
```

### 2. Integration Tests with Mock
```bash
USE_MOCK_MIDNIGHT=true pytest tests/integration/ -v
```

### 3. Manual Testing
```bash
# Start backend
uvicorn main:app --reload

# Test consent creation
curl -X POST http://localhost:8000/api/v1/consent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer demo_dev_token" \
  -d '{
    "user_id": "test-user",
    "policy_id": "7a20f37e-76df-4708-9fbe-a8a89fe99278",
    "purposes": ["ml_training"],
    "data_types": ["chat_messages"],
    "retention_period": "2_years"
  }'
```

---

## When Blockchain Developer is Ready

1. **They will tell you the midnight-service is running**
   ```bash
   curl http://localhost:3001/health
   ```

2. **Switch to real client**
   ```bash
   # In .env
   USE_MOCK_MIDNIGHT=false
   ```

3. **Restart backend and test**
   ```bash
   uvicorn main:app --reload
   # Try creating consent - should get real ZK proof!
   ```

---

## Git Workflow

### Your Branch
```bash
git checkout -b feature/backend-consent-api
```

### Commit Often
```bash
git add backend/app/services/midnight_client.py
git commit -m "feat(backend): add midnight service HTTP client"

git add backend/app/services/consent_service.py
git commit -m "feat(backend): integrate midnight client for ZK proofs"

git add backend/tests/test_midnight_client.py
git commit -m "test(backend): add midnight client tests"
```

### Push Your Branch
```bash
git push origin feature/backend-consent-api
```

---

## Common Issues

**Q: Midnight service is not responding**  
A: Make sure `USE_MOCK_MIDNIGHT=true` in your `.env` file. You can develop independently with mocks.

**Q: How do I know if I'm using mock or real?**  
A: Check the logs - you'll see "Using MOCK midnight client" or "Using REAL midnight client"

**Q: Tests are failing**  
A: Make sure you're using the mock client in tests:
```python
@pytest.fixture
def midnight_client():
    return MidnightClientMock()
```

**Q: Need to test with real blockchain?**  
A: Coordinate with Developer B. They'll tell you when the midnight-service is ready. Then set `USE_MOCK_MIDNIGHT=false`.

---

## Checklist

- [ ] Created `midnight_client.py` with HTTP client
- [ ] Created `midnight_client_mock.py` for testing
- [ ] Updated `consent_service.py` to use midnight client
- [ ] Added configuration in `config.py`
- [ ] Wrote unit tests for midnight client
- [ ] Wrote integration tests with mocks
- [ ] Tested consent creation with mock client
- [ ] Documented any API contract issues
- [ ] Pushed branch to GitHub
- [ ] Ready for integration with real midnight-service

---

## Need Help?

- **API Contract Issues**: Check `api-contract.yaml`
- **Blockchain Developer**: Tag @developer-b in GitHub issues
- **Test Failures**: Check `tests/` directory for examples
- **Midnight Service Down**: Use `USE_MOCK_MIDNIGHT=true`

**Remember:** You don't need to understand ZK proofs or blockchain! Just call the HTTP API. 🚀
