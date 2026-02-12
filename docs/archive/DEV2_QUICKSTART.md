# Dev2 Quick Start Guide

**Welcome Dev2!** This guide gets you started building the API, dashboard, and SDK while dev1 works on Midnight blockchain integration in parallel.

> **Architecture Note:** All blockchain infrastructure (proof server, Midnight node, batch anchoring) is **hosted by Tracebase** as a managed SaaS service. Companies integrate via SDK and dashboard only — no Docker containers, no proof server management. The `docker-compose.midnight.yml` is Tracebase internal infrastructure. You should never need to interact with it.

## Your Territory

You own everything **except** blockchain internals:

✅ **You Own:**
- `backend/app/api/v1/endpoints/` - All API endpoints (consent, policies, verification, ccpa, etc.)
- `backend/app/services/consent_service.py` - Business logic (uses mock blockchain via interface)
- `backend/app/db/` - Database schemas and migrations
- `backend/tests/` - All tests (except blockchain integration tests)
- `frontend/` - Entire React dashboard
- `sdk/` - TypeScript SDK for client-side integration
- `docs/` - API documentation
- `backend/app/services/mock_blockchain_service.py` - Mock implementation (you can modify for testing)

❌ **Dev1 Owns (Don't Touch):**
- `contracts/` - Midnight smart contracts
- `backend/app/services/midnight_blockchain_service.py` - Real blockchain integration
- `backend/app/services/merkle_tree.py` - Cryptographic Merkle tree
- `docker-compose.midnight.yml` - Tracebase-hosted proof server infrastructure (internal only, not customer-facing)
- `backend/app/jobs/batch_anchoring_job.py` - Batch anchoring worker
- `backend/tests/integration/blockchain/` - Blockchain integration tests

## Setup (5 Minutes)

### 1. Environment Configuration

✅ **Already Done!** The `.env` file is configured for you:

```bash
USE_MOCK_BLOCKCHAIN=true  # You work with mock, dev1 builds real integration
```

### 2. Install Dependencies

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install

# SDK
cd ../sdk
npm install
```

### 3. Database Setup

```bash
# Start Supabase (or configure existing Supabase project)
# Update backend/.env with your Supabase credentials

cd backend
alembic upgrade head  # Run database migrations
```

### 4. Start Development Servers

```bash
# Terminal 1: Backend API
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000

# Terminal 2: Frontend Dashboard
cd frontend
npm run dev

# Terminal 3: SDK Development
cd sdk
npm run dev
```

**Test it works:**
```bash
curl http://localhost:8000/health
# Should return: {"status": "healthy"}
```

## What to Build (Priority Order)

Follow the roadmap in `docs/parallel-dev-architecture.md` → "Dev2 Task List"

### Phase 1: Core API Endpoints (Week 1-2)

**Start Here:**

1. **Consent API** (`backend/app/api/v1/endpoints/consent.py`)
   - Already has mock implementation - review and enhance
   - POST /api/v1/consent - Create consent
   - GET /api/v1/consent/{consent_id} - Get consent
   - DELETE /api/v1/consent/{consent_id} - Revoke consent
   - GET /api/v1/consent/list - List consents (paginated)

   **Test it:**
   ```bash
   cd backend
   pytest tests/test_consent.py -v
   ```

2. **Policy API** (`backend/app/api/v1/endpoints/policies.py`)
   - Already has mock implementation - review and enhance
   - POST /api/v1/policies - Create policy
   - GET /api/v1/policies - List policies
   - PUT /api/v1/policies/{policy_id} - Update policy (auto-version)

3. **Verification API** (`backend/app/api/v1/endpoints/verification.py`)
   - Build dataset verification endpoint
   - POST /api/v1/verify/dataset - Verify consent coverage for dataset
   - GET /api/v1/verify/{consent_id} - Public verification (no auth)
   - When `USE_MOCK_BLOCKCHAIN=false`, verification calls the hosted proof server for real on-chain Merkle proof verification
   - When `USE_MOCK_BLOCKCHAIN=true`, verification checks the database (mock mode)

4. **CCPA Compliance** (`backend/app/api/v1/endpoints/ccpa.py`)
   - POST /api/v1/ccpa/delete-request - Right to Delete
   - GET /api/v1/ccpa/user-data/{user_id} - Right to Know

### Phase 2: Frontend Dashboard (Week 2-3)

5. **Dashboard Layout** (`frontend/src/`)
   - Header with logo, navigation
   - Sidebar menu
   - Protected routes (Supabase Auth)
   - Reusable components (Table, Modal, Button)

6. **API Keys Page**
   - Display publishable/secret keys
   - Copy-to-clipboard functionality
   - Test/live environment toggle

7. **Policies Page**
   - List policies in table
   - Create/edit policy form
   - Version history display

8. **Consents Page**
   - Paginated consent table
   - Search by user_id
   - Filter by status (pending_anchor/anchored/revoked)
   - Click-through to consent details

9. **Analytics Dashboard**
   - Metrics cards (total consents, active, revocation rate)
   - Charts (Recharts): consents by purpose, consents by data type
   - Real-time updates with React Query

### Phase 3: SDK (Week 3-4)

10. **JavaScript SDK** (`sdk/src/`)
    - `init(apiKey)` - Initialize SDK
    - `recordConsent(userId, purposes, dataTypes)` - Record consent
    - `revokeConsent(consentId)` - Revoke consent
    - Offline queue with IndexedDB
    - Exponential backoff retry logic

11. **Pre-Built Consent Modal**
    - CCPA-compliant UI component
    - Granular checkboxes for purposes/data types
    - "Do Not Sell" toggle
    - Company branding (logo, colors)
    - Responsive mobile design

## Development Workflow

### Daily Workflow

```bash
# 1. Start your day: Pull latest from main
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b dev2/add-consent-endpoints

# 3. Build your feature
# ... code, code, code ...

# 4. Run tests (MUST PASS before committing)
cd backend
pytest tests/ -v

cd ../frontend
npm test

# 5. Commit and push
git add .
git commit -m "feat: add consent create/get/delete endpoints

- Implement POST /api/v1/consent with rate limiting
- Add GET /api/v1/consent/{id} with tenant isolation
- Implement DELETE for consent revocation
- Add tests with 100% coverage
- Uses MockBlockchainService via factory pattern"

git push origin dev2/add-consent-endpoints

# 6. Create PR to main (merge daily!)
gh pr create --title "feat: consent endpoints" --body "Ready for review"

# 7. Merge and delete branch
gh pr merge --squash
git checkout main
git pull
```

### Key Rules

✅ **DO:**
- Merge to `main` **daily** (keep main always functional with mocks)
- Write tests for every endpoint (target >80% coverage)
- Use the `MockBlockchainService` via factory pattern (never import directly)
- Follow backend standards in `agent-os/standards/backend/`
- Keep PRs small (<300 lines changed)

❌ **DON'T:**
- Touch anything in dev1's territory (see list above)
- Import `MidnightBlockchainService` directly (use factory pattern)
- Commit broken tests
- Let branches live more than 24 hours

### How Mock Blockchain Works

You interact with blockchain through the **abstraction layer**:

```python
# In your service/endpoint code:
from app.services.blockchain_factory import get_blockchain_service

# This automatically returns MockBlockchainService when USE_MOCK_BLOCKCHAIN=true
blockchain = get_blockchain_service()

# Use it like the real thing (interface is identical):
result = await blockchain.anchor_consent(proof_hash, consent_id)
# Returns: {blockchain_tx_id, status, anchored_at, simulated: True}

result = await blockchain.anchor_batch(proof_hashes)
# Returns: {blockchain_tx_id, merkle_root, batch_size, proofs, simulated: True}

verified = await blockchain.verify_proof(proof_hash, merkle_proof, merkle_root)
# Returns: True/False
```

**The magic:** When dev1 completes the real Midnight integration, we just flip `USE_MOCK_BLOCKCHAIN=false` and your code automatically uses the real blockchain via the **Tracebase-hosted proof server**. **Zero code changes needed!** Companies never run Docker containers or manage proof servers — Tracebase hosts all blockchain infrastructure.

## Testing Your Work

### Run Backend Tests

```bash
cd backend
pytest tests/ -v                    # All tests
pytest tests/test_consent.py -v    # Specific file
pytest tests/ --cov=app --cov-report=html  # Coverage report
```

### Run Frontend Tests

```bash
cd frontend
npm test                  # All tests
npm run test:coverage     # Coverage report
```

### Test SDK Locally

```bash
cd sdk
npm run build            # Build bundle
npm link                 # Link locally

# In a test HTML file:
<script src="node_modules/@tracebase/sdk/dist/tracebase.min.js"></script>
<script>
  const tb = TracebaseSDK.init('pk_test_123');
  tb.recordConsent('user_123', ['ml_training'], ['chat_messages']);
</script>
```

### Manual API Testing

Use the auto-generated Swagger docs:
```
http://localhost:8000/docs
```

Or curl:
```bash
# Health check
curl http://localhost:8000/health

# Create consent (with test API key)
curl -X POST http://localhost:8000/api/v1/consent \
  -H "Authorization: Bearer pk_test_demo" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user_123",
    "purposes": ["ml_training"],
    "data_types": ["chat_messages"],
    "policy_version": "v1.0"
  }'
