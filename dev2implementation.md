# Dev2 Implementation Plan: Dashboard + Indexer + Backend API

## Headless AI Compliance Suite -- Dashboard Layer

**Owner:** Dev2
**Timeline:** Weeks 9-12
**Last Updated:** 2026-02-06

---

## Architecture Overview

The project has pivoted from a hosted SaaS model to a **headless SDK model**:

- Companies install an NPM SDK ("The Agent") that processes data **locally**
- Only ZK proofs go to the Midnight blockchain
- The Dashboard reads proof status from chain via an **indexer**
- **Data never leaves the customer's infrastructure**

### Key Architecture Principle

The dashboard NEVER receives raw data from customers. It reads the Public State of the ComplianceRegistry contract via the indexer.

---

## Data Flow Diagram

```
+--------------------+        +--------------------+        +------------------+        +-------------------+
|   Customer SDK     |  ZK    |     Midnight       |  Sub   |   Midnight       |  GQL   |   Tracebase       |
|   ("The Agent")    | Proof  |    Blockchain      | scribe |    Indexer        | Query  |    Dashboard      |
|                    +------->+                    +------->+                  +------->+                   |
|  - Local hashing   |        |  - ComplianceReg.  |        |  - GraphQL API   |        |  - React frontend |
|  - Merkle tree     |        |  - Public state    |        |  - Event stream  |        |  - FastAPI backend |
|  - ZK proof gen    |        |  - Immutable log   |        |  - Indexed data  |        |  - Analytics       |
+--------------------+        +--------------------+        +------------------+        +-------------------+

DATA STAYS HERE                PROOFS ONLY                   READ-ONLY INDEX            READ-ONLY DISPLAY
(customer infra)               (on-chain)                    (our infra)                (our infra)
```

### Detailed Request Flow

```
1. SDK (customer infra)
   |-- Hashes dataset locally
   |-- Builds Merkle tree
   |-- Generates ZK proof via proof server
   |-- Submits tx to Midnight blockchain
   |
2. Midnight Blockchain (decentralized)
   |-- ComplianceRegistry contract processes tx
   |-- Emits state change (datasetHash, owner, status, complianceType, timestamp)
   |-- Stores in public state
   |
3. Midnight Indexer (our infra)
   |-- Subscribes to ComplianceRegistry contract state changes
   |-- Indexes: DatasetVerification { datasetHash, owner, status, complianceType, timestamp, txId, blockNumber }
   |-- Exposes GraphQL API
   |
4. Dashboard Backend (our infra)
   |-- Proxies GraphQL queries from frontend to indexer
   |-- Manages: company accounts, dashboard users, API keys, wallet-address mapping
   |-- Serves: authentication, company registration, settings
   |
5. Dashboard Frontend (browser)
   |-- Queries indexer via GraphQL (through backend proxy or direct)
   |-- Displays: verifications, analytics, proof pages
   |-- Manages: company settings, onboarding, API keys
```

---

## Current State (What Already Exists)

### Frontend (`frontend/`)
| File/Directory | Status | Notes |
|---|---|---|
| `src/api/client.ts` | EXISTS - needs refactor | Axios-based API client hitting backend REST endpoints |
| `src/hooks/useConsents.ts` | EXISTS - needs refactor | Uses mock data + React Query, calls backend API |
| `src/hooks/usePolicies.ts` | EXISTS - keep | Policy management stays backend-driven |
| `src/hooks/useApiKeys.ts` | EXISTS - keep | API key management stays backend-driven |
| `src/pages/Consents.tsx` | EXISTS - needs refactor | Shows consent records with "pending_anchor" / "anchored" states |
| `src/pages/ConsentDetail.tsx` | EXISTS - needs refactor | Single consent view |
| `src/pages/Analytics.tsx` | EXISTS - needs refactor | Uses mockDataService + backend analytics endpoint |
| `src/pages/ProofPage.tsx` | EXISTS - needs refactor | Public proof page, fetches from backend API |
| `src/pages/CompanySettings.tsx` | EXISTS - needs extension | Add wallet address registration |
| `src/pages/SDKDocumentation.tsx` | EXISTS - needs extension | Update for headless SDK model |
| `src/pages/Dashboard.tsx` | EXISTS - keep | Shell layout |
| `src/pages/DashboardHome.tsx` | EXISTS - needs update | Overview metrics |
| `src/pages/Login.tsx` | EXISTS - keep | Auth flow |
| `src/pages/ApiKeys.tsx` | EXISTS - keep | API key management |
| `src/pages/Policies.tsx` | EXISTS - keep | Policy management |
| `src/services/contractService.ts` | EXISTS - deprecate | Mock contract calls -- SDK now handles this |
| `src/services/mockDataService.ts` | EXISTS - deprecate | Replace with real indexer data |
| `src/services/walletService.ts` | EXISTS - review | May need updates for wallet address registration |
| `src/types/index.ts` | EXISTS - needs extension | Add indexer data types |
| `src/App.tsx` | EXISTS - needs extension | Add new routes (onboarding, verifications) |

