# Parallel Development Architecture: dev1 (Blockchain) + dev2 (API/Frontend)

## Executive Summary

This document defines the architecture and workflow enabling **dev1** and **dev2** to build Tracebase in parallel without merge conflicts, backtracking, or blocking each other. The key innovation is a **blockchain abstraction layer** with feature flags, allowing the system to ship with mock blockchain while dev1 completes Midnight integration.

**Core Principle:** "Ship fast with mocks, integrate blockchain incrementally."

---

## Architecture: Module Boundaries

### Clear Separation of Concerns

```
┌─────────────────────────────────────────────────────────────┐
│                        dev2 Territory                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Frontend Dashboard (React)                 │ │
│  │    - Pages (Consents, Policies, Analytics)             │ │
│  │    - Components (Table, Modal, Forms)                  │ │
│  │    - Auth (Supabase)                                   │ │
│  └────────────────────────────────────────────────────────┘ │
│                              ▲                               │
│                              │ REST API                      │
│                              ▼                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           Backend API (FastAPI)                        │ │
│  │    Endpoints:                                          │ │
│  │    - /api/v1/consent (POST, GET, DELETE, LIST)        │ │
│  │    - /api/v1/policies (CRUD)                          │ │
│  │    - /api/v1/verify/dataset                           │ │
│  │    - /api/v1/ccpa/* (Right to Delete, Right to Know) │ │
│  │                                                        │ │
│  │    Services:                                           │ │
│  │    - consent_service.py (business logic)              │ │
│  │    - policy_service.py                                │ │
│  │    - ccpa_service.py                                  │ │
│  └────────────────────────────────────────────────────────┘ │
│                              ▲                               │
│                              │                               │
│                              ▼                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │        Database (Supabase PostgreSQL)                  │ │
│  │    - consent_events                                    │ │
│  │    - policies                                          │ │
│  │    - companies                                         │ │
│  │    - api_keys                                          │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

════════════════════════════════════════════════════════════════
                   ABSTRACTION BOUNDARY
                (BlockchainServiceInterface)
════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────┐
│                        dev1 Territory                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │     Blockchain Service Implementations                 │ │
│  │                                                        │ │
│  │  ┌──────────────────────┐  ┌─────────────────────┐   │ │
│  │  │ MockBlockchainService│  │MidnightBlockchainSvc│   │ │
│  │  │  - generate_fake_tx  │  │  - real Midnight SDK│   │ │
│  │  │  - instant response  │  │  - zk-SNARK proofs  │   │ │
│  │  │  - deterministic IDs │  │  - batch anchoring  │   │ │
│  │  └──────────────────────┘  └─────────────────────┘   │ │
│  │            ▲                          ▲               │ │
│  │            └──────────┬───────────────┘               │ │
│  │                       │                               │ │
│  │         BlockchainServiceInterface                    │ │
│  │         - anchor_consent(proof_hash) -> tx_id        │ │
│  │         - anchor_batch(proof_hashes) -> tx_id        │ │
│  │         - verify_proof(proof) -> bool                │ │
│  │         - get_transaction(tx_id) -> details          │ │
│  └────────────────────────────────────────────────────────┘ │
│                              ▲                               │
│                              │                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │        Midnight Infrastructure (Tracebase-hosted)       │ │
│  │    - Full node (non-block-producing)                  │ │
│  │    - Hosted proof server (proof.tracebase.io)         │ │
│  │    - Compact smart contracts                          │ │
│  │    - Merkle tree service                              │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## The Contract: BlockchainServiceInterface

This is the **sacred interface** that both devs must respect. Once defined, dev1 and dev2 can work independently.

### Interface Definition

```python
# backend/app/services/blockchain_interface.py

from abc import ABC, abstractmethod
from typing import List, Dict, Optional
from datetime import datetime

