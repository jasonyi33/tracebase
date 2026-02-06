# Parallel Development Architecture: Headless AI Compliance Suite

## Executive Summary

Tracebase is a **headless AI compliance suite**. Companies install an NPM SDK ("The Agent") that runs entirely behind their firewall, processes data locally, manages a local proof server via Docker, and submits only zero-knowledge proofs to the Midnight blockchain. The Tracebase Dashboard reads those proofs back from the chain through an indexer. **Data never leaves the customer's infrastructure.**

This document defines the architecture and workflow enabling **dev1** (Smart Contract + SDK Agent) and **dev2** (Dashboard + Indexer + Backend API) to build in parallel. The abstraction boundary is no longer a Python interface inside the backend -- it is the **Midnight blockchain itself**. dev1 writes to the chain via the SDK; dev2 reads from the chain via the indexer.

**Core Principle:** "The SDK is the blockchain interface. The chain is the contract between dev1 and dev2."

---

## Architecture Diagram

```
+-------------------------------------------------------------+
|                        dev1 Territory                        |
|  +--------------------------------------------------------+  |
|  |     Smart Contract (ComplianceRegistry.compact)         |  |
|  |     - Public State: compliance registry                 |  |
|  |     - Circuit logic: verifyDataset, anchorConsent       |  |
|  +--------------------------------------------------------+  |
|  +--------------------------------------------------------+  |
|  |     SDK "Agent" (@tracebase/compliance-sdk)             |  |
|  |     - Proof server management (Docker)                  |  |
|  |     - Headless wallet (seed-based signing)              |  |
|  |     - verifyData(), recordConsent(), batch operations   |  |
|  |     - Merkle tree, hashing, proof generation            |  |
|  |     - Mock mode for dev/testing                         |  |
|  +--------------------------------------------------------+  |
|                              |                                |
|                     Submits ZK proofs only                     |
|                              v                                |
|  =================== MIDNIGHT BLOCKCHAIN ===================  |
|                              |                                |
|                     Indexer reads state                        |
|                              v                                |
|                        dev2 Territory                         |
|  +--------------------------------------------------------+  |
|  |     Indexer (GraphQL) -> watches contract state          |  |
|  +--------------------------------------------------------+  |
|  +--------------------------------------------------------+  |
|  |     Dashboard (React + GraphQL client)                  |  |
|  |     - Verification table (reads from indexer)           |  |
|  |     - Analytics (aggregates from chain)                 |  |
|  |     - Company settings, onboarding                      |  |
|  +--------------------------------------------------------+  |
|  +--------------------------------------------------------+  |
|  |     Backend API (FastAPI - lightweight)                  |  |
|  |     - Company auth, API keys                            |  |
|  |     - Indexer proxy                                     |  |
|  |     - Supabase (company accounts only)                  |  |
|  +--------------------------------------------------------+  |
+-------------------------------------------------------------+
```

### How data flows

1. A company installs `@tracebase/compliance-sdk` via NPM.
2. The SDK spins up a local Midnight proof server (Docker container managed by `dockerode`).
3. When the company calls `sdk.verifyData()` or `sdk.recordConsent()`, the SDK:
   - Hashes the data locally.
   - Builds a Merkle tree of the batch.
   - Generates a ZK proof via the local proof server.
   - Signs and submits the proof to the Midnight blockchain using a headless wallet.
4. **No raw data ever leaves the company's infrastructure.** Only the ZK proof hits the chain.
5. The Tracebase Indexer watches the `ComplianceRegistry` contract for new state changes.
6. The Dashboard queries the Indexer (GraphQL) to display verification status, analytics, and proof pages.

---

## The Abstraction Boundary

### Old model (replaced)

```
Backend Python code
    |
    v
BlockchainServiceInterface (abstract class)
    |
    +--> MockBlockchainService   (dev2 used this)
    +--> MidnightBlockchainService  (dev1 built this)
```

Both implementations lived in the same backend codebase. The boundary was a Python ABC.

### New model

```
Customer Infrastructure              Midnight Blockchain              Tracebase Infrastructure
+---------------------+             +------------------+             +---------------------+
| SDK Agent           | -- ZK proof -->| On-chain state | <-- reads ---| Indexer (GraphQL)  |
| (dev1 builds this)  |             | (dev1 defines)   |             | Dashboard + API     |
+---------------------+             +------------------+             | (dev2 builds this)  |
                                                                     +---------------------+
```

The boundary is the **Midnight blockchain itself** -- specifically, the **ComplianceRegistry contract's Public State schema**. dev1 writes to it via the SDK. dev2 reads from it via the indexer. They never share code at runtime.