```

## CI/CD Pipeline

Every push triggers automated tests:

```yaml
# .github/workflows/ci.yml
jobs:
  backend-tests:
    - Run pytest with USE_MOCK_BLOCKCHAIN=true
    - Must pass before PR can merge

  frontend-tests:
    - Run npm test
    - Must pass before PR can merge

  sdk-tests:
    - Run npm test
    - Must pass before PR can merge

  deploy-staging:
    - Triggers on merge to main
    - Deploys to Railway staging environment
    - Mock blockchain enabled
```

**When dev1 completes:** A new job `blockchain-integration` will run tests against real Midnight testnet via the hosted proof server in parallel. Companies will get real on-chain verification without any infrastructure changes on their side.

## Communication Protocol

### Daily Async Standup (5 minutes)

Post in Slack/Discord:
```
Dev2 Update 2026-02-06:
✅ Completed: Consent POST/GET endpoints with tests
🚧 In Progress: CCPA delete-request endpoint
⏭️  Next: Dashboard layout with Supabase auth
🚫 Blockers: None (using mock blockchain, all good!)
```

### Weekly Sync Call (30 minutes)

Every Monday 10am:
1. Review `BlockchainServiceInterface` - any changes needed?
2. Unblock dependencies (e.g., need new mock method?)
3. Timeline check - are we on track?
4. Quick code review of tricky PRs

## Documentation Standards

When you build endpoints, document them:

```python
@router.post("/consent", response_model=ConsentResponse)
async def create_consent(
    request: ConsentCreateRequest,
    api_key: dict = Depends(get_api_key)
):
    """
    **Create a new consent record**

    Records user consent for specific purposes and data types, then anchors
    the consent hash to the blockchain via batch Merkle tree processing.

    **Authentication:** Requires publishable (pk_) or secret (sk_) API key
    **Rate Limit:** 100 requests/minute (publishable), 1000/min (secret)

    **Request Body:**
    - user_id: Unique user identifier (will be hashed before storage)
    - purposes: List of consent purposes (e.g., ["ml_training", "analytics"])
    - data_types: List of data types (e.g., ["chat_messages", "usage_data"])
    - policy_version: Version of privacy policy user consented to

    **Response:**
    - consent_id: Unique consent identifier
    - blockchain_tx_id: Transaction ID (or "pending" if batching)
    - status: "pending_anchor" or "anchored"
    - created_at: ISO 8601 timestamp
    """
