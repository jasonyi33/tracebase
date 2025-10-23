# Task List: Tracebase MVP Implementation

**Based on PRD:** `0001-prd-tracebase-mvp.md`  
**Development Model:** Two developers working in parallel (Backend + Frontend specialists)  
**Methodology:** Test-Driven Development (TDD) for major features  
**Timeline:** 4 weeks  
**Git Workflow:** Feature branches + Pull Requests

---

## Developer Assignments

- **Developer A (Backend Specialist)**: Tasks 1.0, 2.0, 3.0, 4.0, 8.0
- **Developer B (Frontend Specialist)**: Tasks 5.0, 6.0, 7.0, 9.0
- **Both Developers**: Tasks 10.0, 11.0

---

## Relevant Files

### Backend (`/backend/`)
- `backend/main.py` - FastAPI application entry point
- `backend/app/core/config.py` - Configuration management (env vars, settings)
- `backend/app/core/security.py` - API key authentication, password hashing
- `backend/app/db/database.py` - Supabase client initialization, database connection
- `backend/app/db/migrations/` - Alembic migration scripts
- `backend/app/models/consent.py` - SQLAlchemy consent event model
- `backend/app/models/policy.py` - SQLAlchemy policy model
- `backend/app/models/company.py` - SQLAlchemy company model
- `backend/app/models/api_key.py` - SQLAlchemy API key model
- `backend/app/schemas/consent.py` - Pydantic schemas for consent API
- `backend/app/schemas/policy.py` - Pydantic schemas for policy API
- `backend/app/api/v1/endpoints/consent.py` - Consent CRUD endpoints
- `backend/app/api/v1/endpoints/policies.py` - Policy CRUD endpoints
- `backend/app/api/v1/endpoints/verification.py` - Verification API endpoints
- `backend/app/api/v1/endpoints/ccpa.py` - CCPA compliance endpoints
- `backend/app/api/v1/deps.py` - Dependency injection (auth, db sessions)
- `backend/app/services/consent_service.py` - Business logic for consent operations
- `backend/app/services/blockchain_service.py` - Mock and real blockchain integration
- `backend/app/services/verification_service.py` - Dataset verification logic
- `backend/app/services/merkle_tree.py` - Merkle tree implementation for batch anchoring
- `backend/Dockerfile` - Docker configuration for backend
- `backend/requirements.txt` - Python dependencies
- `backend/alembic.ini` - Alembic configuration
- `backend/tests/test_consent.py` - Tests for consent endpoints
- `backend/tests/test_policies.py` - Tests for policy endpoints
- `backend/tests/test_verification.py` - Tests for verification endpoints
- `backend/tests/test_blockchain_service.py` - Tests for blockchain service
- `backend/tests/conftest.py` - Pytest fixtures and configuration

### Frontend (`/frontend/`)
- `frontend/src/main.tsx` - React application entry point
- `frontend/src/App.tsx` - Root component with routing
- `frontend/src/pages/Login.tsx` - Login page component
- `frontend/src/pages/Dashboard.tsx` - Main dashboard layout
- `frontend/src/pages/ApiKeys.tsx` - API keys management page
- `frontend/src/pages/Policies.tsx` - Policies list page
- `frontend/src/pages/PolicyCreate.tsx` - Create/edit policy form
- `frontend/src/pages/Consents.tsx` - Consents list page
- `frontend/src/pages/ConsentDetails.tsx` - Single consent detail view
- `frontend/src/pages/Analytics.tsx` - Analytics dashboard
- `frontend/src/pages/ProofPage.tsx` - Public proof verification page
- `frontend/src/components/common/Header.tsx` - Dashboard header component
- `frontend/src/components/common/Sidebar.tsx` - Dashboard sidebar navigation
- `frontend/src/components/common/Table.tsx` - Reusable table component
- `frontend/src/components/common/Modal.tsx` - Reusable modal component
- `frontend/src/api/client.ts` - API client (axios/fetch wrapper)
- `frontend/src/hooks/useConsents.ts` - React Query hook for consents
- `frontend/src/hooks/usePolicies.ts` - React Query hook for policies
- `frontend/src/store/authStore.ts` - Zustand auth state management
- `frontend/src/types/index.ts` - TypeScript type definitions
- `frontend/Dockerfile` - Docker configuration for frontend
- `frontend/package.json` - NPM dependencies
- `frontend/vite.config.ts` - Vite build configuration
- `frontend/tailwind.config.js` - Tailwind CSS configuration
- `frontend/tests/components/ApiKeys.test.tsx` - Component tests
- `frontend/tests/pages/Dashboard.test.tsx` - Page tests

### SDK (`/sdk/`)
- `sdk/src/index.ts` - SDK main entry point, exports public API
- `sdk/src/client.ts` - Core SDK client (init, recordConsent, revokeConsent)
- `sdk/src/modal.ts` - Pre-built consent modal UI
- `sdk/src/queue.ts` - Offline queue with IndexedDB
- `sdk/src/types.ts` - TypeScript type definitions
- `sdk/src/utils.ts` - Utility functions (hashing, validation)
- `sdk/package.json` - NPM dependencies
- `sdk/rollup.config.js` - Rollup bundler configuration for CDN
- `sdk/tsconfig.json` - TypeScript configuration
- `sdk/tests/client.test.ts` - Tests for SDK client
- `sdk/tests/modal.test.ts` - Tests for consent modal
- `sdk/tests/queue.test.ts` - Tests for offline queue

### Contracts (`/contracts/`)
- `contracts/consent_anchor.compact` - Midnight smart contract (Compact language)
- `contracts/deploy.py` - Deployment script for Midnight testnet
- `contracts/test_contract.py` - Contract tests

### Root
- `docker-compose.yml` - Multi-service Docker Compose configuration
- `.github/workflows/ci.yml` - GitHub Actions CI/CD pipeline
- `README.md` - Project documentation
- `.env.example` - Example environment variables
- `.gitignore` - Git ignore rules

### Notes

- **Test files** are placed alongside source files (e.g., `client.ts` and `client.test.ts` in same directory)
- **Backend tests**: Run with `pytest` from `/backend/` directory
- **Frontend tests**: Run with `npm test` from `/frontend/` directory
- **SDK tests**: Run with `npm test` from `/sdk/` directory
- **Database migrations**: Run with `alembic upgrade head` from `/backend/` directory
- **TDD Workflow**: For each feature marked with (TDD), write tests first, confirm they fail, commit tests, then implement code, verify tests pass, commit implementation

---

## Tasks

### Week 1: Infrastructure & Core Backend (Developer A)

- [ ] **1.0 Infrastructure & Project Setup** (Week 1, Days 1-2)
  - **Owner:** Developer A
  - **Dependencies:** None
  - **Branch:** `feat/infrastructure-setup`
  - **Deliverable:** Runnable monorepo with Docker, all services containerized
  
  - [ ] 1.1 Initialize monorepo structure
    - [ ] 1.1.1 Create root directory structure (`/backend`, `/frontend`, `/sdk`, `/contracts`)
    - [ ] 1.1.2 Initialize Git repository with `.gitignore` for Python, Node.js, and Docker
    - [ ] 1.1.3 Create `README.md` with project overview and setup instructions
    - [ ] 1.1.4 Create `.env.example` with all required environment variables
    - [ ] 1.1.5 Commit: "chore: initialize monorepo structure"
  
  - [ ] 1.2 Backend FastAPI setup
    - [ ] 1.2.1 Create `backend/requirements.txt` with dependencies: `fastapi`, `uvicorn`, `supabase`, `pydantic`, `python-jose`, `passlib`, `pytest`, `pytest-asyncio`, `httpx`
    - [ ] 1.2.2 Create `backend/main.py` with basic FastAPI app and health check endpoint
    - [ ] 1.2.3 Create `backend/app/core/config.py` for environment variable management (use pydantic BaseSettings)
    - [ ] 1.2.4 Create `backend/Dockerfile` with Python 3.11 base image
    - [ ] 1.2.5 Verify FastAPI runs locally: `cd backend && uvicorn main:app --reload`
    - [ ] 1.2.6 Commit: "feat: setup FastAPI backend with basic health check"
  
  - [ ] 1.3 Docker Compose configuration
    - [ ] 1.3.1 Create `docker-compose.yml` at root with services: backend, frontend (placeholder), postgres (for local dev)
    - [ ] 1.3.2 Configure backend service with volume mounts for hot reload
    - [ ] 1.3.3 Configure postgres service with persistent volume
    - [ ] 1.3.4 Create `.env` file from `.env.example` with local development values
    - [ ] 1.3.5 Test: `docker-compose up` and verify all services start
    - [ ] 1.3.6 Commit: "feat: add Docker Compose for local development"
  
  - [ ] 1.4 Supabase integration
    - [ ] 1.4.1 Create Supabase project (use free tier) at https://supabase.com
    - [ ] 1.4.2 Copy Supabase URL and anon key to `.env` file
    - [ ] 1.4.3 Create `backend/app/db/database.py` with Supabase client initialization
    - [ ] 1.4.4 Test Supabase connection in `backend/main.py` startup event
    - [ ] 1.4.5 Commit: "feat: integrate Supabase database client"
  
  - [ ] 1.5 Database schema and migrations setup
    - [ ] 1.5.1 Initialize Alembic: `cd backend && alembic init alembic`
    - [ ] 1.5.2 Configure `alembic.ini` with Supabase connection string
    - [ ] 1.5.3 Create initial migration for `companies` table (id, name, logo_url, contact_email, created_at)
    - [ ] 1.5.4 Create migration for `api_keys` table (id, company_id, key_type, key_hash, key_prefix, environment, created_at, last_used_at)
    - [ ] 1.5.5 Create migration for `policies` table (policy_id, company_id, title, description, purposes, data_types, retention_period, version, previous_version_id, active, created_at)
    - [ ] 1.5.6 Create migration for `consent_events` table (consent_id, user_id, user_id_hash, company_id, policy_id, policy_version, purposes, data_types, retention_period, metadata, proof_hash, blockchain_tx_id, merkle_proof, block_number, status, revoked, revoked_at, revocation_reason, created_at, anchored_at)
    - [ ] 1.5.7 Run migrations: `alembic upgrade head`
    - [ ] 1.5.8 Verify tables created in Supabase dashboard
    - [ ] 1.5.9 Commit: "feat: add database schema with Alembic migrations"
  
  - [ ] 1.6 Testing infrastructure
    - [ ] 1.6.1 Create `backend/tests/conftest.py` with pytest fixtures (test database, test client)
    - [ ] 1.6.2 Configure pytest to use async test support
    - [ ] 1.6.3 Create test for health check endpoint in `backend/tests/test_main.py`
    - [ ] 1.6.4 Run tests: `pytest` and verify they pass
    - [ ] 1.6.5 Commit: "test: setup pytest infrastructure with sample test"
  
  - [ ] 1.7 Create Pull Request
    - [ ] 1.7.1 Push branch: `git push origin feat/infrastructure-setup`
    - [ ] 1.7.2 Create PR with description of infrastructure setup
    - [ ] 1.7.3 Self-review: verify Docker containers start, migrations run, tests pass
    - [ ] 1.7.4 Merge PR to `main`