---

## The Contract Between dev1 and dev2: Public State Schema

This is the single shared interface that both devs must agree on. Changes require joint sign-off.

The smart contract evolves from the existing `ConsentManager.compact` into `ComplianceRegistry.compact`. The Public State (ledger declarations) defines the on-chain data that the indexer will expose via GraphQL.

```compact
// ComplianceRegistry.compact -- Public State (the shared interface)
// Evolves from the existing ConsentManager.compact

pragma language_version 0.17;

import CompactStandardLibrary;

export ledger nonce: Counter;
export ledger owner_id: Uint<32>;

// Compliance records: key = company wallet address hash, value = Merkle root commitment
export ledger compliance_roots: Map<Bytes<32>, Bytes<32>>;

// Consent anchors: key = consent hash, value = anchor commitment (timestamp + proof metadata)
export ledger consent_anchors: Map<Bytes<32>, Bytes<32>>;

// Dataset verification records: key = dataset hash, value = verification commitment
export ledger dataset_verifications: Map<Bytes<32>, Bytes<32>>;

// Batch metadata: key = batch ID (nonce), value = batch commitment (Merkle root + size + timestamp)
export ledger batch_records: Map<Uint<32>, Bytes<32>>;
```

### What counts as a breaking change

Any modification to the above ledger declarations or to exported circuit signatures is a **breaking change** that requires both devs to coordinate:

- Adding a new `export ledger` field -- requires dev2 to add a new GraphQL query.
- Changing a map key or value type -- requires both dev1 (SDK) and dev2 (indexer/dashboard) updates.
- Modifying an exported circuit's parameter list -- requires SDK update and potentially indexer event parsing changes.

### What does NOT require coordination

- Internal (non-exported) helper circuits in the contract.
- SDK-internal implementation details (proof server management, wallet handling).
- Dashboard UI layout, backend API endpoint signatures.

---

## Development Phases

### Phase A: Weeks 1-8 (dev1 builds contract + SDK, dev2 starts with mock data)

**dev1 focus:** Smart Contract + SDK Agent

| Week | dev1 milestone |
|------|---------------|
| 1-2 | Evolve `ConsentManager.compact` into `ComplianceRegistry.compact`. Add `verifyDataset` and `anchorConsent` circuits. Deploy to testnet. Finalize Public State schema. |
| 3-4 | SDK infrastructure: proof server lifecycle management via `dockerode`, headless wallet using `@midnight-ntwrk/wallet`, seed-based key derivation. |
| 5-6 | Core proving workflow: `verifyData()`, `recordConsent()`, batch anchoring with Merkle tree (port from Python `custom_merkle.py` to TypeScript). |
| 7-8 | Mock mode for SDK (no Docker/wallet needed in tests). SDK packaging, NPM publishing as `@tracebase/compliance-sdk`. Integration tests against testnet. |

**dev2 can start immediately** against mock indexer data:

| Week | dev2 milestone |
|------|---------------|
| 1-4 | Build a mock GraphQL server that returns hardcoded compliance records matching the Public State schema. Use this to develop the Dashboard UI: verification table, analytics, company settings. |
| 5-8 | Refactor backend API: strip out blockchain management code, make it a lightweight dashboard API + indexer proxy. Build company onboarding flow (wallet address registration). |

### Phase B: Weeks 9-12 (integration)

**dev2 focus:** Connect Dashboard to real Indexer

| Week | dev2 milestone |
|------|---------------|
| 9-10 | Set up Midnight Indexer (watches `ComplianceRegistry` contract). Replace mock GraphQL server with real indexer endpoint. Verify dashboard renders real chain data. |
| 11 | Public proof pages that read directly from chain via indexer. Customer integration documentation. |
| 12 | End-to-end testing: SDK submits proof, indexer picks it up, dashboard displays it. Polish and ship. |

**dev1 supports** with SDK bug fixes, contract adjustments, and testnet stability during Phase B.

---

## File Ownership

### dev1 owns

```
contracts/                          # Smart contract source, deployment scripts, ABIs
  ComplianceRegistry.compact        # (evolves from ConsentManager.compact)
  src/
  dist/
  deploy.ts
  deployment.json
  package.json

sdk/src/                            # SDK Agent source code
sdk/tests/                          # SDK unit + integration tests
sdk/examples/                       # Example integrations for customers
sdk/package.json
sdk/tsconfig.json
sdk/rollup.config.js
```

### dev2 owns

