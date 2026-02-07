# Tech Stack

## Backend

### Framework & Runtime
- **Application Framework:** FastAPI 0.104+
- **Language/Runtime:** Python 3.11+
- **Package Manager:** pip
- **ASGI Server:** Uvicorn for async request handling

### Database & Storage
- **Database:** PostgreSQL 15+ (via Supabase)
- **ORM:** SQLAlchemy 2.0 for database models
- **Migration Tool:** Alembic for schema versioning
- **Database Client:** Supabase Python SDK for connection management
- **Caching:** In-memory (future: Redis for session/queue management)

### Authentication & Security
- **API Authentication:** Custom API key system (bcrypt hashing, Bearer token format)
- **Dashboard Auth:** Supabase Auth (email/password)
- **Password Hashing:** Passlib with bcrypt (10+ rounds)
- **JWT Handling:** python-jose for token validation

### Blockchain Integration (Midnight Network)

**Why Midnight:** Midnight is the only blockchain architected specifically for privacy-preserving compliance verification. Its dual-state model, zero-knowledge capabilities, and GDPR-compatible design make it uniquely suited for AI data compliance—differentiating us from centralized competitors (OneTrust) and alternative blockchains (Oasis, Secret Network).

#### Core Infrastructure
- **Blockchain Network:** Midnight testnet (development) → mainnet (production)
- **Consensus:** Ouroboros Hydra (Cardano-based proof-of-stake, energy-efficient)
- **Node Type:** Non-block-producing full node (syncs chain, validates proofs)
- **Network Configuration:** Testnet_02 (current), mainnet (Q3 2026 planned migration)