### Backend (`backend/`)
| File/Directory | Status | Notes |
|---|---|---|
| `app/core/config.py` | EXISTS - needs extension | Add indexer config (URL, contract address) |
| `app/core/security.py` | EXISTS - keep | JWT + API key auth, demo mode |
| `app/api/v1/endpoints/consent.py` | EXISTS - needs refactor | Remove direct blockchain, proxy to indexer |
| `app/api/v1/endpoints/verification.py` | EXISTS - needs refactor | Verify via indexer instead of direct chain |
| `app/api/v1/endpoints/analytics.py` | EXISTS - needs refactor | Aggregate from indexer data |
| `app/api/v1/endpoints/auth.py` | EXISTS - keep | Company/user auth |
| `app/api/v1/endpoints/api_keys.py` | EXISTS - keep | API key management |
| `app/api/v1/endpoints/policies.py` | EXISTS - keep | Policy CRUD |
| `app/api/v1/endpoints/settings.py` | EXISTS - needs extension | Add wallet address management |
| `app/services/consent_service.py` | EXISTS - needs refactor | Remove blockchain anchoring logic |
| `app/services/mock_blockchain_service.py` | EXISTS - deprecate | SDK handles blockchain now |
| `app/services/midnight_blockchain_service.py` | EXISTS - deprecate | SDK handles blockchain now |
| `app/services/blockchain_factory.py` | EXISTS - deprecate | No longer needed |
| `app/services/merkle_tree.py` | EXISTS - deprecate (backend) | SDK builds Merkle trees now |
| `app/services/indexer_service.py` | DOES NOT EXIST | **New: GraphQL client for Midnight Indexer** |
| `app/db/database.py` | EXISTS - keep | Supabase client |

### Infrastructure
| File | Status | Notes |
|---|---|---|
| `docker-compose.yml` | EXISTS - keep | Backend + frontend + Supabase + Redis |
| `docker-compose.midnight.yml` | EXISTS - review | Proof server config, may need indexer addition |
| `docker-compose.indexer.yml` | DOES NOT EXIST | **New: Indexer service config** |
| `contracts/` | EXISTS - owned by Dev1 | ComplianceRegistry contract |
| `sdk/` | EXISTS - owned by Dev1 | TypeScript SDK |

### Database (Supabase)
| Table | Status | Notes |
|---|---|---|
| `companies` | EXISTS | Add `wallet_address` column |
| `api_keys` | EXISTS - keep | No changes needed |
| `consent_events` | EXISTS - deprecate | Dashboard reads from indexer, not this table |
| `policies` | EXISTS - keep | Policy definitions stay in backend DB |

---

## Task 1: Midnight Indexer Setup

**Week:** 9
**Effort:** 3-4 days
**Dependencies:** ComplianceRegistry contract deployed (Dev1)

### 1.1 Create Indexer Docker Compose Configuration
- **File:** `docker-compose.indexer.yml`
- Deploy Midnight Indexer service watching the ComplianceRegistry smart contract
- Configure persistent storage for indexed data
- Set up health checks and restart policies
- Network configuration to allow backend access

### 1.2 Configure Indexer Subscriptions
- Subscribe to ComplianceRegistry contract state changes
- Index all compliance verification events
- Configure block confirmation depth (wait for finality)
- Set up event filters for the specific contract address

### 1.3 Define Indexer Data Model
- **Indexed entity:** `DatasetVerification`
  ```graphql
  type DatasetVerification {
    id: ID!
    datasetHash: String!
    owner: String!           # wallet address
    status: VerificationStatus!
    complianceType: String!  # GDPR, CCPA, LGPD, PIPEDA, etc.
    timestamp: DateTime!
    transactionId: String!
    blockNumber: Int!
    merkleRoot: String
    proofHash: String
  }

  enum VerificationStatus {
    VERIFIED
    FAILED
    REVOKED
  }
  ```

