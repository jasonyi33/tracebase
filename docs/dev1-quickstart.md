# Dev1 Quick Start: Midnight Blockchain Integration

> **Architecture Note:** The proof server and all blockchain infrastructure is **hosted by Tracebase** as a managed service. Companies do NOT run Docker containers or Midnight nodes. They integrate exclusively via SDK and dashboard. The `docker-compose.midnight.yml` file is for **Tracebase internal infrastructure only**.

## Prerequisites

- Python 3.12+
- Docker & Docker Compose (for running Tracebase internal proof server infrastructure)
- Funded Midnight testnet wallet (get tokens from the Midnight faucet)

## Setup (5 minutes)

### 1. Clone and install

```bash
cd tracebase/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp sample.env .env
```

Edit `.env` and set:

```env
USE_MOCK_BLOCKCHAIN=false
MIDNIGHT_PRIVATE_KEY=0xc21624495c06a7995f93d0f6f177a73bb31ec8c2a812f323507874bedaa5ba91
MIDNIGHT_RPC_URL=https://rpc.testnet-02.midnight.network
MIDNIGHT_CONTRACT_ADDRESS=020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9
MIDNIGHT_CHAIN_ID=2400
MIDNIGHT_NETWORK=testnet
```

### 3. Start services

```bash
# Option A: Docker — runs Tracebase-hosted proof server infra (internal only)
docker-compose -f docker-compose.midnight.yml up -d

# Option B: Direct — backend only (uses mock or connects to hosted proof server)
cd backend
python -m uvicorn main:app --reload --port 8000
```

> **Important:** `docker-compose.midnight.yml` is Tracebase internal infrastructure. Companies never run this — they integrate via SDK and API only.

### 4. Verify

```bash
curl http://localhost:8000/health
# Should return: {"status": "healthy", ...}
```

Check startup logs for:
```
✅ Midnight blockchain service active (production mode)
✅ Scheduler started — batch anchoring every 15 minutes
```

## Daily Workflow

```bash
# Start backend with real blockchain
cd backend
source .venv/bin/activate
USE_MOCK_BLOCKCHAIN=false python -m uvicorn main:app --reload --port 8000

# Run unit tests
pytest tests/test_midnight_blockchain_service.py -v

# Run integration tests (requires funded wallet)
export INTEGRATION_TEST_WALLET=0x...
pytest tests/integration/test_midnight_integration.py -v -s

# Trigger manual batch anchoring
curl -X POST http://localhost:8000/api/v1/admin/trigger-anchoring \
  -H "x-api-key: supersecretkey"

# Check blockchain status
curl http://localhost:8000/api/v1/admin/blockchain-status \
  -H "x-api-key: supersecretkey"
```

## Key Files

| File | Purpose |
|------|---------|
| `backend/app/services/midnight_blockchain_service.py` | RPC client, transaction signing, batch anchoring |
| `backend/app/services/blockchain_factory.py` | Factory pattern — selects Mock vs Midnight |
| `backend/app/services/consent_service.py` | Business logic — uses factory for blockchain |
| `backend/app/jobs/batch_anchoring_job.py` | Periodic batch anchoring of pending consents |
| `backend/app/api/v1/endpoints/admin.py` | Admin endpoints (manual trigger, status) |
| `backend/app/api/v1/endpoints/verification.py` | Public verification endpoint (on-chain proof verification) |
| `backend/tests/test_midnight_blockchain_service.py` | Unit tests |
| `backend/tests/integration/test_midnight_integration.py` | Testnet integration tests |
| `docker-compose.midnight.yml` | **Tracebase internal** infrastructure for proof server + backend |

> **Hosted Architecture:** `docker-compose.midnight.yml` is for Tracebase-managed infrastructure only. Companies integrate via `@tracebase/sdk` and the dashboard — no Docker, no proof server, no wallet management.

## How the Factory Pattern Works