---

- [ ] **2.0 Core Backend API - Consent & Policy Endpoints** (Week 1, Days 3-5)
  - **Owner:** Developer A
  - **Dependencies:** 1.0 complete
  - **Branch:** `feat/core-backend-api`
  - **Deliverable:** Working consent and policy CRUD APIs with comprehensive tests
  
  - [ ] 2.1 Create SQLAlchemy models
    - [ ] 2.1.1 Create `backend/app/models/company.py` with Company model
    - [ ] 2.1.2 Create `backend/app/models/api_key.py` with ApiKey model
    - [ ] 2.1.3 Create `backend/app/models/policy.py` with Policy model
    - [ ] 2.1.4 Create `backend/app/models/consent.py` with ConsentEvent model
    - [ ] 2.1.5 Commit: "feat: add SQLAlchemy models for all tables"
  
  - [ ] 2.2 Create Pydantic schemas
    - [ ] 2.2.1 Create `backend/app/schemas/policy.py` with PolicyCreate, PolicyUpdate, PolicyResponse schemas
    - [ ] 2.2.2 Create `backend/app/schemas/consent.py` with ConsentCreate, ConsentResponse, ConsentFilter schemas
    - [ ] 2.2.3 Include validation rules (e.g., purposes must be non-empty array)
    - [ ] 2.2.4 Commit: "feat: add Pydantic schemas for API validation"
  
  - [ ] 2.3 Implement authentication (TDD)
    - [ ] 2.3.1 Write tests in `backend/tests/test_security.py` for:
      - Generating API keys (publishable and secret)
      - Hashing and verifying API keys
      - Extracting API key from Authorization header
      - Validating API key format (prefix matching)
    - [ ] 2.3.2 Run tests: `pytest backend/tests/test_security.py` - confirm they fail
    - [ ] 2.3.3 Commit tests: "test: add API key authentication tests"
    - [ ] 2.3.4 Create `backend/app/core/security.py` with functions:
      - `generate_api_key(key_type: str, environment: str) -> tuple[str, str]` (returns key and hash)
      - `hash_api_key(key: str) -> str`
      - `verify_api_key(key: str, key_hash: str) -> bool`
    - [ ] 2.3.5 Create `backend/app/api/v1/deps.py` with dependency injection:
      - `get_current_api_key(authorization: str = Header(...)) -> ApiKey`
      - Query database for API key by hash
      - Update `last_used_at` timestamp
    - [ ] 2.3.6 Run tests repeatedly, fix implementation until all pass
    - [ ] 2.3.7 Verify no overfitting: manually test with different API key formats
    - [ ] 2.3.8 Commit: "feat: implement API key authentication"
  
  - [ ] 2.4 Implement Policy endpoints (TDD)
    - [ ] 2.4.1 Write tests in `backend/tests/test_policies.py` for:
      - POST /api/v1/policies (create policy) - expect 201, verify response structure
      - GET /api/v1/policies (list policies) - expect 200, verify array response
      - GET /api/v1/policies/{id} (get policy details) - expect 200, verify single policy
      - PUT /api/v1/policies/{id} (update policy) - expect 200, verify version increment
      - Test authentication (401 without API key, 403 with publishable key)
      - Test validation errors (400 for missing required fields)
    - [ ] 2.4.2 Run tests: `pytest backend/tests/test_policies.py -v` - confirm they fail
    - [ ] 2.4.3 Commit tests: "test: add policy API endpoint tests"
    - [ ] 2.4.4 Create `backend/app/api/v1/endpoints/policies.py` with endpoints:
      - POST /api/v1/policies - create policy with auto-version "v1.0"
      - GET /api/v1/policies - list all policies for authenticated company
      - GET /api/v1/policies/{id} - get single policy by ID
      - PUT /api/v1/policies/{id} - update policy, increment version (v1.0 -> v1.1)
    - [ ] 2.4.5 Add endpoints to FastAPI router in `backend/main.py`
    - [ ] 2.4.6 Run tests repeatedly, fix implementation until all pass
    - [ ] 2.4.7 Verify with Swagger UI: http://localhost:8000/docs
    - [ ] 2.4.8 Commit: "feat: implement policy CRUD endpoints"
  
  - [ ] 2.5 Implement Consent endpoints (TDD)
    - [ ] 2.5.1 Write tests in `backend/tests/test_consent.py` for:
      - POST /api/v1/consent (record consent) - expect 201, verify consent_id and proof_url returned
      - GET /api/v1/consent/{id} (get consent details) - expect 200, verify all fields
      - DELETE /api/v1/consent/{id} (revoke consent) - expect 200, verify status updated to revoked
      - POST /api/v1/consent/batch-revoke (revoke all user consents) - expect 200, verify count
      - GET /api/v1/consent (list consents with pagination) - expect 200, verify pagination works
      - Test user_id hashing (verify user_id_hash is SHA-256 of user_id)
      - Test default status is "pending_anchor"
      - Test authentication and authorization
    - [ ] 2.5.2 Run tests: `pytest backend/tests/test_consent.py -v` - confirm they fail
    - [ ] 2.5.3 Commit tests: "test: add consent API endpoint tests"
    - [ ] 2.5.4 Create `backend/app/services/consent_service.py` with business logic:
      - `create_consent(data: ConsentCreate, company_id: UUID) -> ConsentEvent`
      - `get_consent(consent_id: UUID) -> ConsentEvent`
      - `revoke_consent(consent_id: UUID, reason: str) -> ConsentEvent`
      - `batch_revoke_consents(user_id: str, company_id: UUID, reason: str) -> int`
      - `list_consents(filters: ConsentFilter, limit: int, cursor: str) -> dict`
      - Implement SHA-256 hashing for user_id
      - Generate SHA-256 proof_hash of consent JSON
    - [ ] 2.5.5 Create `backend/app/api/v1/endpoints/consent.py` with endpoints:
      - POST /api/v1/consent - call consent_service.create_consent()
      - GET /api/v1/consent/{id} - call consent_service.get_consent()
      - DELETE /api/v1/consent/{id} - call consent_service.revoke_consent()
      - POST /api/v1/consent/batch-revoke - call consent_service.batch_revoke_consents()
      - GET /api/v1/consent - call consent_service.list_consents() with pagination
    - [ ] 2.5.6 Add endpoints to FastAPI router
    - [ ] 2.5.7 Run tests repeatedly, fix implementation until all pass
    - [ ] 2.5.8 Test manually via Swagger UI with sample data
    - [ ] 2.5.9 Commit: "feat: implement consent CRUD endpoints"
  
  - [ ] 2.6 Add error handling and validation
    - [ ] 2.6.1 Create custom exception classes in `backend/app/core/exceptions.py`: NotFoundError, UnauthorizedError, ValidationError
    - [ ] 2.6.2 Add exception handlers in `backend/main.py` to return consistent error JSON format
    - [ ] 2.6.3 Add input validation for purposes and data_types (must be from predefined list)
    - [ ] 2.6.4 Test error cases in `backend/tests/test_consent.py` and `backend/tests/test_policies.py`
    - [ ] 2.6.5 Commit: "feat: add comprehensive error handling and validation"
  
  - [ ] 2.7 Create Pull Request
    - [ ] 2.7.1 Push branch: `git push origin feat/core-backend-api`
    - [ ] 2.7.2 Create PR with description: "Implements consent and policy CRUD APIs with full test coverage"
    - [ ] 2.7.3 Self-review: Run all tests (`pytest`), check test coverage (`pytest --cov`), verify >80%
    - [ ] 2.7.4 Merge PR to `main`