class BlockchainServiceInterface(ABC):
    """
    Abstract interface for blockchain operations.

    dev2 depends on this interface.
    dev1 implements MidnightBlockchainService conforming to this interface.
    MockBlockchainService provides instant implementation for dev2 testing.
    """

    @abstractmethod
    async def anchor_consent(
        self,
        proof_hash: str,
        consent_id: str
    ) -> Dict[str, any]:
        """
        Anchor a single consent proof to blockchain.

        Args:
            proof_hash: SHA-256 hash of consent JSON
            consent_id: UUID of consent record

        Returns:
            {
                "blockchain_tx_id": str,
                "status": "pending_anchor" | "anchored",
                "anchored_at": datetime | None,
                "simulated": bool  # True if mock, False if real
            }
        """
        pass

    @abstractmethod
    async def anchor_batch(
        self,
        proof_hashes: List[Dict[str, str]]  # [{"consent_id": "...", "proof_hash": "..."}]
    ) -> Dict[str, any]:
        """
        Anchor batch of consents using Merkle tree.

        Args:
            proof_hashes: List of consent IDs and their proof hashes

        Returns:
            {
                "blockchain_tx_id": str,
                "merkle_root": str,
                "batch_size": int,
                "anchored_at": datetime,
                "proofs": [
                    {
                        "consent_id": str,
                        "merkle_proof": List[str],  # Path from leaf to root
                        "leaf_index": int
                    }
                ],
                "simulated": bool
            }
        """
        pass

    @abstractmethod
    async def verify_proof(
        self,
        proof_hash: str,
        merkle_proof: List[str],
        merkle_root: str
    ) -> bool:
        """
        Verify that a consent proof is included in blockchain.

        Args:
            proof_hash: SHA-256 of consent
            merkle_proof: Path from leaf to root
            merkle_root: Root hash anchored on-chain

        Returns:
            True if proof is valid, False otherwise
        """
        pass

    @abstractmethod
    async def get_transaction(
        self,
        tx_id: str
    ) -> Optional[Dict[str, any]]:
        """
        Retrieve blockchain transaction details.

        Args:
            tx_id: Blockchain transaction ID

        Returns:
            {
                "tx_id": str,
                "block_number": int,
                "timestamp": datetime,
                "status": "confirmed" | "pending" | "failed",
                "merkle_root": str,
                "simulated": bool
            } or None if not found
        """
        pass

    @abstractmethod
    def generate_proof_hash(self, consent_data: Dict) -> str:
        """
        Generate deterministic SHA-256 hash of consent data.

        Args:
            consent_data: Consent record as dict

        Returns:
            Hex-encoded SHA-256 hash (64 characters, lowercase)
        """
        pass
```

### Feature Flag Configuration

```python
# backend/app/core/config.py

from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Blockchain Mode Toggle
    USE_MOCK_BLOCKCHAIN: bool = True  # Default: mock for development

    # Midnight Configuration (only used if USE_MOCK_BLOCKCHAIN=false)
    MIDNIGHT_NETWORK: str = "testnet"
    MIDNIGHT_RPC_URL: str = "https://testnet-api.midnight.io/v1"
    MIDNIGHT_PRIVATE_KEY: str = ""
    MIDNIGHT_CHAIN_ID: int = 0
    MIDNIGHT_CONTRACT_ADDRESS: str = "020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9"

    # Batch Processing
    BATCH_ANCHOR_INTERVAL_MINUTES: int = 15

    class Config:
        env_file = ".env"

settings = Settings()
```

### Service Factory Pattern

```python
# backend/app/services/blockchain_factory.py

from app.core.config import settings
from app.services.blockchain_interface import BlockchainServiceInterface
from app.services.mock_blockchain_service import MockBlockchainService
from app.services.midnight_blockchain_service import MidnightBlockchainService
import logging

logger = logging.getLogger(__name__)

def get_blockchain_service() -> BlockchainServiceInterface:
    """
    Factory function returning appropriate blockchain service.

    This is the ONLY place where dev1/dev2 code paths diverge.
    """
    if settings.USE_MOCK_BLOCKCHAIN:
        logger.info("🔧 Using MockBlockchainService (development mode)")
        return MockBlockchainService()
    else:
        logger.info("⛓️  Using MidnightBlockchainService (production mode)")
        return MidnightBlockchainService()