### 1.4 Set Up GraphQL API Endpoint
- Indexer exposes GraphQL at `http://indexer:4350/graphql`
- Queries needed:
  - `verificationsByOwner(owner: String!, first: Int, skip: Int): [DatasetVerification!]!`
  - `verification(id: ID!): DatasetVerification`
  - `verificationByHash(datasetHash: String!): DatasetVerification`
  - `verificationStats(owner: String!): VerificationStats`
  - `recentVerifications(first: Int): [DatasetVerification!]!`

### 1.5 Create Backend Indexer Service
- **File:** `backend/app/services/indexer_service.py`
- GraphQL client (using `gql` or `httpx`) to query the indexer
- Methods:
  - `get_verifications(owner: str, limit: int, offset: int) -> List[DatasetVerification]`
  - `get_verification(id: str) -> DatasetVerification`
  - `get_verification_by_hash(dataset_hash: str) -> DatasetVerification`
  - `get_verification_stats(owner: str) -> VerificationStats`
  - `get_recent_verifications(limit: int) -> List[DatasetVerification]`
- Connection pooling and error handling
- Caching layer for frequently-accessed data (Redis)

### Verification Criteria
- [ ] Indexer container starts and connects to Midnight testnet
- [ ] Indexer tracks ComplianceRegistry contract events
- [ ] GraphQL queries return on-chain data correctly
- [ ] `indexer_service.py` can query and return typed results
- [ ] Health check endpoint confirms indexer sync status

---

## Task 2: Backend API Refactor

**Week:** 9
**Effort:** 3-4 days
**Dependencies:** Task 1 (indexer service)

### 2.1 Add Indexer Configuration to Settings
- **File:** `backend/app/core/config.py`
- New settings:
  ```python
  # Indexer settings
  INDEXER_GRAPHQL_URL: str = os.getenv("INDEXER_GRAPHQL_URL", "http://localhost:4350/graphql")
  INDEXER_TIMEOUT: int = int(os.getenv("INDEXER_TIMEOUT", "30"))
  INDEXER_CACHE_TTL: int = int(os.getenv("INDEXER_CACHE_TTL", "10"))  # seconds

  # Midnight explorer URL (for linking transactions)
  MIDNIGHT_EXPLORER_URL: str = os.getenv("MIDNIGHT_EXPLORER_URL", "https://explorer.midnight.network")
  ```

### 2.2 Create GraphQL Proxy Endpoint
- **File:** `backend/app/api/v1/endpoints/indexer.py` (new)
- `POST /api/v1/indexer/query` -- proxy arbitrary GraphQL queries to indexer (authenticated)
- `GET /api/v1/indexer/verifications` -- list verifications for the authenticated company's wallet
- `GET /api/v1/indexer/verifications/{id}` -- single verification detail
- `GET /api/v1/indexer/verifications/hash/{dataset_hash}` -- lookup by hash
- `GET /api/v1/indexer/stats` -- aggregated stats for company wallet
- All endpoints require `Depends(get_current_user)` or `Depends(get_secret_key)`

### 2.3 Refactor Consent Endpoints
- **File:** `backend/app/api/v1/endpoints/consent.py`
- **Keep:** `POST /api/v1/consent` for SDK-initiated consent creation (metadata only, no blockchain)
- **Refactor:** `GET /api/v1/consent` to merge backend metadata with indexer verification status
- **Refactor:** `GET /api/v1/consent/{id}` to include on-chain verification status
- **Remove/Deprecate:** Direct blockchain anchoring logic (no more `pending_anchor` management)
- **Remove/Deprecate:** Batch anchoring scheduler references in `main.py`

### 2.4 Refactor Verification Endpoints
- **File:** `backend/app/api/v1/endpoints/verification.py`
- `GET /api/v1/verify/{consent_id}` now queries indexer for on-chain proof status
- `GET /api/v1/verify/hash/{dataset_hash}` new endpoint for hash-based lookup
- Remove direct blockchain RPC calls

### 2.5 Refactor Analytics Endpoints
- **File:** `backend/app/api/v1/endpoints/analytics.py`
- Aggregate metrics from indexer data:
  - Total verifications, pass/fail rate
  - Verifications by compliance type (GDPR, CCPA, etc.)
  - Verifications over time (daily/weekly/monthly)
  - Average verification latency