---

- [ ] **3.0 Verification & CCPA API Endpoints** (Week 1-2, Days 6-7)
  - **Owner:** Developer A
  - **Dependencies:** 2.0 complete
  - **Branch:** `feat/verification-ccpa-api`
  - **Deliverable:** Dataset verification and CCPA compliance endpoints with tests
  
  - [ ] 3.1 Implement verification service (TDD)
    - [ ] 3.1.1 Write tests in `backend/tests/test_verification.py` for:
      - Dataset verification with 100% coverage (all users have consent)
      - Dataset verification with partial coverage (some users missing consent)
      - Dataset verification with revoked consents
      - Filtering by purposes and data_types
      - Large dataset handling (10,000+ user IDs)
      - Test compliance score calculation (A+ for >95%, A for >90%, B for >80%, etc.)
    - [ ] 3.1.2 Run tests: `pytest backend/tests/test_verification.py -v` - confirm they fail
    - [ ] 3.1.3 Commit tests: "test: add dataset verification tests"
    - [ ] 3.1.4 Create `backend/app/services/verification_service.py` with:
      - `verify_dataset(user_ids: list[str], required_purposes: list[str], required_data_types: list[str], company_id: UUID) -> dict`
      - Query database for consents matching user_ids, purposes, data_types
      - Calculate coverage percentage
      - Generate breakdown by purpose and data_type
      - Find revocations
      - Calculate compliance score
    - [ ] 3.1.5 Run tests repeatedly until all pass
    - [ ] 3.1.6 Optimize for large datasets (use batch queries, consider pagination)
    - [ ] 3.1.7 Commit: "feat: implement dataset verification service"
  
  - [ ] 3.2 Implement verification endpoints (TDD)
    - [ ] 3.2.1 Write tests in `backend/tests/test_verification.py` for:
      - POST /api/v1/verify/dataset - expect 200, verify response structure with coverage_percentage
      - GET /api/v1/verify/{consent_id} (public endpoint, no auth) - expect 200, verify blockchain proof included
      - Test rate limiting (100 requests/min for publishable keys)
      - Test unauthorized access (secret key required for dataset verification)
    - [ ] 3.2.2 Run tests - confirm they fail
    - [ ] 3.2.3 Commit tests: "test: add verification endpoint tests"
    - [ ] 3.2.4 Create `backend/app/api/v1/endpoints/verification.py` with:
      - POST /api/v1/verify/dataset - call verification_service.verify_dataset()
      - GET /api/v1/verify/{consent_id} - retrieve single consent, include blockchain proof
    - [ ] 3.2.5 Add rate limiting middleware for verification endpoints
    - [ ] 3.2.6 Run tests until all pass
    - [ ] 3.2.7 Commit: "feat: implement verification API endpoints"
  
  - [ ] 3.3 Implement CCPA compliance endpoints (TDD)
    - [ ] 3.3.1 Write tests in `backend/tests/test_ccpa.py` for:
      - POST /api/v1/ccpa/delete-request - expect 200, verify all user consents revoked
      - GET /api/v1/ccpa/user-data/{user_id} - expect 200, verify all consent events returned
      - Test "Do Not Sell" flag stored in consent metadata
      - Test JSON export format
    - [ ] 3.3.2 Run tests - confirm they fail
    - [ ] 3.3.3 Commit tests: "test: add CCPA compliance endpoint tests"
    - [ ] 3.3.4 Create `backend/app/api/v1/endpoints/ccpa.py` with:
      - POST /api/v1/ccpa/delete-request - revoke all consents for user_id
      - GET /api/v1/ccpa/user-data/{user_id} - return all consent events as JSON
    - [ ] 3.3.5 Update consent schema to support "do_not_sell" flag in metadata
    - [ ] 3.3.6 Run tests until all pass
    - [ ] 3.3.7 Commit: "feat: implement CCPA compliance endpoints"
  
  - [ ] 3.4 Add API documentation
    - [ ] 3.4.1 Add OpenAPI descriptions to all endpoints (summary, description, response examples)
    - [ ] 3.4.2 Add request/response examples to Pydantic schemas
    - [ ] 3.4.3 Test Swagger UI documentation at http://localhost:8000/docs
    - [ ] 3.4.4 Commit: "docs: add comprehensive API documentation"
  
  - [ ] 3.5 Create Pull Request
    - [ ] 3.5.1 Push branch: `git push origin feat/verification-ccpa-api`
    - [ ] 3.5.2 Create PR with description of verification and CCPA features
    - [ ] 3.5.3 Self-review: verify all tests pass, check API documentation
    - [ ] 3.5.4 Merge PR to `main`

---

- [ ] **4.0 Mock Blockchain Integration** (Week 2, Days 1-2)
  - **Owner:** Developer A
  - **Dependencies:** 2.0 complete
  - **Branch:** `feat/mock-blockchain`
  - **Deliverable:** Mock blockchain service with batch anchoring simulation
  
  - [ ] 4.1 Implement mock blockchain service (TDD)
    - [ ] 4.1.1 Write tests in `backend/tests/test_blockchain_service.py` for:
      - Mock anchor_hash() returns fake transaction ID (format: "mock-tx-{uuid}")
      - Batch anchoring queues consents and processes every 15 minutes (simulate with immediate processing in tests)
      - Merkle tree generation for batch of hashes
      - Merkle proof generation for individual consent
      - Verify mock blockchain never makes external API calls
    - [ ] 4.1.2 Run tests - confirm they fail
    - [ ] 4.1.3 Commit tests: "test: add mock blockchain service tests"
    - [ ] 4.1.4 Create `backend/app/services/blockchain_service.py` with:
      - `MockBlockchainClient` class with `anchor_hash(hash: str) -> str` method
      - Returns fake transaction ID: f"mock-tx-{uuid.uuid4()}"
      - `anchor_batch(hashes: list[str]) -> dict` method for batch anchoring
    - [ ] 4.1.5 Run tests until all pass
    - [ ] 4.1.6 Commit: "feat: implement mock blockchain client"
  
  - [ ] 4.2 Implement Merkle tree service (TDD)
    - [ ] 4.2.1 Write tests in `backend/tests/test_merkle_tree.py` for:
      - Building Merkle tree from list of hashes
      - Getting Merkle root
      - Generating Merkle proof for specific leaf
      - Verifying Merkle proof is valid
    - [ ] 4.2.2 Run tests - confirm they fail
    - [ ] 4.2.3 Commit tests: "test: add Merkle tree tests"
    - [ ] 4.2.4 Create `backend/app/services/merkle_tree.py` with:
      - `MerkleTree` class
      - `build_tree(leaves: list[str]) -> None` method
      - `get_root() -> str` method
      - `get_proof(leaf: str) -> list[str]` method
      - `verify_proof(leaf: str, proof: list[str], root: str) -> bool` static method
    - [ ] 4.2.5 Run tests until all pass
    - [ ] 4.2.6 Commit: "feat: implement Merkle tree for batch anchoring"
  
  - [ ] 4.3 Implement batch anchoring cron job
    - [ ] 4.3.1 Create `backend/app/services/anchoring_job.py` with async function:
      - `anchor_pending_consents()` - queries consents with status="pending_anchor"
      - Build Merkle tree of consent proof_hashes
      - Call blockchain_service.anchor_batch() with Merkle root
      - Update all consents with blockchain_tx_id, merkle_proof, status="anchored", anchored_at timestamp
    - [ ] 4.3.2 Add APScheduler to run job every 15 minutes (use BackgroundScheduler)
    - [ ] 4.3.3 Add scheduler initialization to `backend/main.py` startup event
    - [ ] 4.3.4 Test manually: create consent, wait 15 minutes (or trigger manually), verify status changes to "anchored"
    - [ ] 4.3.5 Commit: "feat: add batch anchoring cron job"
  
  - [ ] 4.4 Update consent endpoints to use blockchain service
    - [ ] 4.4.1 Update POST /api/v1/consent to mark status as "pending_anchor" (not "anchored")
    - [ ] 4.4.2 Update GET /api/v1/consent/{id} to include blockchain_tx_id if anchored
    - [ ] 4.4.3 Update verification endpoints to show anchoring status
    - [ ] 4.4.4 Test full flow: create consent → verify pending → wait for batch → verify anchored
    - [ ] 4.4.5 Commit: "feat: integrate mock blockchain with consent API"
  
  - [ ] 4.5 Create Pull Request
    - [ ] 4.5.1 Push branch: `git push origin feat/mock-blockchain`
    - [ ] 4.5.2 Create PR with description of mock blockchain and batch anchoring
    - [ ] 4.5.3 Self-review: verify cron job works, all tests pass
    - [ ] 4.5.4 Merge PR to `main`

---

**🔄 SYNC POINT 1 - End of Week 2**
- **Developer A:** Demo backend APIs via Postman/Swagger, show mock blockchain anchoring
- **Developer B:** Demo SDK integration in simple HTML page calling real backend
- **Both:** Code review session, verify API contracts match, discuss any needed changes
- **Action Items:** Document any API changes needed, update PRD if scope changed