```

---

## Development Workflow: How dev1 and dev2 Collaborate

### Phase 1: Initial Setup (Week 1, Day 1-2)

**Joint Task:** Define the interface contract

```bash
# Both devs together
1. Review BlockchainServiceInterface
2. Agree on method signatures, return types, error handling
3. Create interface file and commit to main

git checkout -b setup/blockchain-interface
# Create backend/app/services/blockchain_interface.py
git add backend/app/services/blockchain_interface.py
git commit -m "feat: define BlockchainServiceInterface contract"
git push origin setup/blockchain-interface
# Create PR, both devs review and approve
# Merge to main
```

**Outcome:** Both devs now have a stable contract to code against.

---

### Phase 2: Parallel Development (Week 1-4)

#### dev2 Workflow (API/Frontend Track)

**Week 1-2: Backend API with Mock Blockchain**

```bash
# dev2 branch
git checkout -b dev2/api-foundation

# Work on:
1. Backend API endpoints (consent, policies, verification)
2. Database schema & Alembic migrations
3. MockBlockchainService implementation (instant responses)
4. API authentication (get_api_key, get_secret_key)
5. Rate limiting
6. Unit tests using MockBlockchainService

# Key file: backend/app/services/consent_service.py
from app.services.blockchain_factory import get_blockchain_service

class ConsentService:
    def __init__(self):
        # Uses factory - will be MockBlockchainService in dev
        self.blockchain_service = get_blockchain_service()

    async def create_consent(self, consent_data, company_id):
        proof_hash = self.blockchain_service.generate_proof_hash(consent_data)

        # Call blockchain service (mock in dev, real in prod)
        blockchain_result = await self.blockchain_service.anchor_consent(
            proof_hash=proof_hash,
            consent_id=consent_data["consent_id"]
        )

        # Store in database
        # Return response
        ...

# Merge to main frequently (daily if possible)
git add .
git commit -m "feat: implement consent API with mock blockchain"
git push origin dev2/api-foundation
# Create PR, automated tests run, merge to main
```

**Week 2-3: Frontend Dashboard**

```bash
git checkout main
git pull
git checkout -b dev2/dashboard-foundation

# Work on:
1. React app setup with Vite
2. Dashboard pages (Consents, Policies, Analytics)
3. Supabase Auth integration
4. API client (Axios + React Query)
5. Components (Table, Modal, Forms)

# Frontend calls backend API - doesn't care about blockchain implementation
# All blockchain complexity is hidden behind API

git add frontend/
git commit -m "feat: implement dashboard with analytics"
git push origin dev2/dashboard-foundation
# PR -> merge to main
```

**Week 3-4: SDK Development**

```bash
git checkout -b dev2/sdk-implementation

# Work on:
1. TypeScript SDK (recordConsent, revokeConsent)
2. Offline queue (IndexedDB)
3. Pre-built consent modal
4. CDN deployment

# SDK calls backend API - blockchain abstraction is server-side

git add sdk/
git commit -m "feat: implement JavaScript SDK with offline queue"
git push origin dev2/sdk-implementation
# PR -> merge to main
```

---

#### dev1 Workflow (Blockchain Track)

**Week 1-2: Midnight Infrastructure Setup**

```bash
# dev1 branch (long-lived, parallel to dev2)
git checkout -b dev1/midnight-integration

# Work on:
1. Midnight full node setup (Docker compose — Tracebase internal infra)
2. Hosted proof server deployment (proof.tracebase.io)
3. Compact smart contract development (ConsentManager.compact)
4. Contract deployment to testnet
5. Python SDK integration (midnight-sdk)

# Files dev1 owns:
- contracts/ConsentManager.compact
- contracts/deployment.json
- backend/app/services/midnight_blockchain_service.py
- docker-compose.midnight.yml
- scripts/deploy-contract.py