- Keep existing analytics structure but source data from indexer

### 2.6 Add Wallet Address Management to Settings
- **File:** `backend/app/api/v1/endpoints/settings.py`
- `PUT /api/v1/settings/company/wallet` -- register/update company wallet address
- Store wallet address in `companies` table
- Validate wallet address format

### 2.7 Add Companies Endpoint
- **File:** `backend/app/api/v1/endpoints/companies.py` (new)
- `POST /api/v1/companies/register` -- company registration with wallet
- `GET /api/v1/companies/integration-status` -- check if SDK has submitted proofs
- `GET /api/v1/companies/wallet-mapping` -- get company-to-wallet mapping

### 2.8 Database Migration: Add Wallet Address
- **File:** `backend/alembic/versions/YYYYMMDD_add_wallet_address_to_companies.py`
- Add `wallet_address` column to `companies` table (nullable, unique)
- Add index on `wallet_address` for efficient lookups

### 2.9 Deprecate Direct Blockchain Services
- Mark as deprecated (do not delete yet):
  - `backend/app/services/mock_blockchain_service.py`
  - `backend/app/services/midnight_blockchain_service.py`
  - `backend/app/services/blockchain_factory.py`
- Remove blockchain service initialization from `main.py` lifespan
- Remove batch anchoring scheduler from `main.py`

### Verification Criteria
- [ ] Backend starts without blockchain service dependencies
- [ ] New indexer proxy endpoints return data from indexer
- [ ] Company wallet address can be registered and stored
- [ ] Existing auth (JWT + API key) continues to work
- [ ] Analytics endpoint returns indexer-sourced metrics
- [ ] Verification endpoint queries indexer instead of direct chain
- [ ] Rate limiting applies to new endpoints

---

## Task 3: Dashboard Data Source Migration

**Week:** 9-10
**Effort:** 4-5 days
**Dependencies:** Task 2 (backend API refactor)

### 3.1 Install GraphQL Client Dependencies
- **Package:** `@urql/core` + `graphql` (lightweight, better for this use case than Apollo)
- Alternative: use backend proxy endpoints with existing React Query setup
- Decision: **Hybrid approach** -- use backend proxy for authenticated queries, direct GraphQL for public proof pages

### 3.2 Create Indexer Client Service
- **File:** `frontend/src/services/indexerClient.ts` (new)
- GraphQL client configured to hit `backend/api/v1/indexer/query` (authenticated)
- For public proof pages: direct indexer GraphQL endpoint
- Query definitions:
  ```typescript
  const VERIFICATIONS_QUERY = `...`;
  const VERIFICATION_BY_HASH_QUERY = `...`;
  const VERIFICATION_STATS_QUERY = `...`;
  ```

### 3.3 Create Indexer Data Types
- **File:** `frontend/src/types/index.ts` (extend)
- Add types:
  ```typescript
  export interface DatasetVerification {
    id: string;
    datasetHash: string;
    owner: string;
    status: VerificationStatus;
    complianceType: string;
    timestamp: string;
    transactionId: string;
    blockNumber: number;
    merkleRoot: string | null;
    proofHash: string | null;
  }

  export const VerificationStatus = {
    VERIFIED: 'VERIFIED',
    FAILED: 'FAILED',
    REVOKED: 'REVOKED',
  } as const;

  export type VerificationStatus = typeof VerificationStatus[keyof typeof VerificationStatus];

  export interface VerificationStats {
    totalVerifications: number;
    verifiedCount: number;
    failedCount: number;
    revokedCount: number;
    passRate: number;
    byComplianceType: Record<string, number>;
  }
  ```

### 3.4 Create Indexer Query Hooks
- **File:** `frontend/src/hooks/useIndexerQuery.ts` (new)
- Hooks using React Query + backend proxy:
  ```typescript
  export const useVerifications = (filters?) => { ... }
  export const useVerification = (id: string) => { ... }
  export const useVerificationByHash = (hash: string) => { ... }
  export const useVerificationStats = () => { ... }
  export const useRecentVerifications = (limit: number) => { ... }
  ```