```
frontend/                           # React Dashboard
backend/                            # FastAPI lightweight API
docs/                               # Documentation
docker-compose.indexer.yml          # Indexer infrastructure
```

### Shared (requires joint agreement to change)

```
contracts/ComplianceRegistry.compact   # Public State schema (ledger declarations)
```

The contract file is owned by dev1 for implementation, but the **Public State schema** within it is a shared interface. dev1 must not change ledger declarations or exported circuit signatures without dev2 sign-off.

---

## dev1 Detailed Task Breakdown

### Smart Contract (Weeks 1-2)

1. Evolve `ConsentManager.compact` into `ComplianceRegistry.compact`
   - Add `compliance_roots` ledger map (company wallet hash -> Merkle root)
   - Add `dataset_verifications` ledger map
   - Add `batch_records` ledger map
   - Retain `nonce` and `owner_id` from existing contract
2. Implement `verifyDataset` circuit
   - Input: dataset hash, verification proof commitment
   - Writes to `dataset_verifications` ledger
3. Implement `anchorConsent` circuit
   - Input: consent hash, anchor commitment
   - Writes to `consent_anchors` ledger
4. Implement `anchorBatch` circuit
   - Input: Merkle root, batch size, timestamp commitment
   - Writes to `batch_records` ledger
5. Deploy to Midnight testnet, document deployment address in `contracts/deployment.json`
6. Write contract-level tests using Midnight testing framework

### SDK Agent (Weeks 3-8)

**Proof server management (Week 3-4):**

```typescript
// sdk/src/proof-server.ts
import Dockerode from 'dockerode';

export class ProofServerManager {
  private docker: Dockerode;
  private containerId: string | null = null;

  constructor(private config: { imageName: string; port: number }) {
    this.docker = new Dockerode();
  }

  async start(): Promise<void> {
    // Pull image if not present
    // Create and start container
    // Wait for health check (HTTP GET /health)
    // Store containerId for lifecycle management
  }

  async stop(): Promise<void> {
    // Stop and remove container
  }

  async isRunning(): Promise<boolean> {
    // Check container status
  }

  getEndpoint(): string {
    return `http://localhost:${this.config.port}`;
  }
}
```

**Headless wallet (Week 3-4):**

```typescript
// sdk/src/wallet.ts
import { WalletBuilder } from '@midnight-ntwrk/wallet';

export class HeadlessWallet {
  private wallet: MidnightWallet;

  constructor(private seed: string) {
    // Derive keys from seed
    // No browser extension, no user interaction
  }

  async sign(transaction: UnsignedTransaction): Promise<SignedTransaction> {
    // Sign with derived private key
  }

  getAddress(): string {
    // Return wallet address for contract interactions
  }
}
```

**Core SDK interface (Week 5-6):**

```typescript
// sdk/src/compliance-sdk.ts

export interface ComplianceSDKConfig {
  seed: string;                      // Wallet seed (company provides)
  contractAddress: string;           // ComplianceRegistry deployment address
  networkId: string;                 // 'testnet' | 'mainnet'
  proofServerImage?: string;         // Docker image override
  proofServerPort?: number;          // Default: 6300
  mockMode?: boolean;                // Skip Docker + wallet for testing
}

export class ComplianceSDK {
  private proofServer: ProofServerManager;
  private wallet: HeadlessWallet;
  private merkleTree: MerkleTree;

  constructor(config: ComplianceSDKConfig) {
    if (config.mockMode) {
      // Wire up mock implementations -- no Docker, no wallet
    } else {
      this.proofServer = new ProofServerManager({ ... });
      this.wallet = new HeadlessWallet(config.seed);
    }
    this.merkleTree = new MerkleTree();
  }

  async initialize(): Promise<void> {
    // Start proof server (Docker container)
    // Connect wallet to network
    // Verify contract is deployed and accessible
  }

  async verifyData(params: {
    datasetHash: string;
    records: DataRecord[];
  }): Promise<VerificationResult> {
    // 1. Hash each record locally
    // 2. Build Merkle tree
    // 3. Generate ZK proof via local proof server
    // 4. Submit proof to ComplianceRegistry.verifyDataset
    // 5. Return { txId, merkleRoot, proofs[] }
  }

  async recordConsent(params: {
    consentId: string;
    userId: string;
    purposes: string[];
    policyId: string;
  }): Promise<ConsentAnchorResult> {
    // 1. Hash consent data locally
    // 2. Generate commitment
    // 3. Submit to ComplianceRegistry.anchorConsent
    // 4. Return { txId, consentHash, anchoredAt }
  }