# dev1 works in isolation, doesn't affect dev2
# Commits to dev1/midnight-integration branch

git add contracts/ backend/app/services/midnight_blockchain_service.py
git commit -m "feat: deploy Midnight contract to testnet"
git push origin dev1/midnight-integration

# NO merge to main yet - still in progress
```

**Week 2-3: MidnightBlockchainService Implementation**

```bash
# Continuing in dev1/midnight-integration branch

# Implement MidnightBlockchainService conforming to BlockchainServiceInterface
class MidnightBlockchainService(BlockchainServiceInterface):
    async def anchor_consent(self, proof_hash, consent_id):
        # Real implementation using Midnight SDK
        # Call smart contract
        # Wait for confirmation
        # Return result matching interface contract
        ...

    async def anchor_batch(self, proof_hashes):
        # Build Merkle tree
        # Anchor root to Midnight
        # Return proofs matching interface contract
        ...

# Unit tests for MidnightBlockchainService
# Integration tests with testnet

git add backend/app/services/midnight_blockchain_service.py tests/
git commit -m "feat: implement MidnightBlockchainService with real SDK"
git push origin dev1/midnight-integration
```

**Week 3-4: Integration Testing & Merge**

```bash
# dev1 validates that MidnightBlockchainService works
# Runs integration tests against testnet
# Confirms all methods conform to BlockchainServiceInterface

# When ready to merge:
git checkout main
git pull  # Gets all dev2's latest work
git checkout dev1/midnight-integration
git rebase main  # Replay dev1 work on top of dev2's work

# Resolve any conflicts (should be minimal due to module separation)
# Run full test suite (dev2's tests still work because interface is unchanged)

git push origin dev1/midnight-integration --force-with-lease
# Create PR to main
# Automated tests run (both dev1 and dev2 tests)
# Code review
# Merge to main

# After merge: Set USE_MOCK_BLOCKCHAIN=false in production .env
```

---

### Phase 3: Gradual Integration (Week 4+)

**Feature Flag Rollout:**

```python
# Environment-based toggle
# Development: USE_MOCK_BLOCKCHAIN=true  (fast iteration)
# Staging: USE_MOCK_BLOCKCHAIN=false (test real blockchain)
# Production: USE_MOCK_BLOCKCHAIN=false (real blockchain)

# Can also use per-request override for testing
@router.post("/consent")
async def create_consent(
    consent_data: ConsentCreate,
    force_mock: bool = Query(False),  # Testing flag
    ...
):
    if force_mock:
        service = MockBlockchainService()
    else:
        service = get_blockchain_service()
    ...
```

---

## CI/CD Pipeline: Automated Testing & Deployment

### GitHub Actions Workflow

```yaml
# .github/workflows/ci-cd.yml

name: CI/CD Pipeline

on:
  push:
    branches: [main, 'dev1/**', 'dev2/**']
  pull_request:
    branches: [main]

jobs:
  # Job 1: Backend Tests (Always runs with mock blockchain)
  backend-tests:
    runs-on: ubuntu-latest
    env:
      USE_MOCK_BLOCKCHAIN: true  # CI always uses mock for speed

    steps:
      - uses: actions/checkout@v3

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
          pip install pytest pytest-asyncio pytest-cov

      - name: Run backend tests
        run: |
          cd backend
          pytest tests/ --cov=app --cov-report=xml

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./backend/coverage.xml

  # Job 2: Frontend Tests
  frontend-tests:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: |
          cd frontend
          npm ci

      - name: Run frontend tests
        run: |
          cd frontend
          npm run test

      - name: Build frontend
        run: |
          cd frontend
          npm run build

  # Job 3: SDK Tests
  sdk-tests:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: |
          cd sdk
          npm ci

      - name: Run SDK tests
        run: |
          cd sdk
          npm run test

      - name: Build SDK
        run: |
          cd sdk
          npm run build

  # Job 4: Integration Tests (dev1 only - tests real blockchain)
  blockchain-integration:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/dev1/midnight-integration' || github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v3

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
          pip install pytest

      - name: Run blockchain integration tests
        env:
          USE_MOCK_BLOCKCHAIN: false
          MIDNIGHT_RPC_URL: ${{ secrets.MIDNIGHT_TESTNET_RPC }}
          MIDNIGHT_PRIVATE_KEY: ${{ secrets.MIDNIGHT_TEST_PRIVATE_KEY }}
        run: |
          cd backend
          pytest tests/integration/test_midnight_blockchain.py

  # Job 5: Deploy to Staging (on main branch)
  deploy-staging:
    needs: [backend-tests, frontend-tests, sdk-tests]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Railway (Staging)
        uses: bervProject/railway-deploy@main
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
          service: tracebase-backend-staging
        env:
          USE_MOCK_BLOCKCHAIN: true  # Staging uses mock initially

      - name: Deploy frontend to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy frontend/dist --project-name=tracebase-staging