### 3.5 Update API Client for Indexer Endpoints
- **File:** `frontend/src/api/client.ts` (extend)
- Add methods:
  ```typescript
  public async getVerifications(filters?): Promise<...> { ... }
  public async getVerification(id: string): Promise<...> { ... }
  public async getVerificationByHash(hash: string): Promise<...> { ... }
  public async getVerificationStats(): Promise<...> { ... }
  public async registerWalletAddress(address: string): Promise<...> { ... }
  public async getIntegrationStatus(): Promise<...> { ... }
  ```

### 3.6 Deprecate Mock Data Services
- **File:** `frontend/src/services/mockDataService.ts`
- Mark as deprecated, keep for fallback during transition
- New code should not import from this file

### Verification Criteria
- [ ] GraphQL client successfully queries indexer through backend proxy
- [ ] React Query hooks return typed indexer data
- [ ] New hooks used in at least one page component
- [ ] Fallback to mock data when indexer is unavailable
- [ ] API client has all new indexer methods

---

## Task 4: Dashboard UI Updates

**Week:** 10
**Effort:** 4-5 days
**Dependencies:** Task 3 (data source migration)

### 4.1 Rename Consents Page to Verifications Page
- **File:** `frontend/src/pages/Consents.tsx` -> keep file, update content
- Or create `frontend/src/pages/Verifications.tsx` and update routes
- Page title: "Compliance Verifications"
- Table columns:
  | Column | Source | Notes |
  |---|---|---|
  | Dataset Hash | `datasetHash` | Truncated, copy-to-clipboard |
  | Owner | `owner` | Wallet address, truncated |
  | Status | `status` | VERIFIED / FAILED / REVOKED |
  | Compliance Type | `complianceType` | GDPR, CCPA, etc. |
  | Timestamp | `timestamp` | Formatted date |
  | Tx ID | `transactionId` | Link to Midnight explorer |
  | Block | `blockNumber` | Block number |
- Stats cards: Total Verifications, Verified, Failed, Revoked
- Remove: "pending_anchor" status (no longer exists)
- Remove: "Record Consent" button (SDK handles this now)
- Add: link to Midnight explorer for each transaction

### 4.2 Update Status Badges
- Replace old status system:
  - `pending_anchor` -> removed
  - `anchored` -> `VERIFIED`
  - `revoked` -> `REVOKED`
  - `expired` -> removed (on-chain records do not expire)
- New badge: `FAILED` (red)
- Color scheme:
  - VERIFIED: emerald/green
  - FAILED: red/rose
  - REVOKED: amber/yellow

### 4.3 Update Analytics Page
- **File:** `frontend/src/pages/Analytics.tsx`
- Replace consent-centric metrics with verification-centric metrics:
  - **KPI Cards:** Total Verifications, Pass Rate, Verifications This Period, Unique Datasets
  - **Charts:**
    - Verifications over time (line chart)
    - Verification by compliance type (bar chart)
    - Pass/fail rate trend (area chart)
    - Verification latency distribution
  - Remove: "Anchoring Success" (no longer applicable)
  - Remove: "Consent Retention" (not relevant to verification model)
  - Remove: "CCPA Opt-Out Rate" (this is SDK-side now)
  - Keep: Export functionality (CSV, PDF)
- Data source: `useVerificationStats()` hook + indexer queries

### 4.4 Update DashboardHome
- **File:** `frontend/src/pages/DashboardHome.tsx`
- Overview cards showing:
  - Total on-chain verifications
  - Recent verification activity
  - Integration status (is SDK connected and submitting proofs?)
  - Quick links: View Verifications, SDK Docs, Company Settings

### 4.5 Update Company Settings
- **File:** `frontend/src/pages/CompanySettings.tsx`
- Add section: "Blockchain Wallet"
  - Display registered wallet address
  - Button to register/update wallet address
  - Wallet address format validation (Midnight address format)
  - Show verification count linked to this wallet

### 4.6 Update App Router
- **File:** `frontend/src/App.tsx`
- Add routes:
  - `/dashboard/verifications` -> Verifications page
  - `/dashboard/onboarding` -> Onboarding page (Task 6)
- Keep `/dashboard/consents` as redirect to `/dashboard/verifications` for backwards compat
- Update navigation sidebar/menu labels

### 4.7 Update Types
- **File:** `frontend/src/types/index.ts`
- Deprecate `ConsentStatus.PENDING_ANCHOR`
- Add new verification-oriented types (from Task 3.3)