  async anchorBatch(params: {
    records: { id: string; hash: string }[];
  }): Promise<BatchAnchorResult> {
    // 1. Build Merkle tree from record hashes
    // 2. Generate ZK proof for batch
    // 3. Submit Merkle root to ComplianceRegistry.anchorBatch
    // 4. Return { txId, merkleRoot, batchSize, proofs[] }
  }

  async shutdown(): Promise<void> {
    // Stop proof server container
    // Clean up resources
  }
}
```

**Merkle tree -- TypeScript port (Week 5-6):**

```typescript
// sdk/src/merkle-tree.ts
// Port from backend/app/services/custom_merkle.py

import { createHash } from 'crypto';

export class MerkleTree {
  private leaves: string[] = [];
  private layers: string[][] = [];

  addLeaf(data: string): number {
    const hash = createHash('sha256').update(data).digest('hex');
    this.leaves.push(hash);
    return this.leaves.length - 1;
  }

  buildTree(): string {
    // Build layers bottom-up, pairing and hashing siblings
    // Return Merkle root
  }

  getProof(leafIndex: number): string[] {
    // Return array of sibling hashes from leaf to root
  }

  static verifyProof(leaf: string, proof: string[], root: string): boolean {
    // Recompute root from leaf + proof, compare to expected root
  }

  getRoot(): string {
    return this.layers[this.layers.length - 1][0];
  }
}
```

**Mock mode for testing (Week 7):**

```typescript
// sdk/src/mock-mode.ts

export class MockProofServer implements ProofServerLike {
  async start(): Promise<void> { /* no-op */ }
  async stop(): Promise<void> { /* no-op */ }
  async isRunning(): Promise<boolean> { return true; }
  getEndpoint(): string { return 'mock://proof-server'; }
}

export class MockWallet implements WalletLike {
  async sign(tx: any): Promise<any> {
    return { ...tx, signature: 'mock-signature-' + Date.now() };
  }
  getAddress(): string { return 'mock-wallet-address-0x0000'; }
}
```

**NPM packaging and publishing (Week 8):**

- Package name: `@tracebase/compliance-sdk`
- Exports: `ComplianceSDK`, `MerkleTree`, types
- Build targets: ESM + CJS + TypeScript declarations
- `examples/` directory with quickstart integration

---

## dev2 Detailed Task Breakdown

### Mock Indexer for Early Development (Weeks 1-4)

Before the real indexer exists, dev2 builds a lightweight mock GraphQL server:

```typescript
// tools/mock-indexer/server.ts
import { createServer } from 'http';
import { createSchema, createYoga } from 'graphql-yoga';

const schema = createSchema({
  typeDefs: `
    type ComplianceRoot {
      companyWallet: String!
      merkleRoot: String!
      timestamp: String!
      transactionHash: String!
      blockNumber: Int!
    }

    type ConsentAnchor {
      consentHash: String!
      anchorCommitment: String!
      transactionHash: String!
      blockNumber: Int!
      timestamp: String!
    }

    type BatchRecord {
      batchId: Int!
      merkleRoot: String!
      batchSize: Int!
      timestamp: String!
      transactionHash: String!
    }

    type DatasetVerification {
      datasetHash: String!
      verificationCommitment: String!
      transactionHash: String!
      blockNumber: Int!
      timestamp: String!
    }

    type Query {
      complianceRoots(companyWallet: String!): [ComplianceRoot!]!
      consentAnchors(companyWallet: String!, first: Int, skip: Int): [ConsentAnchor!]!
      batchRecords(batchId: Int): [BatchRecord!]!
      datasetVerifications(datasetHash: String!): [DatasetVerification!]!
    }
  `,
  resolvers: {
    Query: {
      complianceRoots: () => mockComplianceRoots,
      consentAnchors: (_, { first, skip }) => mockConsentAnchors.slice(skip || 0, (skip || 0) + (first || 10)),
      batchRecords: () => mockBatchRecords,
      datasetVerifications: () => mockDatasetVerifications,
    },
  },
});

// Serves mock GraphQL at http://localhost:4000/graphql
const yoga = createYoga({ schema });
const server = createServer(yoga);
server.listen(4000);
```

This mock server returns data matching the Public State schema. When the real indexer is ready, dev2 only changes the URL -- no query or component changes needed.

### Indexer Setup (Weeks 9-10)

```yaml
# docker-compose.indexer.yml

version: '3.8'