```

### Key CI/CD Principles

1. **All tests run with mock blockchain by default** (fast, reliable)
2. **dev1 branch has additional integration tests** (real blockchain)
3. **Main branch deploys to staging automatically** (continuous delivery)
4. **Production deployment is manual** (requires approval)
5. **Feature flags allow gradual rollout** (mock → real blockchain)

---

## Branching Strategy: Trunk-Based Development

```
main (production-ready at all times)
  │
  ├─ dev2/api-foundation (merged daily)
  ├─ dev2/dashboard-foundation (merged daily)
  ├─ dev2/sdk-implementation (merged daily)
  │
  └─ dev1/midnight-integration (long-lived, merged when complete)
       │
       ├─ dev1/contract-deployment (merged to dev1 branch)
       └─ dev1/sdk-integration (merged to dev1 branch)
```

### Rules:

1. **dev2 merges to main frequently** (daily if possible) - small PRs
2. **dev1 works in long-lived branch** (2-4 weeks) - large PR at end
3. **main always works** (with mock blockchain)
4. **dev1 rebases on main regularly** (weekly) to avoid massive merge conflicts
5. **Both devs review each other's PRs** (knowledge sharing)

---

## Development Environment Setup

### dev2 Setup (.env for dev2)

```bash
# backend/.env (dev2)
USE_MOCK_BLOCKCHAIN=true  # Always mock for dev2

DATABASE_URL=postgresql://localhost/tracebase_dev
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key

# Mock blockchain settings (no Midnight needed)
BATCH_ANCHOR_INTERVAL_MINUTES=15

# API keys
SECRET_KEY=dev-secret-key-12345
```

### dev1 Setup (.env for dev1)

```bash
# backend/.env (dev1)
USE_MOCK_BLOCKCHAIN=false  # Real blockchain for dev1

DATABASE_URL=postgresql://localhost/tracebase_dev
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key

# Midnight blockchain settings
MIDNIGHT_NETWORK=testnet
MIDNIGHT_RPC_URL=https://testnet-api.midnight.io/v1
MIDNIGHT_PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
MIDNIGHT_CHAIN_ID=1
MIDNIGHT_CONTRACT_ADDRESS=020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9

BATCH_ANCHOR_INTERVAL_MINUTES=15
```

### Docker Compose for dev1 (Midnight Infrastructure)

```yaml
# docker-compose.midnight.yml (dev1 only)

version: '3.8'

services:
  midnight-node:
    image: midnight/node:latest
    ports:
      - "3000:3000"
    environment:
      - NETWORK=testnet
    volumes:
      - midnight-data:/data

  proof-server:
    image: midnight/proof-server:latest
    ports:
      - "8080:8080"
    environment:
      - NODE_URL=http://midnight-node:3000

  indexer:
    image: midnight/indexer:latest
    ports:
      - "5432:5432"
    environment:
      - NODE_URL=http://midnight-node:3000

volumes:
  midnight-data:
```

---

## Task Splits: dev1 vs dev2

### dev1 Tasks (Blockchain Focus)

**Week 1-2: Infrastructure & Contracts**
1. ✅ Set up Midnight full node (Docker — Tracebase internal infra)
2. ✅ Deploy hosted proof server (proof.tracebase.io)
3. ✅ Write ConsentManager.compact smart contract
4. ✅ Deploy contract to Midnight testnet
5. ✅ Test contract functions (anchorBatch, verifyProof)
6. ✅ Document contract ABI and deployment address

**Week 2-3: Python SDK Integration**
7. ✅ Install Midnight Python SDK
8. ✅ Implement MidnightBlockchainService class
9. ✅ Build Merkle tree service (custom_merkle.py)
10. ✅ Implement anchor_consent() method
11. ✅ Implement anchor_batch() method
12. ✅ Implement verify_proof() method
13. ✅ Write unit tests for MidnightBlockchainService

**Week 3-4: Integration & Testing**
14. ✅ Integration tests with testnet
15. ✅ Batch anchoring cron job (APScheduler)
16. ✅ Error handling (retry logic, alerts)
17. ✅ Performance optimization (proof generation <5s)
18. ✅ Documentation (how to run Midnight infrastructure)
19. ✅ PR to main with full integration

**Files dev1 Owns:**
- `contracts/ConsentManager.compact`
- `backend/app/services/midnight_blockchain_service.py`
- `backend/app/services/merkle_tree.py`
- `backend/app/services/custom_merkle.py`
- `docker-compose.midnight.yml`
- `scripts/deploy-contract.py`
- `tests/integration/test_midnight_blockchain.py`

---

### dev2 Tasks (API/Frontend Focus)

**Week 1: Backend Foundation**
1. ✅ FastAPI project setup + Supabase connection
2. ✅ Database schema (Alembic migrations)
3. ✅ BlockchainServiceInterface definition (joint with dev1)
4. ✅ MockBlockchainService implementation
5. ✅ API authentication (get_api_key, get_secret_key)
6. ✅ Rate limiting (slowapi)

**Week 1-2: Consent & Policy APIs**
7. ✅ POST /api/v1/consent endpoint
8. ✅ GET /api/v1/consent/:id endpoint
9. ✅ DELETE /api/v1/consent/:id (revoke)
10. ✅ GET /api/v1/consent (list with pagination)
11. ✅ POST /api/v1/consent/batch-revoke
12. ✅ Consent service with blockchain integration via factory
13. ✅ Policy CRUD endpoints (create, list, get, update)
14. ✅ Policy versioning logic

**Week 2: Verification & CCPA**
15. ✅ POST /api/v1/verify/dataset endpoint
16. ✅ GET /api/v1/verify/:consent_id (public)
17. ✅ POST /api/v1/ccpa/delete-request
18. ✅ GET /api/v1/ccpa/user-data/:id
19. ✅ Unit tests for all endpoints (using mock blockchain)
20. ✅ OpenAPI documentation

**Week 2-3: Frontend Dashboard**
21. ✅ React + Vite setup with Tailwind CSS
22. ✅ Supabase Auth integration
23. ✅ Dashboard layout (Header, Sidebar, Routes)
24. ✅ API Keys page (display, copy, reveal)
25. ✅ Policies page (list, create, edit)
26. ✅ Consents page (table, search, filter, pagination)
27. ✅ Analytics page (metrics + charts)
28. ✅ Public proof pages (/proof/:id)

**Week 3-4: SDK Development**
29. ✅ TypeScript SDK core (init, recordConsent, revokeConsent)
30. ✅ Offline queue (IndexedDB)
31. ✅ Pre-built consent modal component
32. ✅ SDK bundling (<50KB gzipped)
33. ✅ CDN deployment (Cloudflare)
34. ✅ SDK documentation + examples

**Files dev2 Owns:**
- `backend/app/api/v1/endpoints/*` (all endpoint files)
- `backend/app/services/consent_service.py`
- `backend/app/services/mock_blockchain_service.py`
- `backend/app/core/security.py`
- `backend/app/core/rate_limit.py`
- `backend/app/schemas/*`
- `backend/app/models/*`
- `backend/alembic/versions/*`
- `frontend/` (entire directory)
- `sdk/` (entire directory)

---

## Communication Protocol

### Daily Standup (Async via Slack/Discord)

**dev1 updates:**
- "✅ Deployed contract to testnet, tx: midnight-tx-abc123"
- "🚧 Working on anchor_batch implementation, 60% done"
- "❓ Question for dev2: Can consent_id be UUID v4 or must it be specific format?"

**dev2 updates:**
- "✅ Merged consent API to main, all tests passing"
- "🚧 Building dashboard analytics page"
- "📌 MockBlockchainService returns fake tx IDs in format 0x[64 chars], is that OK for dev1?"

### Weekly Sync (30min call)

1. **Integration checkpoint:** "Are interface contracts still working?"
2. **Blockers:** "Is dev1 blocked on anything dev2 needs to provide?"
3. **Timeline:** "Is dev1 on track to merge Midnight integration by Week 4?"
4. **Code review:** Review each other's PRs

---

## Error Recovery: What If Things Go Wrong?

### Scenario 1: dev1's Midnight Integration Takes Longer Than Expected

**Solution:** dev2 keeps shipping with mock blockchain
- Main branch stays functional
- Production can launch with mock blockchain
- Feature flag allows enabling real blockchain when ready
- No backtracking needed for dev2

### Scenario 2: Interface Contract Needs to Change

**Solution:** Versioned interfaces
```python
# If dev1 discovers interface needs new method:
class BlockchainServiceInterface(ABC):
    # ... existing methods ...

    @abstractmethod
    async def get_proof_status(self, tx_id: str) -> str:
        """NEW method added in v1.1"""
        pass

# MockBlockchainService must implement it
class MockBlockchainService(BlockchainServiceInterface):
    async def get_proof_status(self, tx_id: str) -> str:
        return "confirmed"  # Instant mock response

# dev2 updates ConsentService to use new method
# dev1 implements real version in MidnightBlockchainService
```

**Process:**
1. dev1 proposes interface change via GitHub issue
2. Both devs discuss and agree
3. dev1 updates interface + MockBlockchainService
4. dev2 updates ConsentService to use new method
5. Both merge their changes

### Scenario 3: Merge Conflict Between dev1 and dev2

**Prevention:**
- dev1 rebases on main weekly (git rebase main)
- File ownership is clear (dev1 owns contracts/, dev2 owns frontend/)
- Shared files (interface, config) have clear change protocol

**If it happens:**
```bash
# dev1 rebasing before PR
git checkout dev1/midnight-integration
git fetch origin
git rebase origin/main

# If conflicts in shared files:
# 1. Resolve conflicts favoring the interface contract
# 2. Update MidnightBlockchainService to match
# 3. Run tests to ensure everything works
git add .
git rebase --continue
```

---

## Success Criteria

**After 4 Weeks:**

✅ dev2 has shipped:
- Working backend API (all endpoints functional)
- Dashboard (users can view consents, policies, analytics)
- SDK (developers can integrate in <10 minutes)
- All using MockBlockchainService (instant, reliable)

✅ dev1 has delivered:
- Midnight contract deployed to testnet
- MidnightBlockchainService fully implemented
- Integration tests passing on testnet
- Ready to merge to main

✅ System is production-ready with feature flag:
- `USE_MOCK_BLOCKCHAIN=true` → Ship MVP immediately
- `USE_MOCK_BLOCKCHAIN=false` → Switch to real blockchain when validated

✅ Zero merge conflicts:
- Clean module boundaries respected
- Interface contract never broken
- Both devs productive throughout

---

## Next Steps

1. **Both devs:** Review and approve this architecture document
2. **Joint session (1 hour):** Define BlockchainServiceInterface final contract
3. **dev2:** Start on backend API foundation
4. **dev1:** Start on Midnight node setup
5. **Weekly syncs:** Monday 10am to align and unblock

Ready to start? 🚀