### Verification Criteria
- [ ] Verifications page displays on-chain data from indexer
- [ ] Table shows: Dataset Hash, Owner, Status, Type, Timestamp, Tx ID
- [ ] Each Tx ID links to Midnight block explorer
- [ ] Analytics page shows verification metrics (not consent metrics)
- [ ] Company settings allows wallet address registration
- [ ] Status badges reflect new verification statuses
- [ ] Navigation updated to reflect new terminology

---

## Task 5: Public Proof Pages

**Week:** 10
**Effort:** 2-3 days
**Dependencies:** Task 3 (data source migration)

### 5.1 Refactor ProofPage Data Source
- **File:** `frontend/src/pages/ProofPage.tsx`
- Change from `apiClient.getConsent(consentId)` to indexer query
- Lookup by dataset hash OR verification ID
- Route: `/proof/{hashOrId}`

### 5.2 Update Proof Page Content
- Display fields:
  | Field | Source |
  |---|---|
  | Verification Badge | status (VERIFIED/FAILED/REVOKED) |
  | Dataset Hash | datasetHash |
  | Owner (Wallet) | owner |
  | Compliance Type | complianceType |
  | Verification Timestamp | timestamp |
  | Transaction ID | transactionId (link to explorer) |
  | Block Number | blockNumber |
  | Merkle Root | merkleRoot |
  | Proof Hash | proofHash |
- "Verify on Blockchain" button: queries indexer for real-time on-chain status
- Remove: user_id, policy_id, purposes, data_types (this is private data, never on-chain)

### 5.3 QR Code and Sharing
- QR code pointing to `https://tracebase.io/proof/{datasetHash}`
- Open Graph tags for social media sharing:
  ```html
  <meta property="og:title" content="Compliance Verification Certificate" />
  <meta property="og:description" content="Blockchain-verified compliance proof on Midnight" />
  ```
- Twitter card metadata

### 5.4 PDF Certificate Download
- Update certificate layout to reflect new verification model
- Include: verification badge, dataset hash, owner, compliance type, timestamp, tx ID
- Tracebase branding and QR code
- Merkle proof visualization (if available)

### 5.5 Update Route Pattern
- **File:** `frontend/src/App.tsx`
- `/proof/:hashOrId` -- lookup by dataset hash or verification ID
- Keep `/verify/:consentId` as legacy redirect

### Verification Criteria
- [ ] Public proof page loads verification data from indexer
- [ ] "Verify on Blockchain" queries indexer for real-time status
- [ ] QR code generates correctly
- [ ] Open Graph tags render for social sharing
- [ ] PDF certificate downloads with correct data
- [ ] Merkle proof visualization works when proof data is available
- [ ] Page works without authentication (public)

---

## Task 6: Company Onboarding Flow

**Week:** 11
**Effort:** 3-4 days
**Dependencies:** Tasks 2, 4 (backend API + dashboard UI)

### 6.1 Create Onboarding Page
- **File:** `frontend/src/pages/OnboardingPage.tsx` (new)
- Multi-step flow:
  1. **Welcome** -- explain the headless SDK model
  2. **API Key** -- generate API key (existing functionality)
  3. **Wallet Setup** -- register wallet address, link to wallet seed guide
  4. **Install SDK** -- `npm install @tracebase/sdk` instructions
  5. **Configure** -- show SDK configuration snippet with API key
  6. **Verify** -- check if first proof has been submitted