```python
# In consent_service.py:
from app.services.blockchain_factory import get_blockchain_service

class ConsentService:
    def __init__(self):
        # Automatically returns Mock or Midnight based on USE_MOCK_BLOCKCHAIN
        self.blockchain_service = get_blockchain_service()
```

- `USE_MOCK_BLOCKCHAIN=true` → `MockBlockchainService` (dev2 fast iteration)
- `USE_MOCK_BLOCKCHAIN=false` → `MidnightBlockchainService` (real blockchain)

Both implement the same `BlockchainServiceInterface`:

```python
class BlockchainServiceInterface:
    async def anchor_consent(proof_hash, consent_id) -> dict
    async def anchor_batch(proof_hashes) -> dict
    async def verify_proof(proof_hash, merkle_proof, merkle_root) -> bool
    async def get_transaction(tx_id) -> dict
    def generate_proof_hash(consent_data) -> str
```

## End-to-End Test Flow

```bash
# 1. Create a consent via API
curl -X POST http://localhost:8000/api/v1/consent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer demo_dev_token" \
  -d '{
    "user_id": "test-user",
    "policy_id": "test-policy",
    "purposes": ["ml_training"],
    "data_types": ["chat_messages"]
  }'
# Returns: consent with status="pending_anchor"

# 2. Trigger batch anchoring (hosted proof server anchors to Midnight)
curl -X POST http://localhost:8000/api/v1/admin/trigger-anchoring \
  -H "x-api-key: supersecretkey"
# Returns: {"status": "success", "consents_anchored": 1, "blockchain_tx_id": "0x..."}

# 3. Verify consent with REAL on-chain verification
curl http://localhost:8000/api/v1/verify/<consent_id>
# Returns: status="anchored", blockchain_tx_id populated, on_chain=true
# This calls the hosted proof server which verifies the Merkle proof
# against the on-chain root hash — NOT just a database lookup
```

## Hosted Proof Server Architecture

```
Company (SDK/Dashboard)           Tracebase Cloud (Hosted)
───────────────────────          ──────────────────────────
                                 ┌──────────────────────────┐
  SDK.recordConsent() ──────────>│ api.tracebase.io         │
                                 │   └── ConsentService     │
                                 │       └── stores in DB   │
                                 │           status=pending  │
                                 │                          │
                                 │ Batch Anchoring Worker   │
                                 │   └── Every 15 min       │
                                 │   └── Builds Merkle tree │
                                 │   └── Anchors root hash  │──> Midnight Blockchain
                                 │   └── status=anchored    │
                                 │                          │
  SDK.verifyConsent() ──────────>│ GET /verify/{id}         │
  Dashboard "Verify" ──────────>│   └── Proof Server        │──> Midnight Blockchain
                                 │       └── Verifies Merkle│    (on-chain root hash)
                                 │           proof on-chain │
                                 │       └── Returns        │
                                 │           on_chain: true │
                                 └──────────────────────────┘
```

Companies never touch Docker, proof servers, or Midnight nodes.

## Troubleshooting

### Pydantic validation errors on startup

```
MIDNIGHT_PRIVATE_KEY must be a hex string with 0x prefix
MIDNIGHT_CHAIN_ID must be a positive integer when USE_MOCK_BLOCKCHAIN=false
```

**Fix:** Ensure your `.env` has:
```env
MIDNIGHT_PRIVATE_KEY=0x...   # Must start with 0x, 66 chars total
MIDNIGHT_CHAIN_ID=2400       # Must be > 0
```

### Web3/eth_account not installed

```bash
pip install web3 eth-account
```

These are optional dependencies — the service gracefully handles their absence.

### Integration tests skipped

```
SKIPPED: INTEGRATION_TEST_WALLET environment variable not set
```

**Fix:**
```bash
export INTEGRATION_TEST_WALLET=0x<your-funded-testnet-key>
pytest tests/integration/test_midnight_integration.py -v -s
```