---

### Week 2: SDK Implementation (Developer B)

- [ ] **5.0 SDK Core Implementation** (Week 2, Days 1-3)
  - **Owner:** Developer B
  - **Dependencies:** 2.0 complete (requires working backend APIs)
  - **Branch:** `feat/sdk-core`
  - **Deliverable:** Working TypeScript SDK with core methods (init, recordConsent, revokeConsent)
  
  - [ ] 5.1 Initialize SDK project
    - [ ] 5.1.1 Create `sdk/` directory with `package.json`
    - [ ] 5.1.2 Install dependencies: `typescript`, `rollup`, `@rollup/plugin-typescript`, `@rollup/plugin-node-resolve`, `jest`, `@types/jest`, `idb`
    - [ ] 5.1.3 Create `sdk/tsconfig.json` with ES5 target for browser compatibility
    - [ ] 5.1.4 Create `sdk/rollup.config.js` for bundling to UMD format (for CDN)
    - [ ] 5.1.5 Add build scripts to `package.json`: `build`, `test`, `dev`
    - [ ] 5.1.6 Commit: "chore: initialize SDK project structure"
  
  - [ ] 5.2 Create TypeScript types and interfaces
    - [ ] 5.2.1 Create `sdk/src/types.ts` with interfaces:
      - `TracebaseConfig` (apiKey, environment)
      - `ConsentData` (userId, purposes, dataTypes, retentionPeriod, metadata)
      - `ConsentResponse` (consentId, proofUrl, timestamp, status)
      - `TracebaseError` (code, message, field)
    - [ ] 5.2.2 Commit: "feat: add TypeScript type definitions for SDK"
  
  - [ ] 5.3 Implement SDK client core (TDD)
    - [ ] 5.3.1 Write tests in `sdk/tests/client.test.ts` for:
      - `Tracebase.init()` stores config correctly
      - `recordConsent()` makes POST request to /api/v1/consent with correct payload
      - `recordConsent()` returns ConsentResponse with consentId and proofUrl
      - `revokeConsent()` makes DELETE request to /api/v1/consent/{id}
      - Error handling for network failures (rejected promise)
      - Error handling for API errors (400, 401, 500)
      - API key is sent in Authorization header
    - [ ] 5.3.2 Run tests: `npm test` - confirm they fail
    - [ ] 5.3.3 Commit tests: "test: add SDK client tests"
    - [ ] 5.3.4 Create `sdk/src/client.ts` with:
      - `TracebaseClient` class
      - `init(config: TracebaseConfig): void` - stores config in instance
      - `recordConsent(data: ConsentData): Promise<ConsentResponse>` - makes API call
      - `revokeConsent(consentId: string): Promise<void>` - makes API call
      - Use `fetch()` for HTTP requests
      - Add proper error handling with try-catch
    - [ ] 5.3.5 Create `sdk/src/index.ts` to export singleton instance
    - [ ] 5.3.6 Run tests repeatedly until all pass
    - [ ] 5.3.7 Verify implementation with independent check: test with real backend API
    - [ ] 5.3.8 Commit: "feat: implement SDK core client methods"
  
  - [ ] 5.4 Implement offline queue (TDD)
    - [ ] 5.4.1 Write tests in `sdk/tests/queue.test.ts` for:
      - Queue stores failed requests in IndexedDB
      - Queue retrieves stored requests on init
      - Queue retries requests with exponential backoff (1s, 2s, 4s, 8s, 16s)
      - Queue removes successful requests
      - Queue limits to 100 items (drops oldest if full)
      - Queue only retries when online (listens to navigator.onLine)
    - [ ] 5.4.2 Run tests - confirm they fail
    - [ ] 5.4.3 Commit tests: "test: add offline queue tests"
    - [ ] 5.4.4 Create `sdk/src/queue.ts` with:
      - `QueueManager` class using `idb` library
      - `enqueue(request: QueuedRequest): Promise<void>` - stores in IndexedDB
      - `dequeue(): Promise<QueuedRequest | null>` - retrieves oldest
      - `processQueue(): Promise<void>` - retries all pending with backoff
      - Listen to `window.addEventListener('online', processQueue)`
    - [ ] 5.4.5 Integrate queue into `client.ts`: if API call fails, enqueue it
    - [ ] 5.4.6 Run tests until all pass
    - [ ] 5.4.7 Test manually: simulate offline, create consent, verify queued, go online, verify sent
    - [ ] 5.4.8 Commit: "feat: implement offline queue with IndexedDB"
  
  - [ ] 5.5 Add utility functions
    - [ ] 5.5.1 Create `sdk/src/utils.ts` with:
      - `validateUserId(userId: string): boolean` - check not empty
      - `validatePurposes(purposes: string[]): boolean` - check array not empty
      - `validateDataTypes(dataTypes: string[]): boolean` - check array not empty
      - `generateConsentHash(data: ConsentData): string` - SHA-256 hash for client-side verification
    - [ ] 5.5.2 Add validation to `recordConsent()` before making API call
    - [ ] 5.5.3 Commit: "feat: add input validation utilities"
  
  - [ ] 5.6 Build and test SDK bundle
    - [ ] 5.6.1 Build SDK: `npm run build` - generates `dist/tracebase.min.js`
    - [ ] 5.6.2 Verify bundle size: `ls -lh dist/` - confirm <50KB gzipped
    - [ ] 5.6.3 Create test HTML file: `sdk/test.html` with SDK script tag
    - [ ] 5.6.4 Test in browser: open `test.html`, call `Tracebase.init()` and `recordConsent()`, verify works
    - [ ] 5.6.5 Commit: "build: add SDK bundle and test HTML"
  
  - [ ] 5.7 Create Pull Request
    - [ ] 5.7.1 Push branch: `git push origin feat/sdk-core`
    - [ ] 5.7.2 Create PR with SDK demo instructions
    - [ ] 5.7.3 Self-review: all tests pass, bundle size check, manual browser test
    - [ ] 5.7.4 Merge PR to `main`

---

- [ ] **6.0 SDK Consent Modal UI** (Week 2, Days 4-5)
  - **Owner:** Developer B
  - **Dependencies:** 5.0 complete
  - **Branch:** `feat/sdk-consent-modal`
  - **Deliverable:** Pre-built CCPA-compliant consent modal UI
  
  - [ ] 6.1 Design modal structure and styling
    - [ ] 6.1.1 Create `sdk/src/modal.css` with styles for:
      - Modal overlay (semi-transparent black background)
      - Modal container (centered, white background, rounded corners)
      - Header section (company name, logo)
      - Body section (description, checkboxes for purposes)
      - Footer section (Accept and Decline buttons with equal visual weight)
      - Responsive design (mobile-friendly, min-width 320px)
      - Dark mode support (use CSS variables)
    - [ ] 6.1.2 Ensure accessibility: ARIA labels, keyboard navigation (Tab, Enter, Escape)
    - [ ] 6.1.3 Commit: "style: add consent modal CSS with CCPA compliance"
  
  - [ ] 6.2 Implement modal component (TDD)
    - [ ] 6.2.1 Write tests in `sdk/tests/modal.test.ts` for:
      - `showModal()` renders modal in DOM
      - Modal displays company name and logo from config
      - Modal shows all purposes as checkboxes (users can select individually)
      - "Do Not Sell My Personal Information" toggle is visible and functional
      - Accept button calls `recordConsent()` with selected purposes
      - Decline button closes modal without recording consent
      - Escape key closes modal
      - Modal removes itself from DOM on close
    - [ ] 6.2.2 Run tests - confirm they fail
    - [ ] 6.2.3 Commit tests: "test: add consent modal UI tests"
    - [ ] 6.2.4 Create `sdk/src/modal.ts` with:
      - `ConsentModal` class
      - `show(config: ModalConfig): Promise<ConsentResponse | null>` - displays modal, returns promise
      - `render(): HTMLElement` - creates modal DOM structure
      - `bindEvents(): void` - attach event listeners to buttons and checkboxes
      - `handleAccept(): void` - collect selected purposes, call `recordConsent()`, resolve promise
      - `handleDecline(): void` - close modal, resolve with null
      - `close(): void` - remove modal from DOM
    - [ ] 6.2.5 Integrate modal into main SDK: `Tracebase.showModal()`
    - [ ] 6.2.6 Run tests until all pass
    - [ ] 6.2.7 Commit: "feat: implement consent modal UI component"
  
  - [ ] 6.3 Add CCPA compliance features
    - [ ] 6.3.1 Add "Do Not Sell" toggle to modal UI (prominent placement per FTC guidelines)
    - [ ] 6.3.2 Update modal to store `do_not_sell: true` in consent metadata when toggle enabled
    - [ ] 6.3.3 Add clear privacy policy link in modal footer
    - [ ] 6.3.4 Ensure all text uses plain language (no legal jargon in primary text)
    - [ ] 6.3.5 Test: verify "Do Not Sell" flag appears in consent metadata in backend
    - [ ] 6.3.6 Commit: "feat: add CCPA compliance features to modal"
  
  - [ ] 6.4 Add modal customization options
    - [ ] 6.4.1 Support light/dark theme option in config
    - [ ] 6.4.2 Support custom company logo URL
    - [ ] 6.4.3 Support custom primary color (for buttons)
    - [ ] 6.4.4 Update modal to apply theme dynamically
    - [ ] 6.4.5 Test with different configurations
    - [ ] 6.4.6 Commit: "feat: add modal customization options"
  
  - [ ] 6.5 Manual testing and refinement
    - [ ] 6.5.1 Test modal in multiple browsers (Chrome, Firefox, Safari)
    - [ ] 6.5.2 Test on mobile devices (responsive design verification)
    - [ ] 6.5.3 Test keyboard navigation (Tab through all elements, Enter to accept, Escape to close)
    - [ ] 6.5.4 Test with screen reader (accessibility check)
    - [ ] 6.5.5 Fix any UI/UX issues found
    - [ ] 6.5.6 Commit: "fix: modal UI refinements from testing"
  
  - [ ] 6.6 Create demo page
    - [ ] 6.6.1 Create `sdk/demo.html` with full modal demo
    - [ ] 6.6.2 Include examples of different configurations (light/dark theme, custom colors)
    - [ ] 6.6.3 Add console logging to show consent data captured
    - [ ] 6.6.4 Commit: "docs: add interactive modal demo page"
  
  - [ ] 6.7 Create Pull Request
    - [ ] 6.7.1 Push branch: `git push origin feat/sdk-consent-modal`
    - [ ] 6.7.2 Create PR with screenshots of modal in light/dark themes
    - [ ] 6.7.3 Self-review: verify CCPA compliance, test in multiple browsers
    - [ ] 6.7.4 Request review from Developer A for API integration check
    - [ ] 6.7.5 Merge PR to `main`