### 6.2 Create Integration Status Page
- **File:** `frontend/src/pages/OnboardingPage.tsx` (section or sub-page)
- Shows:
  - SDK connection status (has the company's wallet submitted any proofs?)
  - Last verification timestamp
  - Total verifications from this wallet
  - "Waiting for first proof..." state with polling

### 6.3 Backend: Integration Status Endpoint
- **File:** `backend/app/api/v1/endpoints/companies.py` (new)
- `GET /api/v1/companies/integration-status`
  - Looks up company's registered wallet address
  - Queries indexer for any verifications from that wallet
  - Returns: `{ connected: bool, totalVerifications: int, lastVerification: datetime | null }`

### 6.4 Update App Router
- **File:** `frontend/src/App.tsx`
- Add route: `/dashboard/onboarding` -> OnboardingPage

### 6.5 SDK Configuration Display
- Show code snippet:
  ```typescript
  import { TracebaseAgent } from '@tracebase/sdk';

  const agent = new TracebaseAgent({
    apiKey: 'tb_live_sk_...',
    walletSeed: process.env.TRACEBASE_WALLET_SEED,
    network: 'testnet',
  });

  // Verify a dataset
  const result = await agent.verifyDataset({
    datasetHash: '0x...',
    complianceType: 'GDPR',
  });
  ```

### Verification Criteria
- [ ] Onboarding flow completes end-to-end
- [ ] API key generation works from onboarding
- [ ] Wallet address registration works from onboarding
- [ ] Integration status correctly shows SDK connection state
- [ ] Polling detects first proof submission
- [ ] Code snippets are accurate and copy-to-clipboard works

---

## Task 7: Customer Integration Documentation

**Week:** 11-12
**Effort:** 2-3 days
**Dependencies:** Tasks 1-6 complete

### 7.1 Quickstart Guide
- **File:** `docs/quickstart.md`
- Step-by-step: sign up, get API key, install SDK, first proof in <10 minutes
- Prerequisites: Node.js 18+, npm/yarn

### 7.2 CI/CD Integration Examples
- **File:** `docs/ci-cd-integration.md`
- **GitHub Actions YAML:**
  ```yaml
  - name: Verify Dataset Compliance
    run: npx @tracebase/sdk verify --dataset ./data --type GDPR
    env:
      TRACEBASE_API_KEY: ${{ secrets.TRACEBASE_API_KEY }}
      TRACEBASE_WALLET_SEED: ${{ secrets.TRACEBASE_WALLET_SEED }}
  ```
- **Jenkins Pipeline:**
  ```groovy
  stage('Compliance Verification') {
    steps {
      sh 'npx @tracebase/sdk verify --dataset ./data --type CCPA'
    }
  }
  ```
- **Docker-based Workflow:**
  ```dockerfile
  FROM node:18-alpine
  RUN npm install -g @tracebase/sdk
  CMD ["tracebase", "verify", "--dataset", "/data", "--type", "GDPR"]
  ```

### 7.3 Troubleshooting Guide
- **File:** `docs/troubleshooting.md`
- Common issues:
  - Wallet seed not set / invalid format
  - Network connectivity to Midnight testnet
  - Proof server connection failures
  - API key authentication errors
  - Contract interaction failures

### 7.4 Update SDK Documentation Page
- **File:** `frontend/src/pages/SDKDocumentation.tsx`
- Reflect headless model
- Link to docs files
- Interactive code examples

### Verification Criteria
- [ ] Quickstart guide is accurate and complete
- [ ] CI/CD examples are syntactically correct
- [ ] Troubleshooting guide covers top 5 issues
- [ ] New developer can go from zero to first proof in <10 minutes
- [ ] SDK documentation page reflects new architecture

---

## Files Dev2 Owns

```
frontend/                              # Entire directory
  src/api/client.ts                    # API client (extend)
  src/services/indexerClient.ts        # NEW: GraphQL indexer client
  src/hooks/useIndexerQuery.ts         # NEW: Indexer query hooks
  src/pages/Consents.tsx               # Refactor -> Verifications
  src/pages/Analytics.tsx              # Refactor data source
  src/pages/ProofPage.tsx              # Refactor data source
  src/pages/CompanySettings.tsx        # Extend with wallet
  src/pages/DashboardHome.tsx          # Update metrics
  src/pages/OnboardingPage.tsx         # NEW: Onboarding flow
  src/pages/SDKDocumentation.tsx       # Update content
  src/types/index.ts                   # Extend with indexer types
  src/App.tsx                          # Update routes

backend/
  app/core/config.py                   # Extend with indexer config
  app/core/security.py                 # Keep (no changes expected)
  app/api/v1/endpoints/indexer.py      # NEW: GraphQL proxy
  app/api/v1/endpoints/companies.py    # NEW: Company management
  app/api/v1/endpoints/consent.py      # Refactor
  app/api/v1/endpoints/verification.py # Refactor
  app/api/v1/endpoints/analytics.py    # Refactor
  app/api/v1/endpoints/settings.py     # Extend
  app/services/indexer_service.py      # NEW: Indexer GraphQL client
  app/alembic/versions/               # Migration for wallet_address

docker-compose.indexer.yml             # NEW: Indexer service
docs/quickstart.md                     # NEW: Quickstart guide
docs/ci-cd-integration.md             # NEW: CI/CD examples
docs/troubleshooting.md               # NEW: Troubleshooting
```

---

## Effort Summary

| Task | Week | Effort | Priority |
|---|---|---|---|
| Task 1: Midnight Indexer Setup | 9 | 3-4 days | P0 (blocker for all) |
| Task 2: Backend API Refactor | 9 | 3-4 days | P0 |
| Task 3: Dashboard Data Source Migration | 9-10 | 4-5 days | P0 |
| Task 4: Dashboard UI Updates | 10 | 4-5 days | P1 |
| Task 5: Public Proof Pages | 10 | 2-3 days | P1 |
| Task 6: Company Onboarding Flow | 11 | 3-4 days | P1 |
| Task 7: Customer Integration Docs | 11-12 | 2-3 days | P2 |
| **Total** | **9-12** | **~22-28 days** | |

---

## Risk Register

| Risk | Impact | Mitigation |
|---|---|---|
| Midnight Indexer not yet available / undocumented | HIGH | Use mock indexer (local GraphQL server returning test data) during development |
| ComplianceRegistry contract not deployed by Dev1 | HIGH | Coordinate weekly with Dev1; use mock contract events |
| GraphQL schema changes mid-development | MEDIUM | Define schema contract upfront; version the GraphQL API |
| Indexer sync latency causes stale dashboard data | MEDIUM | Add "last synced" indicator; configurable polling interval |
| Breaking change to existing frontend during migration | MEDIUM | Feature flag: `USE_INDEXER_DATA=true/false`; gradual rollout |
| Wallet address format changes with Midnight updates | LOW | Abstract wallet address validation behind a utility function |

---

## End-to-End Verification

### Scenario 1: New Company Onboarding
1. Company signs up via dashboard (`/login` -> signup)
2. Company completes onboarding flow (`/dashboard/onboarding`)
3. Company generates API key
4. Company registers wallet address
5. Company sees "Install SDK" instructions
6. **Expected:** Company account created in Supabase, wallet address stored, API key generated

### Scenario 2: SDK Submits First Proof
1. Company installs SDK (`npm install @tracebase/sdk`)
2. SDK generates ZK proof locally and submits to Midnight chain
3. Indexer detects the new contract event
4. Dashboard polling detects first verification
5. **Expected:** Integration status page shows "Connected", verification appears in list

### Scenario 3: Dashboard Displays Verifications
1. Authenticated user navigates to `/dashboard/verifications`
2. Page queries backend proxy -> indexer
3. Table shows all verifications for company's wallet address
4. User clicks a verification row
5. **Expected:** All verifications displayed with correct data; detail view shows full info including explorer link

### Scenario 4: Public Proof Verification
1. External user visits `/proof/{datasetHash}`
2. Page queries indexer for verification by hash
3. Verification badge, details, and Merkle proof displayed
4. User clicks "Verify on Blockchain"
5. **Expected:** Real-time verification status from chain; QR code works; PDF downloads correctly

### Scenario 5: Analytics Dashboard
1. Authenticated user navigates to `/dashboard/analytics`
2. Page queries backend proxy -> indexer for aggregated stats
3. Charts render: verifications over time, by compliance type, pass rate
4. User changes date range filter
5. **Expected:** All charts update with correct data from indexer; no mock data used

### Scenario 6: Wallet Address Update
1. User navigates to `/dashboard/settings/company`
2. User enters new wallet address
3. Backend validates and stores wallet address
4. Dashboard now shows verifications for new wallet
5. **Expected:** Wallet address persisted in Supabase; subsequent queries use new address

### End-to-End Smoke Test Script
```bash
#!/bin/bash
# Run after all services are up

# 1. Start indexer
docker compose -f docker-compose.indexer.yml up -d

# 2. Start backend
cd backend && USE_MOCK_BLOCKCHAIN=true uvicorn main:app --port 8000 &

# 3. Start frontend
cd frontend && npm run dev &

# 4. Wait for services
sleep 10

# 5. Health checks
curl -f http://localhost:8000/health || echo "Backend unhealthy"
curl -f http://localhost:4350/graphql?query={__typename} || echo "Indexer unhealthy"
curl -f http://localhost:5173 || echo "Frontend unhealthy"

# 6. Test indexer proxy endpoint (with demo auth)
curl -H "Authorization: Bearer demo-token" \
     http://localhost:8000/api/v1/indexer/verifications

# 7. Test verification stats
curl -H "Authorization: Bearer demo-token" \
     http://localhost:8000/api/v1/indexer/stats

# 8. Test public proof page
curl http://localhost:5173/proof/0xabc123

echo "Smoke test complete"
```