```

## Resources

### Documentation
- **Architecture:** `docs/parallel-dev-architecture.md` (read this!)
- **PRD:** `PRD.md` (product requirements)
- **Standards:** `agent-os/standards/backend/` (API patterns to follow)
- **Roadmap:** `agent-os/product/roadmap.md` (full feature list)

### Backend Standards (Must Read)
- `agent-os/standards/backend/api.md` - REST conventions
- `agent-os/standards/backend/api-keys.md` - Authentication patterns
- `agent-os/standards/backend/rate-limiting.md` - Rate limit setup
- `agent-os/standards/backend/pagination.md` - Cursor-based pagination
- `agent-os/standards/backend/error-responses.md` - Error format
- `agent-os/standards/backend/ccpa-compliance.md` - CCPA endpoints
- `agent-os/standards/backend/tenant-isolation.md` - Multi-tenant security

### API Endpoints (FastAPI)
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Tech Stack
- **Backend:** FastAPI 0.104+ (Python 3.11)
- **Frontend:** React 19 + Vite + Tailwind CSS
- **SDK:** TypeScript → UMD bundle
- **Database:** PostgreSQL 15 via Supabase
- **State:** React Query + Zustand
- **Charts:** Recharts

## Troubleshooting

### "Import error: cannot import blockchain_service"
✅ Use the factory pattern:
```python
from app.services.blockchain_factory import get_blockchain_service
blockchain = get_blockchain_service()  # Returns mock automatically
```

### "Tests failing with blockchain errors"
✅ Make sure `USE_MOCK_BLOCKCHAIN=true` in `.env`

### "Rate limit errors in tests"
✅ Tests should use `api_key="sk_test_demo"` which has 1000/min limit

### "Frontend can't connect to backend"
✅ Check CORS settings in `backend/.env`:
```
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### "SDK build failing"
✅ Make sure you're using Node 20+:
```bash
node --version  # Should be v20.x.x
npm install     # Re-install dependencies
```