#### Smart Contract Development
- **Contract Language:** Compact (Midnight's TypeScript-based DSL for zero-knowledge circuits)
- **Compiler:** Midnight Compact compiler (built into CLI tools)
- **State Management:**
  - **Private State:** Encrypted locally, never leaves user device/secure enclave
  - **Public State:** Cryptographic commitments and ZK-proofs on-chain
- **Deployment:** Python scripts using Midnight Python SDK + CLI tools
- **Testing:** Unit tests with pytest, deployed to local Midnight testnet

#### Zero-Knowledge Proof Infrastructure
- **Proof System:** Recursive zk-SNARKs (Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge)
- **Hosted Proof Server:** Tracebase-managed service at `proof.tracebase.io` — companies do NOT run their own proof servers
- **Proof Generation:** <5 seconds for selective disclosure queries on commodity hardware
- **Proof Verification:** On-chain verification via Midnight validators, accessed through hosted proof server API
- **Architecture:** SaaS model — all ZK-proof generation, batch anchoring, and on-chain verification runs on Tracebase infrastructure. Companies integrate via SDK and dashboard only.
- **Use Cases:**
  - On-chain consent verification (Merkle proof against anchored root hash)
  - Selective disclosure (prove dataset properties without revealing data)
  - Copyright compliance (prove TDM opt-out adherence without revealing sources)

#### Data Architecture - Dual-State Model

**Private State (Off-Chain):**
- User PII (names, emails, biometric hashes)
- Full consent forms and signed agreements
- Licensing contracts and proprietary documentation
- Bias detection reports (raw data)
- Storage: Local encrypted database + user-controlled cloud backup
- GDPR Compliance: Deletable on demand (satisfies "Right to be Forgotten")

**Public State (On-Chain):**
- SHA-256 hashes of consent events
- Timestamps and policy versions
- Anonymized categories (purposes, data types)
- Zero-knowledge proofs of compliance assertions
- Storage: Midnight blockchain (immutable)
- GDPR Compliance: Contains no PII, mathematically dissociated from Private State

**Key Benefit:** This separation allows GDPR compliance (data erasure) while maintaining immutable audit trails (blockchain proofs). When a user invokes "Right to be Forgotten," we delete Private State while Public State proofs remain as anonymized evidence—satisfying both GDPR Article 17 and regulatory audit requirements.

#### Tokenomics & Fee Model
- **Governance Token:** NIGHT (staked for governance, held by platform treasury)
- **Gas Token:** DUST (non-transferable, regenerates from NIGHT holdings)
- **Fee Abstraction:** Platform holds NIGHT to generate DUST, subsidizing user transactions
- **Client Experience:** Users pay flat SaaS fees (fiat) without wallets or crypto exposure
- **Operational Model:** Platform treasury maintains 100k+ NIGHT to generate sufficient DUST for ~1M transactions/month (estimated $5k/month operational cost vs. Ethereum gas fees of $50k+/month)

#### SDK & Integration
- **Python SDK:** Midnight Python SDK for backend contract interactions (used internally by Tracebase hosted services)
- **TypeScript SDK:** `@tracebase/sdk` for company-side consent collection, verification, and modal UI
- **Contract ABI:** Auto-generated from Compact contracts for type-safe interactions
- **Merkle Trees:** Custom implementation using hashlib (SHA-256) for batch proof aggregation
- **Proof Verification:** Hosted proof server performs on-chain Merkle proof verification — SDK and dashboard call `GET /api/v1/verify/{consent_id}` which routes through the hosted proof server to the blockchain
- **Verification Flow:**
  ```
  SDK/Dashboard → api.tracebase.io → Hosted Proof Server → Midnight Blockchain
                                           ↓
                            Verifies Merkle proof against on-chain root hash
                                           ↓
                            Returns {verified: true, on_chain: true}
  ```

#### Infrastructure Components

**Tracebase Hosted Infrastructure (Production):**
> Companies do NOT run any of these components. All blockchain infrastructure is managed by Tracebase as a SaaS service.

1. **Non-block-producing node:** Syncs with Midnight network, validates transactions (hosted by Tracebase)
2. **Hosted proof server (`proof.tracebase.io`):** ZK-proof generation, batch anchoring, on-chain Merkle proof verification
3. **Publish-subscriber indexer:** Indexes blockchain data for fast queries (hosted by Tracebase)
4. **Batch anchoring worker:** APScheduler job running every 15 minutes, collects pending consents, builds Merkle trees, anchors to Midnight
5. **Client software:** Application-to-blockchain communication layer (internal to Tracebase backend)

**Company Integration (What Companies See):**
- SDK (`@tracebase/sdk`) → calls `api.tracebase.io` to record/revoke consents
- Dashboard → manages policies, API keys, analytics, verification
- Public proof pages → `/proof/{consent_id}` with real on-chain verification
- No Docker containers, no Midnight nodes, no wallet management

**Development Stack:**
- `USE_MOCK_BLOCKCHAIN=true` for local development with MockBlockchainService
- `USE_MOCK_BLOCKCHAIN=false` for integration testing against real Midnight testnet
- Factory pattern in `blockchain_factory.py` switches between mock and real services
- `docker-compose.midnight.yml` is for Tracebase internal infrastructure only (not customer-facing)

#### Performance Characteristics
- **Transaction Finality:** ~5 minutes (Ouroboros Hydra consensus)
- **Batch Anchoring:** Every 15 minutes (configurable)
- **Proof Generation:** <5 seconds for selective disclosure
- **Proof Size:** ~200 bytes (zk-SNARK compression)
- **Throughput:** 1000+ consents/batch (Merkle tree aggregation)
- **Cost:** ~$0.0001 per consent (vs. $0.10 on Ethereum, 1000x cheaper)

#### Security Model
- **Cryptographic Guarantees:** zk-SNARKs provide mathematical soundness (cannot forge proofs)
- **Privacy Guarantees:** Private State never touches the network, client-side proof generation
- **Non-Repudiation:** Public State proofs are immutable, cannot be altered by platform admins
- **Audit Trail:** Every state transition recorded on-chain with cryptographic evidence
- **Key Management:** Private keys stored in environment variables (server) or secure enclaves (client)

#### Deployment & Operations
- **Testnet Deployment:**
  - Deployed contract address: `020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9`
  - Network: Testnet_02
  - Wallet balance: 60M tDUST (testnet tokens, zero cost)
  - Hosted proof server: Tracebase-managed (companies never touch this)

- **Mainnet Migration (Planned Q3 2026):**
  - Acquire NIGHT tokens from Midnight treasury
  - Deploy production contracts to mainnet
  - Migrate historical testnet proofs (batch re-anchoring)
  - Switch RPC endpoints from testnet to mainnet URLs
  - Scale hosted proof server for production throughput

#### Competitive Differentiation vs. Other Blockchains

**vs. Ethereum/Polygon (EVM Chains):**
- ❌ EVM: No native privacy primitives (all state public)
- ✅ Midnight: Dual-state architecture with privacy by default
- ❌ EVM: Cannot satisfy GDPR "Right to be Forgotten" (immutable public data)
- ✅ Midnight: Private State deletion + Public State proofs = GDPR-compliant
- ❌ EVM: High gas fees ($0.10-$1 per transaction)
- ✅ Midnight: DUST regeneration model (~$0.0001 per transaction)

**vs. Oasis Network (TEE-Based):**
- ❌ Oasis: Relies on Trusted Execution Environments (vulnerable to side-channel attacks like Spectre/Meltdown)
- ✅ Midnight: Relies on zero-knowledge proofs (mathematically provable, no hardware vulnerabilities)
- ❌ Oasis: Best suited for confidential compute (model training)
- ✅ Midnight: Best suited for compliance verification and selective disclosure

**vs. Secret Network (TEE-Based):**
- ❌ Secret: Master decryption key risk (single exploit can retroactively decrypt all data)
- ✅ Midnight: No master key; private data lives only on user devices
- ❌ Secret: Reputation damage from past security issues
- ✅ Midnight: Strong academic backing (IOHK research, Cardano ecosystem)

#### Future Enhancements
- **Compact Language Modules:** Reusable compliance contracts (GDPR module, EU AI Act module, CCPA module)
- **Cross-Chain Bridges:** Verify Midnight proofs on Ethereum/Polygon for interoperability
- **Hardware Wallet Integration:** Support Ledger/Trezor for enterprise key management
- **Private Blockchain Nodes:** Enterprise clients run custom Midnight nodes for data sovereignty
- **Proof Aggregation:** Recursive SNARKs to combine multiple proofs into single compact proof

### Testing & Quality
- **Test Framework:** Pytest with pytest-asyncio for async tests
- **HTTP Testing:** httpx TestClient for FastAPI endpoint testing
- **Test Coverage:** pytest-cov (target: >80%)
- **Fixtures:** conftest.py for shared test database and client fixtures
- **Linting/Formatting:** (to be added: Black, Flake8, mypy)

### Background Jobs
- **Task Scheduler:** APScheduler BackgroundScheduler for batch anchoring cron jobs
- **Queue Processing:** Custom offline queue implementation with exponential backoff

## Frontend (Dashboard)

### Framework & Build Tools
- **JavaScript Framework:** React 19
- **Language:** TypeScript 5.0+
- **Build Tool:** Vite 5.0 for fast dev server and optimized builds
- **Package Manager:** npm

### UI & Styling
- **CSS Framework:** Tailwind CSS 3.0+ for utility-first styling
- **UI Components:** Custom components built with Tailwind (Header, Sidebar, Table, Modal, Button)
- **Icons:** (to be added: Heroicons or Lucide React)
- **Charts:** Recharts for analytics visualizations (pie charts, bar charts)

### State Management & Data Fetching
- **API State:** TanStack Query (React Query) for server state, caching, and pagination
- **Global State:** Zustand for auth state and company context
- **Routing:** React Router DOM 6.0+ for client-side navigation
- **API Client:** Axios for HTTP requests with interceptors

### Authentication
- **Auth Provider:** Supabase Auth SDK (@supabase/supabase-js)
- **Protected Routes:** Custom route wrapper component with redirect logic

### Testing & Quality
- **Test Framework:** Vitest for unit/component tests
- **Component Testing:** React Testing Library
- **E2E Testing:** Playwright for end-to-end browser automation
- **Linting/Formatting:** (to be added: ESLint, Prettier)

## SDK (JavaScript)

### Build & Distribution
- **Language:** TypeScript compiled to ES5 for maximum browser compatibility
- **Bundler:** Rollup for tree-shaking and UMD output
- **Target:** ES5 with no polyfills (assume modern browsers)
- **Output:** Single minified bundle <50KB gzipped
- **CDN:** Cloudflare R2/Pages for global distribution

### Core Dependencies
- **Offline Storage:** idb (IndexedDB wrapper) for offline queue
- **HTTP Client:** Native fetch() API (no external dependencies)
- **Minimal Dependencies:** Keep bundle size small by avoiding heavy libraries

### Testing
- **Test Framework:** Jest for unit tests
- **Browser Testing:** Manual testing in Chrome, Firefox, Safari
- **Mocking:** Jest mocks for HTTP requests and IndexedDB

## Smart Contracts

### Language & Tools
- **Contract Language:** Compact (Midnight-native)
- **Compiler:** Midnight Compact compiler
- **Deployment:** Python scripts using Midnight Python SDK
- **Testing:** Python tests with pytest, deploying to local Midnight testnet

### Infrastructure Requirements
- **Non-block-producing node:** For syncing with Midnight network (Tracebase-hosted)
- **Hosted proof server:** For zero-knowledge proof generation and on-chain verification (Tracebase-hosted at `proof.tracebase.io`)
- **Publish-subscriber indexer:** For blockchain data indexing (Tracebase-hosted)
- **Client software:** For application-to-blockchain communication (Tracebase-hosted)

## Deployment & Infrastructure

### Hosting
- **Backend Hosting:** Railway with automatic deploys from main branch
- **Frontend Hosting:** Railway or Cloudflare Pages
- **SDK CDN:** Cloudflare R2/Pages for global edge distribution
- **Database Hosting:** Supabase (managed PostgreSQL)
- **Hosted Proof Server:** Railway or dedicated infrastructure for `proof.tracebase.io` (ZK-proof generation, batch anchoring, on-chain verification)
- **Midnight Node:** Tracebase-managed non-block-producing node (not customer-facing)

### CI/CD
- **CI/CD Platform:** GitHub Actions
- **Workflow:**
  - Run all tests (backend pytest, frontend vitest, SDK jest) on push
  - Build Docker images for backend/frontend
  - Deploy to Railway on merge to main (production)
  - Deploy to Railway preview on feature branches (staging)

### Containerization
- **Container Runtime:** Docker with docker-compose for local development and Tracebase internal infrastructure
- **Backend Container:** Python 3.11 with all dependencies
- **Frontend Container:** Node 20 with Vite build
- **Proof Server Container:** `ghcr.io/midnightntwrk/proof-server:latest` (Tracebase-managed, NOT customer-facing)
- **Local Database:** PostgreSQL 15 container for development
- **Note:** `docker-compose.midnight.yml` is for Tracebase internal infrastructure only. Companies integrate via SDK and API — they never run Docker containers.

### Environment Management
- **Configuration:** Environment variables via .env files
- **Secrets Management:** Railway environment variables for production
- **Example Config:** .env.example with all required variables documented

## Monitoring & Observability

### Error Tracking
- **Error Monitoring:** Sentry (free tier) for backend and frontend error tracking
- **Sentry SDKs:** Python SDK for backend, JavaScript SDK for frontend

### Logging
- **Backend Logging:** Python logging module with stdout output (captured by Railway)
- **Log Aggregation:** Railway built-in log aggregation

### Uptime Monitoring
- **Uptime Checks:** UptimeRobot (free tier) for API health checks
- **Alerting:** Email notifications for downtime

### Performance Monitoring
- **API Performance:** FastAPI built-in request timing
- **Frontend Performance:** (to be added: Lighthouse CI for performance budgets)

## Third-Party Services

### Core Services
- **Authentication:** Supabase Auth for dashboard users
- **Database:** Supabase PostgreSQL for all data storage
- **Blockchain:** Midnight testnet (free) → mainnet (paid)

### Developer Tools
- **Version Control:** Git with GitHub for code hosting
- **Documentation:** Markdown files in /docs directory
- **API Documentation:** FastAPI auto-generated OpenAPI docs at /docs endpoint

### Future Integrations
- **Email:** (post-MVP: SendGrid or Postmark for transactional emails)
- **Webhooks:** (post-MVP: custom webhook delivery system)
- **Analytics:** (post-MVP: Plausible or PostHog for product analytics)

## Development Tools

### Code Quality
- **Backend:** pytest for testing, (future: Black for formatting, mypy for type checking)
- **Frontend:** Vitest for testing, (future: ESLint for linting, Prettier for formatting)
- **SDK:** Jest for testing

### Database Tools
- **Migrations:** Alembic CLI for creating and running migrations
- **Database GUI:** Supabase dashboard for visual database exploration
- **Query Testing:** psql CLI or DBeaver for direct SQL queries

### API Testing
- **API Client:** FastAPI /docs Swagger UI for interactive testing
- **HTTP Client:** Postman or curl for manual API testing
- **Load Testing:** (future: k6 or Locust for performance testing)

## Architecture Decisions

### Monorepo Structure
```
/tracebase
  /backend          # FastAPI application
  /frontend         # React dashboard
  /sdk              # TypeScript SDK
  /contracts        # Midnight smart contracts
  /docs             # Documentation
  /scripts          # Migration and deployment scripts
```

### API Versioning
- All endpoints prefixed with /api/v1/
- Version in URL path (not header) for simplicity
- Never break v1 API; create v2 when needed

### Batch Anchoring Strategy
- Batch processing every 15 minutes (configurable)
- Merkle tree for efficient multi-consent anchoring
- Trade-off: slight delay (max 15 min) vs. significant cost savings

### Offline Queue Strategy
- SDK queues failed requests in IndexedDB (web) or AsyncStorage (mobile - future)
- Exponential backoff: 1s, 2s, 4s, 8s, 16s max
- Max queue size: 100 items (drops oldest if full)
- Background sync when connection restored

### Database Design
- User IDs hashed with SHA-256 before storage (privacy)
- Consent events never deleted (soft delete via revoked flag for audit trail)
- Policy versioning via previous_version_id foreign key
- Indexes on user_id, company_id, status, created_at for fast queries

## Performance Targets

### API Response Times
- POST /api/v1/consent: <200ms (p95)
- POST /api/v1/verify/dataset: <5s for 100k users (p95)
- Dashboard page loads: <2s (p95)

### Bundle Sizes
- SDK bundle: <50KB gzipped
- Frontend chunks: <200KB per route (code-split)

### Blockchain
- Anchoring success rate: >99% within 24 hours
- Batch processing: 100+ consents per batch
- Transaction confirmation: <5 minutes on Midnight

### Uptime & Reliability
- API uptime: >99.5% (excluding planned maintenance)
- Database connection pool: 20 connections (configurable)
- Request rate limits: 100 req/min (publishable keys), 1000 req/min (secret keys)