services:
  midnight-indexer:
    image: midnight/indexer:latest
    ports:
      - "4000:4000"       # GraphQL API
    environment:
      - MIDNIGHT_NODE_URL=https://rpc.testnet.midnight.network
      - WATCHED_CONTRACT=<ComplianceRegistry deployment address>
      - GRAPHQL_PORT=4000
    volumes:
      - indexer-data:/data

volumes:
  indexer-data:
```

**GraphQL queries the Dashboard will use:**

```graphql
# Fetch all compliance records for a company
query CompanyCompliance($walletAddress: String!) {
  complianceRoots(where: { companyWallet: $walletAddress }) {
    merkleRoot
    timestamp
    transactionHash
    blockNumber
  }
}

# Fetch consent anchors with pagination
query ConsentAnchors($companyWallet: String!, $first: Int, $skip: Int) {
  consentAnchors(
    where: { companyWallet: $companyWallet }
    first: $first
    skip: $skip
    orderBy: timestamp
    orderDirection: desc
  ) {
    consentHash
    anchorCommitment
    transactionHash
    blockNumber
    timestamp
  }
}

# Fetch batch records
query BatchRecords($batchId: Int) {
  batchRecords(where: { batchId: $batchId }) {
    merkleRoot
    batchSize
    timestamp
    transactionHash
  }
}

# Fetch dataset verification
query DatasetVerification($datasetHash: String!) {
  datasetVerifications(where: { datasetHash: $datasetHash }) {
    verificationCommitment
    transactionHash
    blockNumber
    timestamp
  }
}
```

### Dashboard Refactor (Weeks 9-11)

**Old data flow (remove):**

```
Dashboard -> Backend API -> Supabase DB -> (blockchain data cached in DB)
```

**New data flow:**

```
Dashboard -> GraphQL Client -> Indexer -> Midnight Blockchain  (compliance data)
Dashboard -> Backend API -> Supabase  (company accounts, auth, settings only)
```

The Dashboard will use two data sources:
1. **Indexer (GraphQL):** All compliance/verification/consent data displayed in tables and analytics.
2. **Backend API (REST):** Company authentication, API key management, settings, onboarding.

```typescript
// frontend/src/services/indexer-client.ts
import { GraphQLClient, gql } from 'graphql-request';

const INDEXER_URL = import.meta.env.VITE_INDEXER_URL || 'http://localhost:4000/graphql';

const client = new GraphQLClient(INDEXER_URL);

export async function fetchComplianceRoots(walletAddress: string) {
  return client.request(gql`
    query ($walletAddress: String!) {
      complianceRoots(where: { companyWallet: $walletAddress }) {
        merkleRoot
        timestamp
        transactionHash
        blockNumber
      }
    }
  `, { walletAddress });
}

export async function fetchConsentAnchors(
  walletAddress: string,
  page: number,
  pageSize: number
) {
  return client.request(gql`
    query ($walletAddress: String!, $first: Int, $skip: Int) {
      consentAnchors(
        where: { companyWallet: $walletAddress }
        first: $first
        skip: $skip
        orderBy: timestamp
        orderDirection: desc
      ) {
        consentHash
        anchorCommitment
        transactionHash
        blockNumber
        timestamp
      }
    }
  `, { walletAddress, first: pageSize, skip: page * pageSize });
}
```

### Backend API Refactor (Weeks 9-11)

The backend becomes lightweight. It no longer manages blockchain interactions.

**What stays:**
- Company authentication (Supabase Auth)
- API key management (generate, revoke, list)
- Company settings (wallet address, notification preferences)
- Indexer proxy (optional, for CORS or caching)

**What gets removed or simplified:**
- `BlockchainServiceInterface`, `MockBlockchainService`, `MidnightBlockchainService` -- all deleted from backend
- `consent_service.py` blockchain anchoring logic -- removed (the SDK handles this now)
- `USE_MOCK_BLOCKCHAIN` feature flag -- no longer needed in backend
- Batch anchoring cron job -- removed (SDK handles batching)

**Indexer proxy endpoint (optional):**

```python
# backend/app/api/v1/endpoints/indexer.py

from fastapi import APIRouter, Depends
import httpx

router = APIRouter()

INDEXER_URL = "http://localhost:4000/graphql"

@router.post("/graphql")
async def proxy_indexer(query: dict, api_key: str = Depends(get_api_key)):
    """
    Proxy GraphQL queries to the indexer.
    Adds authentication and rate limiting on top of raw indexer access.
    """
    async with httpx.AsyncClient() as client:
        response = await client.post(INDEXER_URL, json=query)
        return response.json()