---

### Week 3: Dashboard & Verification (Developer B)

- [ ] **7.0 Dashboard Implementation** (Week 3, Days 1-5)
  - **Owner:** Developer B
  - **Dependencies:** 2.0, 3.0 complete (requires all backend APIs)
  - **Branch:** `feat/dashboard`
  - **Deliverable:** Complete React dashboard with all pages (login, API keys, policies, consents, analytics)
  
  - [ ] 7.1 Initialize React project
    - [ ] 7.1.1 Create `frontend/` directory, initialize with Vite: `npm create vite@latest frontend -- --template react-ts`
    - [ ] 7.1.2 Install dependencies: `react-router-dom`, `@tanstack/react-query`, `zustand`, `axios`, `recharts`, `@supabase/supabase-js`, `tailwindcss`
    - [ ] 7.1.3 Configure Tailwind CSS: `npx tailwindcss init -p`
    - [ ] 7.1.4 Create `frontend/Dockerfile` for production build
    - [ ] 7.1.5 Update `docker-compose.yml` to include frontend service
    - [ ] 7.1.6 Commit: "chore: initialize React frontend with Vite and Tailwind"
  
  - [ ] 7.2 Setup routing and authentication
    - [ ] 7.2.1 Create `frontend/src/App.tsx` with React Router setup
    - [ ] 7.2.2 Create routes: `/login`, `/dashboard`, `/api-keys`, `/policies`, `/consents`, `/analytics`
    - [ ] 7.2.3 Create `frontend/src/store/authStore.ts` (Zustand) for auth state
    - [ ] 7.2.4 Integrate Supabase Auth: `frontend/src/api/supabase.ts`
    - [ ] 7.2.5 Create protected route wrapper that redirects to login if not authenticated
    - [ ] 7.2.6 Commit: "feat: setup routing and Supabase authentication"
  
  - [ ] 7.3 Create API client
    - [ ] 7.3.1 Create `frontend/src/api/client.ts` with axios instance
    - [ ] 7.3.2 Configure base URL (from env var) and default headers
    - [ ] 7.3.3 Add request interceptor to include auth token
    - [ ] 7.3.4 Add response interceptor for error handling
    - [ ] 7.3.5 Create API functions: `getConsents()`, `getPolicies()`, `createPolicy()`, etc.
    - [ ] 7.3.6 Commit: "feat: create API client with axios"
  
  - [ ] 7.4 Create reusable components
    - [ ] 7.4.1 Create `frontend/src/components/common/Header.tsx` - dashboard header with user menu
    - [ ] 7.4.2 Create `frontend/src/components/common/Sidebar.tsx` - navigation sidebar
    - [ ] 7.4.3 Create `frontend/src/components/common/Table.tsx` - reusable data table with sorting and pagination
    - [ ] 7.4.4 Create `frontend/src/components/common/Modal.tsx` - reusable modal dialog
    - [ ] 7.4.5 Create `frontend/src/components/common/Button.tsx` - styled button component
    - [ ] 7.4.6 Commit: "feat: create reusable UI components"
  
  - [ ] 7.5 Implement Login page (TDD)
    - [ ] 7.5.1 Write tests in `frontend/tests/pages/Login.test.tsx` for:
      - Login form renders email and password inputs
      - Submit button calls Supabase auth.signIn()
      - Successful login redirects to /dashboard
      - Error message displayed on failed login
      - "Forgot password" link works
    - [ ] 7.5.2 Run tests: `npm test` - confirm they fail
    - [ ] 7.5.3 Commit tests: "test: add login page tests"
    - [ ] 7.5.4 Create `frontend/src/pages/Login.tsx` with:
      - Email and password form
      - Submit handler calling Supabase auth
      - Error state display
      - Redirect on successful login
    - [ ] 7.5.5 Run tests until all pass
    - [ ] 7.5.6 Test manually in browser
    - [ ] 7.5.7 Commit: "feat: implement login page"
  
  - [ ] 7.6 Implement Dashboard layout
    - [ ] 7.6.1 Create `frontend/src/pages/Dashboard.tsx` with layout: Header + Sidebar + Content area
    - [ ] 7.6.2 Add navigation links to sidebar (API Keys, Policies, Consents, Analytics)
    - [ ] 7.6.3 Add logout functionality to header user menu
    - [ ] 7.6.4 Test navigation between pages
    - [ ] 7.6.5 Commit: "feat: implement dashboard layout with navigation"
  
  - [ ] 7.7 Implement API Keys page (TDD)
    - [ ] 7.7.1 Write tests in `frontend/tests/pages/ApiKeys.test.tsx` for:
      - Page displays publishable and secret keys (secret key masked)
      - "Reveal" button shows full secret key
      - "Copy" button copies key to clipboard
      - Test vs Live keys shown in separate sections
    - [ ] 7.7.2 Run tests - confirm they fail
    - [ ] 7.7.3 Commit tests: "test: add API keys page tests"
    - [ ] 7.7.4 Create `frontend/src/pages/ApiKeys.tsx` with:
      - Display API keys from backend
      - Masked secret key with reveal button
      - Copy to clipboard functionality
      - Separate sections for test and live keys
    - [ ] 7.7.5 Create React Query hook: `frontend/src/hooks/useApiKeys.ts`
    - [ ] 7.7.6 Run tests until all pass
    - [ ] 7.7.7 Commit: "feat: implement API keys management page"
  
  - [ ] 7.8 Implement Policies page (TDD)
    - [ ] 7.8.1 Write tests in `frontend/tests/pages/Policies.test.tsx` for:
      - Policies list displays all policies in table
      - Table shows: Title, Version, Purposes, Data Types, Status, Created Date
      - "Create New Policy" button navigates to create form
      - Click policy row navigates to edit form
      - Search and filter work correctly
    - [ ] 7.8.2 Run tests - confirm they fail
    - [ ] 7.8.3 Commit tests: "test: add policies page tests"
    - [ ] 7.8.4 Create `frontend/src/pages/Policies.tsx` with:
      - Table component showing all policies
      - Create button linking to policy form
      - Click row handler to edit policy
    - [ ] 7.8.5 Create React Query hook: `frontend/src/hooks/usePolicies.ts`
    - [ ] 7.8.6 Run tests until all pass
    - [ ] 7.8.7 Commit: "feat: implement policies list page"
  
  - [ ] 7.9 Implement Policy Create/Edit form (TDD)
    - [ ] 7.9.1 Write tests in `frontend/tests/pages/PolicyCreate.test.tsx` for:
      - Form renders all fields (title, description, purposes, data types, retention period)
      - Purposes shown as checkboxes (ml_training, analytics, product_improvement, marketing, data_sharing)
      - Data types shown as checkboxes (chat_messages, voice_recordings, user_profile, usage_data, location_data)
      - Submit button calls createPolicy() API
      - Success redirects to policies list
      - Validation errors displayed
    - [ ] 7.9.2 Run tests - confirm they fail
    - [ ] 7.9.3 Commit tests: "test: add policy form tests"
    - [ ] 7.9.4 Create `frontend/src/pages/PolicyCreate.tsx` with:
      - Form with all required fields
      - Multi-select checkboxes for purposes and data types
      - Submit handler with validation
      - Success/error state management
    - [ ] 7.9.5 Run tests until all pass
    - [ ] 7.9.6 Test manually: create policy, verify in backend
    - [ ] 7.9.7 Commit: "feat: implement policy create/edit form"
  
  - [ ] 7.10 Implement Consents page (TDD)
    - [ ] 7.10.1 Write tests in `frontend/tests/pages/Consents.test.tsx` for:
      - Consents table displays all consent events
      - Table shows: User ID (hashed), Policy, Purposes, Data Types, Timestamp, Status
      - Search by user_id works
      - Filter by status works (pending_anchor, anchored, revoked)
      - Click row navigates to consent details
      - Pagination works correctly
    - [ ] 7.10.2 Run tests - confirm they fail
    - [ ] 7.10.3 Commit tests: "test: add consents page tests"
    - [ ] 7.10.4 Create `frontend/src/pages/Consents.tsx` with:
      - Table showing all consents with pagination
      - Search bar for user_id
      - Filter dropdown for status
      - Click row handler to view details
    - [ ] 7.10.5 Create React Query hook: `frontend/src/hooks/useConsents.ts`
    - [ ] 7.10.6 Run tests until all pass
    - [ ] 7.10.7 Commit: "feat: implement consents list page"
  
  - [ ] 7.11 Implement Consent Details page (TDD)
    - [ ] 7.11.1 Write tests in `frontend/tests/pages/ConsentDetails.test.tsx` for:
      - Page displays full consent JSON
      - Blockchain proof section shows TX ID and block number
      - Link to Midnight explorer works (opens in new tab)
      - "Revoke Consent" button appears if not already revoked
      - Revoke button calls revokeConsent() API
      - Revoked status displayed if consent revoked
    - [ ] 7.11.2 Run tests - confirm they fail
    - [ ] 7.11.3 Commit tests: "test: add consent details page tests"
    - [ ] 7.11.4 Create `frontend/src/pages/ConsentDetails.tsx` with:
      - Display full consent data (formatted JSON)
      - Blockchain proof section (collapsible)
      - Revoke button with confirmation modal
      - Revocation status display
    - [ ] 7.11.5 Run tests until all pass
    - [ ] 7.11.6 Commit: "feat: implement consent details page"
  
  - [ ] 7.12 Implement Analytics page
    - [ ] 7.12.1 Create `frontend/src/pages/Analytics.tsx` with:
      - Total consents card (all-time and last 30 days)
      - Active consents card (not revoked)
      - Revocation rate card (percentage)
      - Pie chart: consents by purpose (using Recharts)
      - Bar chart: consents by data type (using Recharts)
      - Anchoring status card (pending vs anchored)
    - [ ] 7.12.2 Create API endpoint in backend for analytics: GET /api/v1/analytics
    - [ ] 7.12.3 Create React Query hook: `frontend/src/hooks/useAnalytics.ts`
    - [ ] 7.12.4 Test with sample data
    - [ ] 7.12.5 Commit: "feat: implement analytics dashboard"
  
  - [ ] 7.13 Create Pull Request
    - [ ] 7.13.1 Push branch: `git push origin feat/dashboard`
    - [ ] 7.13.2 Create PR with screenshots of all dashboard pages
    - [ ] 7.13.3 Self-review: verify all pages work, responsive design tested
    - [ ] 7.13.4 Request review from Developer A
    - [ ] 7.13.5 Merge PR to `main`