## Ready to Ship?

### Pre-Merge Checklist

Before merging your PR to `main`:

- [ ] All tests pass (`pytest` and `npm test`)
- [ ] Code follows standards (`agent-os/standards/backend/`)
- [ ] API endpoints documented (docstrings)
- [ ] Test coverage >80% for new code
- [ ] PR description explains what/why
- [ ] No changes to dev1's territory
- [ ] Uses `get_blockchain_service()` factory (not direct imports)
- [ ] Tested locally with mock blockchain

### When You're Done

Once you've completed all dev2 tasks (~3-4 weeks):

1. **Full Integration Test:** Test entire flow (SDK → API → Dashboard)
2. **Performance Check:** API response times <200ms (p95)
3. **Documentation:** Update `README.md` with setup instructions
4. **Handoff to Dev1:** Coordinate merge of `dev1/midnight-integration`
5. **Feature Flag Flip:** Change `USE_MOCK_BLOCKCHAIN=false` (connects to Tracebase-hosted proof server)
6. **Verify On-Chain:** Confirm "Verify on Blockchain" in dashboard performs real on-chain Merkle proof verification
7. **Production Deploy:** Ship to Railway production!

## Questions?

- **Architecture questions:** See `docs/parallel-dev-architecture.md`
- **Product questions:** See `PRD.md` or `agent-os/product/mission.md`
- **Blockchain questions:** Ask dev1 in weekly sync
- **Bugs/blockers:** Post in Slack immediately

---

## Quick Reference

```bash
# Start development
cd backend && uvicorn main:app --reload
cd frontend && npm run dev
cd sdk && npm run dev

# Run tests
cd backend && pytest -v
cd frontend && npm test
cd sdk && npm test

# Create PR
git checkout -b dev2/feature-name
# ... code ...
git add . && git commit -m "feat: description"
git push && gh pr create

# Merge PR
gh pr merge --squash
git checkout main && git pull
```

**Ship fast, ship daily, and have fun building! 🚀**