```

### Company Onboarding Flow (Week 11)

New onboarding requires the company to register their wallet address:

1. Company signs up via Tracebase Dashboard (Supabase Auth).
2. Company generates a wallet seed using the SDK CLI: `npx @tracebase/compliance-sdk generate-wallet`.
3. Company enters their wallet address in the Dashboard settings page.
4. Backend stores the wallet address in Supabase (associated with company account).
5. Indexer uses the wallet address to filter on-chain records for that company.

### Public Proof Pages (Week 11)

```typescript
// frontend/src/pages/PublicProof.tsx
// Reads directly from chain via indexer -- no backend auth required

export function PublicProofPage({ consentHash }: { consentHash: string }) {
  const { data, isLoading } = useQuery(
    ['proof', consentHash],
    () => fetchConsentAnchor(consentHash)  // GraphQL query to indexer
  );

  if (isLoading) return <Loading />;
  if (!data) return <NotFound />;

  return (
    <ProofDisplay
      consentHash={data.consentHash}
      transactionHash={data.transactionHash}
      blockNumber={data.blockNumber}
      timestamp={data.timestamp}
      explorerUrl={`https://explorer.midnight.network/tx/${data.transactionHash}`}
    />
  );
}
```

### Customer Integration Documentation (Week 12)

```markdown
## Quickstart: Integrating @tracebase/compliance-sdk

### 1. Install
npm install @tracebase/compliance-sdk

### 2. Generate a wallet
npx @tracebase/compliance-sdk generate-wallet
# Output: seed phrase + wallet address
# Store the seed securely. Register the address in your Tracebase Dashboard.

### 3. Initialize the SDK
const sdk = new ComplianceSDK({
  seed: process.env.TRACEBASE_WALLET_SEED,
  contractAddress: '0x...',
  networkId: 'testnet',
});
await sdk.initialize();  // Starts local proof server (Docker required)

### 4. Verify a dataset
const result = await sdk.verifyData({
  datasetHash: 'sha256-of-your-dataset',
  records: [...],
});
console.log(result.txId);  // On-chain transaction hash

### 5. View results in Dashboard
# Log in to dashboard.tracebase.io
# Navigate to Verifications -- your record appears within ~60 seconds
```

---

## CI/CD Pipeline

### SDK Tests (dev1)

```yaml
# .github/workflows/sdk-tests.yml

name: SDK Tests (dev1)

on:
  push:
    paths:
      - 'sdk/**'
      - 'contracts/**'
    branches: [main, 'dev1/**']
  pull_request:
    paths:
      - 'sdk/**'
      - 'contracts/**'

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install SDK dependencies
        run: cd sdk && npm ci

      - name: Run SDK unit tests (mock mode)
        run: cd sdk && npm test

      - name: Build SDK
        run: cd sdk && npm run build

  contract-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install contract dependencies
        run: cd contracts && npm ci

      - name: Compile contract
        run: cd contracts && npm run build

      - name: Run contract tests
        run: cd contracts && npm test

  testnet-integration:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    needs: [unit-tests, contract-tests]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install SDK dependencies
        run: cd sdk && npm ci

      - name: Run testnet integration tests
        env:
          MIDNIGHT_NETWORK: testnet
          MIDNIGHT_SEED: ${{ secrets.TESTNET_WALLET_SEED }}
          CONTRACT_ADDRESS: ${{ secrets.TESTNET_CONTRACT_ADDRESS }}
        run: cd sdk && npm run test:integration
```

### Dashboard Tests (dev2)

```yaml
# .github/workflows/dashboard-tests.yml

name: Dashboard Tests (dev2)