---

- [ ] **9.0 Public Proof Pages** (Week 3, Days 6-7)
  - **Owner:** Developer B
  - **Dependencies:** 2.0, 4.0 complete
  - **Branch:** `feat/proof-pages`
  - **Deliverable:** Public proof verification pages at /proof/{consent_id}
  
  - [ ] 9.1 Implement proof page component (TDD)
    - [ ] 9.1.1 Write tests in `frontend/tests/pages/ProofPage.test.tsx` for:
      - Page renders "Verified" badge for valid consent
      - Page shows user ID (hashed), timestamp, purposes, data types
      - Blockchain section shows TX ID with link to explorer
      - Page renders "Invalid" badge for non-existent consent
      - Page shows "Revoked" badge if consent was revoked
      - QR code displayed for proof URL
      - "Download Certificate" button works (triggers PDF download)
    - [ ] 9.1.2 Run tests - confirm they fail
    - [ ] 9.1.3 Commit tests: "test: add proof page tests"
    - [ ] 9.1.4 Create `frontend/src/pages/ProofPage.tsx` with:
      - Public route (no authentication required)
      - Fetch consent data from GET /api/v1/verify/{consent_id}
      - Display verification badge (✅ or ❌)
      - Show all consent details
      - Blockchain proof section (TX ID, block number, Merkle proof)
      - QR code using `qrcode.react` library
    - [ ] 9.1.5 Run tests until all pass
    - [ ] 9.1.6 Commit: "feat: implement public proof verification page"
  
  - [ ] 9.2 Add certificate-style design
    - [ ] 9.2.1 Create CSS for certificate-like appearance (border, seal, professional layout)
    - [ ] 9.2.2 Add "Verified by Tracebase" branding
    - [ ] 9.2.3 Make page print-friendly (CSS media query for print)
    - [ ] 9.2.4 Commit: "style: add certificate design to proof page"
  
  - [ ] 9.3 Implement PDF download
    - [ ] 9.3.1 Install `jspdf` and `html2canvas` libraries
    - [ ] 9.3.2 Add "Download Certificate" button that generates PDF from page HTML
    - [ ] 9.3.3 Test PDF generation with sample consent
    - [ ] 9.3.4 Commit: "feat: add PDF certificate download"
  
  - [ ] 9.4 Add social sharing meta tags
    - [ ] 9.4.1 Add Open Graph tags to proof page for social media previews
    - [ ] 9.4.2 Add Twitter Card tags
    - [ ] 9.4.3 Test social sharing (use Facebook/Twitter debugger tools)
    - [ ] 9.4.4 Commit: "feat: add social sharing meta tags to proof pages"
  
  - [ ] 9.5 Test proof pages thoroughly
    - [ ] 9.5.1 Test with valid consent (anchored)
    - [ ] 9.5.2 Test with pending consent (not yet anchored)
    - [ ] 9.5.3 Test with revoked consent
    - [ ] 9.5.4 Test with invalid consent ID (404)
    - [ ] 9.5.5 Test QR code generation
    - [ ] 9.5.6 Test PDF download in multiple browsers
    - [ ] 9.5.7 Commit: "test: verify proof pages work for all consent states"
  
  - [ ] 9.6 Create Pull Request
    - [ ] 9.6.1 Push branch: `git push origin feat/proof-pages`
    - [ ] 9.6.2 Create PR with screenshot of proof page
    - [ ] 9.6.3 Self-review: test all proof states, verify PDF works
    - [ ] 9.6.4 Merge PR to `main`

---

**🔄 SYNC POINT 2 - End of Week 3**
- **Developer A:** Review frontend API usage, check for performance issues
- **Developer B:** Review backend security practices, verify CCPA compliance
- **Both:** Integration testing session (test full user flows), fix critical bugs
- **Action Items:** Create list of bugs/improvements needed before Midnight integration

---

### Week 4: Midnight Blockchain Integration (Developer A)

- [ ] **8.0 Real Midnight Blockchain Integration** (Week 4, Days 1-5)
  - **Owner:** Developer A
  - **Dependencies:** 4.0 complete (replaces mock blockchain)
  - **Branch:** `feat/midnight-blockchain`
  - **Deliverable:** Production-ready Midnight blockchain anchoring with real smart contract
  
  - [ ] 8.1 Setup Midnight development environment
    - [ ] 8.1.1 Install Midnight CLI tools and Compact compiler
    - [ ] 8.1.2 Setup full Midnight infrastructure (CRITICAL for proper blockchain integration):
      - Run a full non-block-producing node
      - Run a local proof server
      - Run the publish-subscriber indexer
      - Run the client software
      - Verify all components are communicating correctly
    - [ ] 8.1.3 Create Midnight testnet wallet and fund with test tokens
    - [ ] 8.1.4 Export wallet private key to `.env` file (MIDNIGHT_PRIVATE_KEY)
    - [ ] 8.1.5 Configure Midnight RPC URL in `.env` (MIDNIGHT_RPC_URL)
    - [ ] 8.1.6 Install Midnight Python SDK: `pip install midnight-sdk` (add to requirements.txt)
    - [ ] 8.1.7 Test connection: write simple script to query Midnight testnet
    - [ ] 8.1.8 Verify Midnight infrastructure health: all nodes synced and responding
    - [ ] 8.1.9 Commit: "chore: setup Midnight development environment with full node infrastructure"
  
  - [ ] 8.2 Write Midnight smart contract (TDD)
    - [ ] 8.2.1 Study Midnight docs on writing Compact contracts (refer to attached PDF)
    - [ ] 8.2.2 Write tests in `contracts/test_contract.py` for:
      - Contract deployment succeeds
      - `anchorHash()` function accepts hash and returns transaction ID
      - `anchorBatch()` function accepts Merkle root and returns transaction ID
      - Contract emits events for anchored hashes
      - Contract rejects invalid inputs (empty hash, wrong format)
    - [ ] 8.2.3 Run tests - confirm they fail (contract doesn't exist yet)
    - [ ] 8.2.4 Commit tests: "test: add Midnight smart contract tests"
    - [ ] 8.2.5 Create `contracts/consent_anchor.compact` with:
      - Contract state: mapping of hashes to anchor metadata (timestamp, block number)
      - `anchorHash(hash: string)` function: stores hash with metadata, emits event
      - `anchorBatch(merkleRoot: string, leafCount: number)` function: stores root with metadata
      - `verifyProof(leaf: string, proof: string[], root: string)` function: verifies Merkle proof
    - [ ] 8.2.6 Compile contract: use Midnight Compact compiler
    - [ ] 8.2.7 Run tests until all pass (deploy to local Midnight testnet)
    - [ ] 8.2.8 Commit: "feat: implement Midnight smart contract for consent anchoring"
  
  - [ ] 8.3 Deploy contract to Midnight testnet
    - [ ] 8.3.1 Create `contracts/deploy.py` deployment script
    - [ ] 8.3.2 Deploy contract to Midnight testnet: `python contracts/deploy.py`
    - [ ] 8.3.3 Save contract address to `.env` (MIDNIGHT_CONTRACT_ADDRESS)
    - [ ] 8.3.4 Verify contract on Midnight explorer (if available)
    - [ ] 8.3.5 Test contract manually: call `anchorHash()` with sample hash, verify transaction succeeds
    - [ ] 8.3.6 Commit: "feat: deploy consent anchoring contract to Midnight testnet"
  
  - [ ] 8.4 Implement Midnight blockchain client (TDD)
    - [ ] 8.4.1 Write tests in `backend/tests/test_blockchain_service.py` for:
      - `MidnightClient.anchor_hash()` calls smart contract and returns real TX ID
      - `MidnightClient.anchor_batch()` anchors Merkle root and returns TX ID
      - Client handles Midnight errors gracefully (network issues, insufficient funds)
      - Client verifies transaction success before returning
      - Client includes retry logic (3 attempts with backoff)
    - [ ] 8.4.2 Run tests - confirm they fail
    - [ ] 8.4.3 Commit tests: "test: add Midnight client integration tests"
    - [ ] 8.4.4 Update `backend/app/services/blockchain_service.py` with:
      - `MidnightClient` class (replace MockBlockchainClient)
      - Initialize with private key and contract address
      - `anchor_hash(hash: str) -> str`: call contract's anchorHash() function
      - `anchor_batch(merkle_root: str) -> str`: call contract's anchorBatch() function
      - Use Midnight Python SDK for all interactions
      - Add error handling and retries
    - [ ] 8.4.5 Run tests until all pass
    - [ ] 8.4.6 Commit: "feat: implement Midnight blockchain client"
  
  - [ ] 8.5 Update batch anchoring to use Midnight
    - [ ] 8.5.1 Update `backend/app/services/anchoring_job.py` to use MidnightClient instead of MockBlockchainClient
    - [ ] 8.5.2 Update job to store real transaction IDs and block numbers
    - [ ] 8.5.3 Test anchoring job manually: create consent, trigger job, verify real blockchain TX
    - [ ] 8.5.4 Verify transaction on Midnight explorer
    - [ ] 8.5.5 Commit: "feat: integrate real Midnight anchoring in batch job"
  
  - [ ] 8.6 Create migration script for existing mock data
    - [ ] 8.6.1 Create `backend/scripts/migrate_to_midnight.py` with:
      - Query all consents with mock blockchain_tx_id (starts with "mock-tx-")
      - For each consent, re-anchor proof_hash to real Midnight blockchain
      - Update consent record with real blockchain_tx_id and block_number
      - Mark as migrated to avoid re-processing
    - [ ] 8.6.2 Test migration script on dev database
    - [ ] 8.6.3 Run migration: `python backend/scripts/migrate_to_midnight.py`
    - [ ] 8.6.4 Verify all consents now have real blockchain TX IDs
    - [ ] 8.6.5 Commit: "feat: add migration script for mock to real blockchain"
  
  - [ ] 8.7 Update verification endpoints
    - [ ] 8.7.1 Update GET /api/v1/verify/{consent_id} to return real blockchain proof
    - [ ] 8.7.2 Update proof page to link to Midnight explorer (replace mock links)
    - [ ] 8.7.3 Test verification with real blockchain data
    - [ ] 8.7.4 Commit: "feat: update verification to use real blockchain proofs"
  
  - [ ] 8.8 Performance testing and optimization
    - [ ] 8.8.1 Verify Midnight infrastructure is running properly before performance testing:
      - Confirm non-block-producing node is synced and healthy
      - Verify proof server is responsive and generating proofs
      - Check publish-subscriber indexer is processing blocks
      - Validate client software can communicate with all components
    - [ ] 8.8.2 Test batch anchoring with 100+ consents (measure time and cost)
    - [ ] 8.8.3 Optimize batch size if needed (trade-off: frequency vs cost)
    - [ ] 8.8.4 Add monitoring for anchoring failures (alert if >5 failures in 1 hour)
    - [ ] 8.8.5 Add health checks for Midnight infrastructure components
    - [ ] 8.8.6 Document Midnight costs in README (cost per transaction, estimated monthly cost)
    - [ ] 8.8.7 Commit: "perf: optimize Midnight anchoring and add comprehensive monitoring"
  
  - [ ] 8.9 Create Pull Request
    - [ ] 8.9.1 Push branch: `git push origin feat/midnight-blockchain`
    - [ ] 8.9.2 Create PR with:
      - Description of Midnight integration
      - Link to deployed contract on Midnight explorer
      - Screenshot of real blockchain transaction
      - Cost analysis documentation
    - [ ] 8.9.3 Self-review: verify all tests pass, check migration script works
    - [ ] 8.9.4 Request review from Developer B
    - [ ] 8.9.5 Merge PR to `main`

---

### Week 4: Testing & Deployment (Both Developers)

- [ ] **10.0 Integration Testing & Documentation** (Week 4, Day 6)
  - **Owner:** Both developers
  - **Dependencies:** All feature tasks complete (1.0-9.0)
  - **Branch:** `feat/integration-testing`
  - **Deliverable:** Comprehensive test coverage, end-to-end tests, complete documentation
  
  - [ ] 10.1 End-to-end testing (Developer B)
    - [ ] 10.1.1 Install Playwright: `npm install -D @playwright/test`
    - [ ] 10.1.2 Create `frontend/tests/e2e/` directory
    - [ ] 10.1.3 Write E2E test: Complete user flow (signup → create policy → SDK records consent → view consent in dashboard → verify proof page)
    - [ ] 10.1.4 Write E2E test: Dataset verification flow (marketplace verifies dataset coverage)
    - [ ] 10.1.5 Write E2E test: CCPA flow (user revokes consent → verify shows revoked)
    - [ ] 10.1.6 Run E2E tests: `npx playwright test`
    - [ ] 10.1.7 Commit: "test: add end-to-end Playwright tests"
  
  - [ ] 10.2 API integration testing (Developer A)
    - [ ] 10.2.1 Create `backend/tests/integration/` directory
    - [ ] 10.2.2 Write integration test: Full consent lifecycle (create → anchor → verify → revoke)
    - [ ] 10.2.3 Write integration test: Policy versioning (create → update → verify version increments)
    - [ ] 10.2.4 Write integration test: Dataset verification with large dataset (1000 users)
    - [ ] 10.2.5 Write integration test: Batch anchoring (create 50 consents → verify all anchored within 15 min)
    - [ ] 10.2.6 Run integration tests: `pytest backend/tests/integration/`
    - [ ] 10.2.7 Commit: "test: add backend integration tests"
  
  - [ ] 10.3 Code coverage analysis (Both)
    - [ ] 10.3.1 Backend: Run `pytest --cov=backend --cov-report=html`
    - [ ] 10.3.2 Frontend: Run `npm test -- --coverage`
    - [ ] 10.3.3 SDK: Run `npm test -- --coverage`
    - [ ] 10.3.4 Review coverage reports, identify untested code
    - [ ] 10.3.5 Write additional tests to reach >80% coverage
    - [ ] 10.3.6 Commit: "test: improve code coverage to >80%"
  
  - [ ] 10.4 Documentation (Both)
    - [ ] 10.4.1 Update `README.md` with:
      - Project overview and architecture
      - Setup instructions (local development with Docker)
      - Environment variables documentation
      - Database migration instructions
      - Testing instructions
    - [ ] 10.4.2 Create `docs/API.md` with complete API documentation (generated from OpenAPI)
    - [ ] 10.4.3 Create `docs/SDK.md` with SDK usage guide and examples
    - [ ] 10.4.4 Create `docs/DEPLOYMENT.md` with Railway deployment instructions
    - [ ] 10.4.5 Create `docs/MIDNIGHT.md` with Midnight blockchain integration details
    - [ ] 10.4.6 Update `.env.example` with all required variables and descriptions
    - [ ] 10.4.7 Commit: "docs: add comprehensive project documentation"
  
  - [ ] 10.5 Bug fixes and refinements (Both)
    - [ ] 10.5.1 Review all open issues from Sync Points 1 and 2
    - [ ] 10.5.2 Fix critical bugs identified during testing
    - [ ] 10.5.3 Address any security concerns
    - [ ] 10.5.4 Optimize slow queries or API endpoints
    - [ ] 10.5.5 Commit bug fixes with descriptive messages
  
  - [ ] 10.6 Create Pull Request
    - [ ] 10.6.1 Push branch: `git push origin feat/integration-testing`
    - [ ] 10.6.2 Create PR with test coverage reports
    - [ ] 10.6.3 Both developers review together
    - [ ] 10.6.4 Merge PR to `main`

---

- [ ] **11.0 Deployment & Launch Preparation** (Week 4, Day 7)
  - **Owner:** Both developers
  - **Dependencies:** 10.0 complete
  - **Branch:** `feat/deployment`
  - **Deliverable:** Production deployment on Railway, CI/CD pipeline, monitoring
  
  - [ ] 11.1 Setup Railway production environment (Developer A)
    - [ ] 11.1.1 Create Railway account at https://railway.app
    - [ ] 11.1.2 Create new project: "Tracebase Production"
    - [ ] 11.1.3 Connect GitHub repository to Railway
    - [ ] 11.1.4 Add Supabase as service (or use external Supabase project)
    - [ ] 11.1.5 Configure environment variables in Railway dashboard (copy from `.env`)
    - [ ] 11.1.6 Test: Deploy backend service, verify it starts
    - [ ] 11.1.7 Test: Deploy frontend service, verify it builds and runs
  
  - [ ] 11.2 Configure Railway deployment (Developer A)
    - [ ] 11.2.1 Create `railway.json` for service configuration
    - [ ] 11.2.2 Set up automatic deploys from `main` branch
    - [ ] 11.2.3 Configure health checks for backend service
    - [ ] 11.2.4 Set up domain for frontend (e.g., tracebase.app)
    - [ ] 11.2.5 Set up domain for backend API (e.g., api.tracebase.app)
    - [ ] 11.2.6 Configure SSL certificates (Railway handles automatically)
  
  - [ ] 11.3 Database migrations and seeding (Developer A)
    - [ ] 11.3.1 Run Alembic migrations on production database: `alembic upgrade head`
    - [ ] 11.3.2 Create seed script: `backend/scripts/seed_production.py` (create default company, generate API keys)
    - [ ] 11.3.3 Run seed script on production
    - [ ] 11.3.4 Verify database tables and data in Supabase dashboard
  
  - [ ] 11.4 SDK CDN deployment (Developer B)
    - [ ] 11.4.1 Build production SDK bundle: `cd sdk && npm run build`
    - [ ] 11.4.2 Create Cloudflare account at https://cloudflare.com
    - [ ] 11.4.3 Upload SDK bundle to Cloudflare R2 or Pages
    - [ ] 11.4.4 Configure CDN URL: `https://cdn.tracebase.io/v1/tracebase.min.js`
    - [ ] 11.4.5 Test SDK CDN: load in browser, verify works
    - [ ] 11.4.6 Update SDK documentation with CDN URL
  
  - [ ] 11.5 Setup CI/CD pipeline (Developer A)
    - [ ] 11.5.1 Create `.github/workflows/ci.yml` with:
      - Trigger on push to any branch
      - Run backend tests (pytest)
      - Run frontend tests (npm test)
      - Run SDK tests (npm test)
      - Build Docker images
      - Deploy to Railway on push to `main` (production) or `develop` (staging)
    - [ ] 11.5.2 Test CI/CD: push to new branch, verify tests run
    - [ ] 11.5.3 Test auto-deploy: merge to `main`, verify Railway deploys automatically
  
  - [ ] 11.6 Setup monitoring and logging (Developer A)
    - [ ] 11.6.1 Add logging to backend using Python `logging` module (log to stdout)
    - [ ] 11.6.2 Configure Railway log aggregation
    - [ ] 11.6.3 Set up error tracking with Sentry (free tier): https://sentry.io
    - [ ] 11.6.4 Add Sentry SDK to backend and frontend
    - [ ] 11.6.5 Test: trigger error, verify appears in Sentry dashboard
    - [ ] 11.6.6 Set up uptime monitoring with UptimeRobot (free tier): https://uptimerobot.com
    - [ ] 11.6.7 Configure alerts for downtime (email notification)
  
  - [ ] 11.7 Production testing (Both)
    - [ ] 11.7.1 Test backend API: call all endpoints via Postman, verify responses
    - [ ] 11.7.2 Test frontend: login, create policy, view consents, verify all pages work
    - [ ] 11.7.3 Test SDK: integrate in demo HTML page, record consent, verify appears in dashboard
    - [ ] 11.7.4 Test proof pages: create consent, view proof page, verify blockchain link works
    - [ ] 11.7.5 Test Midnight integration: verify real blockchain transactions appear in explorer
    - [ ] 11.7.6 Test CCPA features: revoke consent, verify "Do Not Sell" flag works
    - [ ] 11.7.7 Document any issues found, create follow-up tasks
  
  - [ ] 11.8 Create production documentation (Both)
    - [ ] 11.8.1 Create `docs/PRODUCTION.md` with:
      - Production URLs (frontend, backend, CDN)
      - How to access Railway dashboard
      - How to view logs and monitoring
      - How to trigger manual deploys
      - Emergency procedures (rollback, disable features)
    - [ ] 11.8.2 Create runbook: `docs/RUNBOOK.md` with common production tasks
    - [ ] 11.8.3 Update README with production deployment status
  
  - [ ] 11.9 Create Pull Request
    - [ ] 11.9.1 Push branch: `git push origin feat/deployment`
    - [ ] 11.9.2 Create PR with deployment documentation
    - [ ] 11.9.3 Both developers review deployment setup
    - [ ] 11.9.4 Merge PR to `main`
  
  - [ ] 11.10 Launch checklist (Both)
    - [ ] 11.10.1 ✅ All tests passing (unit, integration, E2E)
    - [ ] 11.10.2 ✅ Test coverage >80%
    - [ ] 11.10.3 ✅ Production deployment successful
    - [ ] 11.10.4 ✅ CI/CD pipeline working
    - [ ] 11.10.5 ✅ Monitoring and logging configured
    - [ ] 11.10.6 ✅ SDK available on CDN
    - [ ] 11.10.7 ✅ Documentation complete
    - [ ] 11.10.8 ✅ Midnight blockchain integration working
    - [ ] 11.10.9 ✅ Manual production testing passed
    - [ ] 11.10.10 ✅ Ready for beta customer onboarding

---

## Post-MVP Tasks (Week 5+)

### Customer Onboarding
- [ ] Create onboarding email template with SDK integration instructions
- [ ] Create demo video showing SDK integration (5 minutes)
- [ ] Prepare support documentation (FAQ, troubleshooting guide)
- [ ] Set up customer support email (support@tracebase.io)

### Beta Customer Acquisition
- [ ] Reach out to 20 AI startups (Y Combinator batch, indie developers)
- [ ] Reach out to 5 data marketplaces (Hugging Face, Scale AI, etc.)
- [ ] Offer free beta access (unlimited for 3 months)
- [ ] Schedule onboarding calls with interested customers

### Feature Enhancements (Week 5-8)
- [ ] Add webhooks support (consent.created, consent.revoked events)
- [ ] Add Python SDK
- [ ] Add iOS (Swift) SDK
- [ ] Add Android (Kotlin) SDK
- [ ] Add audit report PDF generation
- [ ] Add team management (multi-user accounts, role-based access)
- [ ] Add SSO (Google, GitHub)

### Optimization
- [ ] Performance testing: API load testing with 1000+ requests/second
- [ ] Database query optimization: add missing indexes, optimize slow queries
- [ ] CDN optimization: minify SDK bundle further, add Brotli compression
- [ ] Cost optimization: analyze Midnight blockchain costs, optimize batch frequency

---

## Notes

### **CRITICAL: Midnight Blockchain Infrastructure Requirements**
For proper Midnight blockchain integration (Task 8.0+), you **MUST** run the complete Midnight infrastructure stack:
- **Non-block-producing node:** Syncs with Midnight network, processes transactions
- **Local proof server:** Generates zero-knowledge proofs for privacy-preserving operations  
- **Publish-subscriber indexer:** Indexes blockchain data for efficient querying
- **Client software:** Interfaces between application and Midnight infrastructure

**⚠️ WARNING:** Attempting to deploy smart contracts or interact with Midnight without all four components running will result in connection failures and transaction errors. Verify all components are healthy before proceeding with blockchain operations.

- **Git Workflow:** Create feature branch for each task, work on branch, create PR when done, get review, merge to `main`
- **TDD Approach:** For major features marked (TDD), always write tests first, confirm they fail, commit tests, then implement, verify tests pass, commit implementation
- **Testing Commands:**
  - Backend: `cd backend && pytest` or `pytest backend/tests/test_*.py -v`
  - Frontend: `cd frontend && npm test` or `npm test -- ComponentName`
  - SDK: `cd sdk && npm test`
  - E2E: `cd frontend && npx playwright test`
- **Database Migrations:** Always create migration for schema changes: `alembic revision -m "description"`, then `alembic upgrade head`
- **Docker:** Start all services: `docker-compose up`, stop: `docker-compose down`, rebuild: `docker-compose up --build`
- **Deployment:** Railway auto-deploys on push to `main`, manual deploy via Railway dashboard if needed
- **Monitoring:** Check Railway logs for errors, Sentry for exceptions, UptimeRobot for downtime alerts

---

**Total Tasks:** 11 parent tasks, ~150 sub-tasks
**Estimated Timeline:** 4 weeks (160 hours total, 80 hours per developer)
**Test Coverage Target:** >80% for all codebases (backend, frontend, SDK)
**Deployment Target:** Production-ready MVP on Railway with real Midnight blockchain integration

---

**END OF TASK LIST**