on:
  push:
    paths:
      - 'frontend/**'
      - 'backend/**'
    branches: [main, 'dev2/**']
  pull_request:
    paths:
      - 'frontend/**'
      - 'backend/**'

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install backend dependencies
        run: cd backend && pip install -r requirements.txt && pip install pytest pytest-asyncio

      - name: Run backend tests
        env:
          ENVIRONMENT: test
          ALLOW_DEMO_AUTH: "true"
        run: cd backend && pytest tests/ -v

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install frontend dependencies
        run: cd frontend && npm ci

      - name: Run frontend tests
        run: cd frontend && npm test

      - name: Build frontend
        run: cd frontend && npm run build

  indexer-integration:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    needs: [backend-tests, frontend-tests]
    services:
      indexer:
        image: midnight/indexer:latest
        ports:
          - 4000:4000
        env:
          MIDNIGHT_NODE_URL: ${{ secrets.MIDNIGHT_TESTNET_RPC }}
          WATCHED_CONTRACT: ${{ secrets.TESTNET_CONTRACT_ADDRESS }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install frontend dependencies
        run: cd frontend && npm ci

      - name: Run indexer integration tests
        env:
          VITE_INDEXER_URL: http://localhost:4000/graphql
        run: cd frontend && npm run test:integration
```

### Key CI/CD Principles

1. **SDK and Dashboard tests run independently.** Neither blocks the other.
2. **SDK unit tests use mock mode** (no Docker, no wallet, no chain). Fast and deterministic.
3. **Contract compilation is tested on every push** to `contracts/`.
4. **Testnet integration runs only on main** to avoid burning testnet resources on feature branches.
5. **dev1 and dev2 pipelines trigger on different file paths** -- no wasted CI minutes.

---

## Branching Strategy

```
main (production-ready at all times)
  |
  +-- dev1/contract-v2          (ComplianceRegistry evolution)
  +-- dev1/sdk-proof-server     (Docker proof server management)
  +-- dev1/sdk-wallet           (headless wallet)
  +-- dev1/sdk-core             (verifyData, recordConsent, batch)
  +-- dev1/sdk-merkle           (TypeScript Merkle tree port)
  +-- dev1/sdk-mock-mode        (mock mode for testing)
  +-- dev1/sdk-publish          (NPM packaging)
  |
  +-- dev2/mock-indexer         (mock GraphQL server for early dev)
  +-- dev2/dashboard-refactor   (switch data source to indexer)
  +-- dev2/backend-slim         (strip blockchain code from backend)
  +-- dev2/indexer-setup        (real indexer deployment)
  +-- dev2/public-proofs        (public proof pages)
  +-- dev2/onboarding           (wallet address registration)
```

### Rules

1. **Both devs merge to main via short-lived branches.** No long-lived feature branches.
2. **dev1 can merge SDK code to main early** using mock mode (no Docker dependency for CI).
3. **dev2 starts with a mock indexer** and swaps in the real one when ready.
4. **main always works.** SDK in mock mode, Dashboard against mock or real indexer.
5. **Contract schema changes go through a PR that both devs review.**

---

## Communication Protocol

### Async Updates (Slack/Discord -- daily)

**dev1 format:**
- "Deployed ComplianceRegistry v2 to testnet. Address: 0xabc... Circuits: verifyDataset, anchorConsent, anchorBatch."
- "SDK proof server management working locally. Docker image: ghcr.io/tracebase/proof-server:0.1.0"
- "Proposing new ledger field: `revocation_records`. See GitHub issue #xyz."

**dev2 format:**
- "Mock indexer returning hardcoded data for all 4 query types. Dashboard renders verification table."
- "Backend stripped of blockchain code. Remaining endpoints: auth, api-keys, settings, indexer-proxy, onboarding, health."
- "Need final Public State schema to finalize mock indexer response shapes."

### Weekly Sync (30 minutes)

1. **Schema checkpoint:** "Is the Public State schema locked? Any proposed changes?"
2. **Integration readiness:** "Can dev2 start testing against real indexer yet?"
3. **Blockers:** "Is the proof server Docker image published? Is the contract deployed?"
4. **Timeline:** "Are we on track for Phase B integration in Week 9?"

### Schema Change Protocol

When either dev needs to change the Public State schema:

1. Open a GitHub issue titled `[Schema Change] <description>`.
2. Include: what changes, why, and the impact on the other dev's work.
3. Both devs comment with approval or concerns.
4. dev1 implements the change in the contract.
5. dev2 updates mock indexer responses and GraphQL queries.
6. Both merge their changes before moving on.

---

## Development Environment Setup

### dev1 Setup

```bash
# Clone and install
git clone git@github.com:tracebase/tracebase.git
cd tracebase

# Contract development
cd contracts
npm install
# Edit ComplianceRegistry.compact
npm run build     # Compile contract
npm run test      # Run contract tests
npm run deploy    # Deploy to testnet (requires MIDNIGHT_SEED env var)

# SDK development
cd ../sdk
npm install
npm test          # Runs in mock mode by default -- no Docker needed

# For integration testing (requires Docker + testnet wallet)
export MIDNIGHT_NETWORK=testnet
export MIDNIGHT_SEED="your-testnet-wallet-seed"
export CONTRACT_ADDRESS="0x..."
npm run test:integration
```

### dev2 Setup

```bash
# Clone and install
git clone git@github.com:tracebase/tracebase.git
cd tracebase

# Backend
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env: set ALLOW_DEMO_AUTH=true, ENVIRONMENT=development
uvicorn main:app --reload

# Frontend
cd ../frontend
npm install
# Set VITE_INDEXER_URL to mock indexer or real indexer
npm run dev

# Mock indexer (for early development before real indexer is ready)
cd ../tools/mock-indexer
npm install
npm start   # Serves mock GraphQL at http://localhost:4000/graphql
```

---

## Error Recovery

### Scenario 1: SDK development takes longer than 8 weeks

**Impact:** dev2 cannot test against real chain data in Week 9.

**Mitigation:** dev2 continues with mock indexer indefinitely. The mock indexer faithfully represents the agreed Public State schema. When the SDK is ready, the only change is swapping the indexer endpoint URL -- no code changes needed in the Dashboard or backend.

### Scenario 2: Public State schema needs to change mid-development

**Process:**
1. dev1 proposes the change via GitHub issue.
2. Both devs assess impact. dev2 checks mock indexer and GraphQL queries. dev1 checks SDK and contract.
3. If agreed: dev1 updates contract, dev2 updates mock indexer and queries.
4. Changes are additive whenever possible (new fields, not modified fields) to avoid breaking existing work.

### Scenario 3: Midnight testnet is unstable during integration

**Mitigation:**
- SDK has mock mode. dev1 can develop and test locally without testnet.
- dev2's mock indexer is completely independent of testnet.
- Integration testing waits for testnet stability. This only affects the final end-to-end validation, not day-to-day development velocity.

### Scenario 4: Proof server Docker image is large or slow to start

**Mitigation:**
- SDK `initialize()` method starts the proof server asynchronously. First call may be slow; subsequent calls reuse the running container.
- SDK documentation includes a "warm-up" pattern for production deployments (start proof server on app boot, not on first request).
- All CI tests use mock mode (no Docker required).

---

## Success Criteria

### After Week 8 (Phase A complete)

dev1 has delivered:
- `ComplianceRegistry.compact` deployed to testnet with all circuits functional (verifyDataset, anchorConsent, anchorBatch).
- `@tracebase/compliance-sdk` published to NPM with mock mode.
- SDK can `verifyData()`, `recordConsent()`, and `anchorBatch()` against testnet.
- Merkle tree ported to TypeScript with full test coverage.
- Mock mode allows all SDK methods to run without Docker or wallet.

dev2 has delivered:
- Dashboard UI complete, rendering data from mock indexer.
- Backend API slimmed down to: auth, API keys, settings, indexer proxy.
- Mock indexer faithfully represents the Public State schema.
- Company onboarding flow (wallet address registration) functional.

### After Week 12 (Phase B complete)

- Real Midnight Indexer running, watching `ComplianceRegistry` contract.
- Dashboard connected to real indexer. Verification table shows real chain data.
- Public proof pages work end-to-end: SDK submits proof, indexer picks it up, page displays it.
- Company can install SDK, run `initialize()`, call `verifyData()`, and see results in Dashboard.
- Backend no longer contains any blockchain service code (`BlockchainServiceInterface`, `MockBlockchainService`, `MidnightBlockchainService` all removed).
- `USE_MOCK_BLOCKCHAIN` flag removed from codebase entirely.

### Integration health check

The final end-to-end test validates the complete flow:

```typescript
// 1. Company installs SDK
// npm install @tracebase/compliance-sdk

// 2. Company initializes SDK
import { ComplianceSDK } from '@tracebase/compliance-sdk';

const sdk = new ComplianceSDK({
  seed: 'test-seed-phrase-here',
  contractAddress: '0x...',
  networkId: 'testnet',
});
await sdk.initialize();

// 3. Company submits a verification
const result = await sdk.verifyData({
  datasetHash: 'abc123',
  records: [{ id: '1', data: 'sample' }],
});
console.log(result.txId);  // Real transaction hash on Midnight

// 4. Dashboard shows the verification
// Navigate to Dashboard -> Verifications table
// The record with result.txId appears within 60 seconds

// 5. Public proof page works
// Navigate to /proof/<consentHash>
// Page shows transaction hash, block number, timestamp, explorer link

// 6. Cleanup
await sdk.shutdown();
```

---

## Next Steps

1. **dev1:** Begin evolving `ConsentManager.compact` into `ComplianceRegistry.compact`. Finalize and share the Public State schema for dev2 review.
2. **dev2:** Build the mock indexer server. Start Dashboard refactor to consume GraphQL data.
3. **Joint session (1 hour):** Review and lock the Public State schema. Both devs sign off.
4. **Weekly syncs:** Every Monday to align on schema stability and integration readiness.
