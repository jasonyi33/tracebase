# Product Requirements Document: Tracebase - AI Data Compliance Suite

**Document Version:** 3.0
**Date:** February 6, 2026
**Last Updated:** Architectural pivot to Headless AI Compliance Suite with SDK-managed local proof generation
**File Location:** `/tasks/0001-prd-tracebase-mvp.md`

> **Strategic Shift (v3.0):** This PRD has been restructured around a **Headless AI Compliance Suite** architecture. The core change: instead of Tracebase hosting all blockchain infrastructure as a SaaS, companies install a Node.js SDK ("The Agent") that automates a local Proof Server, processes data entirely behind the customer's firewall, and submits only ZK-proofs to the Midnight blockchain. The Tracebase Dashboard reads these proofs from the chain via an indexer — it never touches raw data. This ensures **complete data sovereignty** while providing **public verifiability**.

---

## 1. Introduction/Overview

### Problem Statement
AI companies collect vast amounts of user data for training models and product improvement, but lack a standardized, verifiable way to prove that data was ethically and legally obtained. When these companies want to monetize their datasets through data marketplaces, buyers have no reliable method to verify consent provenance, creating legal liability and trust issues on both sides.

Current solutions (OneTrust, DataGrail) focus on website cookie consent and are not designed for AI data pipelines, training datasets, or data marketplace transactions.

### Solution
Tracebase provides a **Headless AI Compliance Suite** — an NPM package (`@tracebase/compliance-sdk`) that companies install in their infrastructure to:
1. **Process data locally** — the SDK runs compliance checks (PII scanning, bias detection, lineage tracking) entirely behind the customer's firewall
2. **Generate ZK-proofs locally** — the SDK manages a local Proof Server (Docker container or embedded binary) that creates zero-knowledge proofs of compliance without exposing raw data
3. **Submit proofs to Midnight blockchain** — only cryptographic proofs leave the customer's environment, anchored immutably on-chain via a headless wallet
4. **Dashboard reads from chain** — the Tracebase Dashboard reads proof status from the blockchain via an indexer, providing real-time compliance visibility without ever touching raw data

The key architectural principle: **data never leaves the customer's infrastructure**. The SDK ("The Agent") orchestrates everything locally — proof server lifecycle, wallet management, compliance verification, and blockchain submission. Tracebase provides the smart contracts, the SDK, and the dashboard.

Think of it as "compliance infrastructure as code" — developers install the SDK, add a wallet seed to their `.env`, and run compliance checks in their CI/CD pipeline. The dashboard updates automatically from the chain.

### Core Value Proposition
- **For AI Startups:** Run compliance checks in their own pipeline, get blockchain-verified proof without exposing data to any third party
- **For Data Marketplaces:** Verify dataset compliance by reading proofs directly from the blockchain — no trust required
- **Data Sovereignty:** Raw data never leaves the customer's firewall. Only ZK-proofs are submitted to the chain.
- **Network Effect:** More companies using Tracebase SDK = more verified datasets on-chain = more valuable compliance network

---

## 2. Goals

### Primary Goals (4-Week MVP)
1. Enable AI startups to collect granular user consent (purposes + data types) with blockchain-anchored proof in <10 minutes integration time
2. Enable data marketplaces to verify consent coverage of any dataset via API in <5 minutes
3. Provide CCPA and FTC-compliant consent collection infrastructure
4. Achieve 3-5 beta customer integrations (mix of AI startups and marketplaces)
5. Demonstrate complete two-sided marketplace flow: startup collects → marketplace verifies

### Secondary Goals (Post-MVP)
- Multi-language SDK support (Python, Swift, Kotlin)
- Webhook integrations with data platforms (Snowflake, Databricks)
- Audit report generation (PDF exports)
- Enterprise features (SSO, team management, private blockchain nodes)

### Advanced Goals (EU AI Act Compliance - Phase 2+)
1. **Data Passport with Selective Disclosure**: Enable AI data traders to prove dataset compliance (copyright clearance, bias checks) without revealing proprietary information using Midnight's zero-knowledge proofs
2. **GDPR-Native Consent Engine**: Implement dual-state architecture separating PII (Private State) from verification proofs (Public State) to satisfy GDPR Article 17 "Right to be Forgotten" while maintaining immutable audit trails
3. **Toxic-Data-Free KYC**: Accept reusable ZK-identity proofs from trusted providers, allowing users to prove age/residency/business-license without uploading documents to our platform
4. **Forensic Audit Trails**: Auto-log all dataset modifications (cleaning, merging, training) with tamper-evident blockchain anchors to satisfy EU AI Act Article 12 logging requirements
5. **Compliance Oracle**: Real-time monitoring of regulatory updates (EU AI Act high-risk classifications, copyright TDM opt-outs) with automatic dataset compliance status updates
6. **Copyright Transparency (Article 53)**: Track and prove text-and-data-mining opt-out compliance for training datasets, creating legal-grade evidence for copyright litigation defense

---

## 2A. Strategic Positioning: The "Truth Layer" for AI Data

### Market Opportunity
The EU AI Act creates a $50B+ compliance market by mandating verifiable data governance for General Purpose AI models. Current solutions (OneTrust, Credo AI) offer administrative logging but lack **cryptographic non-repudiation**—the ability to prove, mathematically, that logs haven't been tampered with. This creates a market gap for "forensic-grade" compliance infrastructure.

### Why Midnight Blockchain
Midnight's architecture is uniquely suited for compliance verification:

**The "Privacy Trilemma" Solution:**
- **Traditional Databases**: Fast and cheap but mutable (admins can alter logs)
- **Public Blockchains**: Immutable but expose private data (GDPR-incompatible)
- **Midnight's Dual-State**: Immutable proofs (Public State) + private data (local Private State) = verifiable + compliant

**Key Technical Differentiators:**
1. **Rational Privacy**: Prove properties of data (e.g., "age > 18", "bias score < 0.2") without revealing the data itself using zk-SNARKs
2. **Selective Disclosure**: Data traders can answer buyer questions ("Is this EU-compliant?") with cryptographic proofs instead of exposing contracts
3. **GDPR Compatibility**: Private State deletion satisfies "Right to be Forgotten" while Public State proofs remain as anonymized audit evidence
4. **Developer Velocity**: Compact language (TypeScript-based) allows rapid development of compliance modules without specialized ZK expertise
5. **Predictable Costs**: DUST/NIGHT dual-token model enables SaaS-style subscriptions without crypto volatility exposure

### Competitive Moats

**vs. Centralized Competitors (OneTrust):**
- **Non-Repudiation**: Our blockchain proofs serve as independent mathematical evidence that cannot be forged or retroactively altered by platform admins—OneTrust relies on "trust us"
- **Marketplace Network Effect**: Two-sided platform (data providers + buyers) creates winner-take-all dynamics

**vs. Alternative Blockchains (Oasis, Secret Network):**
- **ZK > TEE**: Midnight's zero-knowledge proofs provide stronger guarantees than Trusted Execution Environments (vulnerable to side-channel attacks like Spectre/Meltdown)
- **Compliance-Native**: Midnight's architecture treats privacy as first-class primitive, not an add-on

**vs. No Blockchain:**
- **Verifiability**: Mathematical proof of compliance vs. "database says so"
- **Decentralized Trust**: No single point of failure or "God mode" administrator risk

---

## 3. User Stories

### For AI Startup Developers
1. **As a developer building a chatbot**, I want to add consent collection to my app in <10 minutes so that I can prove my training data has user consent
2. **As a developer**, I want users to provide granular consent (e.g., consent to "ML training" but not "marketing") so that I comply with CCPA requirements
3. **As a developer**, I want blockchain-anchored proof of each consent event so that I can show data marketplaces my dataset is verified
4. **As a developer**, I want to revoke consent when a user requests data deletion so that I comply with CCPA "Right to Delete"
5. **As a developer**, I want a dashboard to view all consent events and export reports so that I can respond to audits

### For Data Marketplace Operators
1. **As a marketplace operator**, I want to verify consent coverage of a dataset before listing it so that I reduce legal liability
2. **As a marketplace operator**, I want to see granular breakdown (which purposes and data types have consent) so that I can properly categorize datasets
3. **As a marketplace operator**, I want to check for revocations so that I know if consent was withdrawn after dataset creation
4. **As a marketplace operator**, I want API access for automated verification so that I can integrate into our listing pipeline
5. **As a marketplace operator**, I want public proof URLs so that I can show buyers that datasets are verified

### For End Users (Consent Givers)
1. **As a user of an AI app**, I want to understand what data is being collected and why so that I can make informed decisions
2. **As a user**, I want to consent to some uses (e.g., product improvement) but not others (e.g., data sales) so that I maintain control
3. **As a user**, I want to revoke my consent at any time so that I exercise my CCPA rights
4. **As a user**, I want proof that my consent choice was recorded so that I trust the system

### For Compliance Officers
1. **As a compliance officer**, I want to see all consent events with timestamps and blockchain proofs so that I can respond to regulatory audits
2. **As a compliance officer**, I want to track revocation history so that I can prove we honored user deletion requests
3. **As a compliance officer**, I want to manage policy versions so that I can show policy evolution over time

---

## 4. Functional Requirements

### 4.1 The Headless SDK ("The Agent")

#### 4.1.1 SDK Package - Core Architecture
**FR-1:** The system MUST provide an NPM package installable via:
```bash
npm install @tracebase/compliance-sdk
```

**FR-2:** The SDK MUST support initialization that automatically manages local infrastructure:
```javascript
import { Tracebase } from '@tracebase/compliance-sdk';

const tb = await Tracebase.init({
  // Headless wallet - seed from env var, no browser wallet needed
  seed: process.env.MIDNIGHT_SEED,
  network: 'testnet', // or 'mainnet'
  // Proof server management
  proofServer: {
    mode: 'docker', // 'docker' | 'binary' | 'external'
    port: 6300,
    autoStart: true // SDK manages lifecycle
  }
});
```

**FR-2a:** On `init()`, the SDK MUST:
1. Check for Docker availability (if mode='docker')
2. Pull and start the `midnightnetwork/proof-server` container on the configured port
3. Build a headless wallet from the seed phrase using `@midnight-ntwrk/wallet`
4. Connect to the Midnight network (testnet or mainnet)
5. Load the compiled ComplianceRegistry contract artifacts (bundled in SDK)

**FR-2b:** The SDK MUST support an alternative `binary` mode that spawns the proof server as a background process (extracted from SDK package), for environments where Docker is unavailable.

**FR-3:** The SDK MUST provide a `verifyData()` method for the primary compliance workflow:
```javascript
const result = await tb.verifyData({
  datasetPath: './data/training-set.csv',
  checks: ['pii_scan', 'bias_detection', 'lineage_tracking'],
  threshold: 0.8, // compliance threshold
  metadata: { purpose: 'ml_training', retention: '2_years' }
});
// Returns:
// {
//   datasetHash: 'sha256...',
//   status: 'verified', // or 'failed'
//   blockchainTxId: 'midnight-tx-...',
//   proofHash: '0x...',
//   timestamp: 'ISO-8601',
//   checks: { pii_scan: 'pass', bias_detection: 'pass', lineage: 'tracked' }
// }
```

**FR-3a:** The `verifyData()` workflow MUST:
1. **Ingest** — Read the customer's local file/dataset
2. **Compute** — Run compliance checks locally (PII scan, bias detection) to generate the "Witness" (private input)
3. **Connect** — Connect to the local Proof Server (started during init)
4. **Prove** — Call the ComplianceRegistry contract function, letting the Proof Server generate the ZKP
5. **Submit** — Sign and broadcast the transaction via the headless wallet

**FR-4:** The SDK MUST also provide consent-specific methods for backward compatibility:
```javascript
// Record consent (generates proof and anchors to chain)
const consent = await tb.recordConsent({
  userId: 'user-123',
  purposes: ['ml_training', 'analytics'],
  dataTypes: ['chat_messages'],
  retentionPeriod: '2_years'
});
// Returns: { consentId, proofHash, blockchainTxId, timestamp, status }

// Revoke consent
await tb.revokeConsent(consentId, 'user_request');

// Batch revoke (CCPA Right to Delete)
await tb.revokeUserConsents(userId, 'account_deletion');
```

**FR-5:** The SDK MUST handle proof server lifecycle gracefully:
- Auto-start on `init()`, auto-stop on `shutdown()`
- Health checks with retry logic
- Graceful degradation if proof server is unavailable (queue operations)
- Cleanup Docker containers on process exit

**FR-6:** The SDK MUST expose a `shutdown()` method that stops the proof server and closes connections:
```javascript
await tb.shutdown(); // Stops proof server container, closes wallet
```

#### 4.1.2 Headless Wallet Implementation

**FR-7:** The SDK MUST implement a headless wallet for server-to-server signing:
```javascript
// Wallet is built from seed phrase stored in environment variables
// No browser wallet, no MetaMask, no user interaction needed
import { WalletBuilder } from '@midnight-ntwrk/wallet';
const wallet = await WalletBuilder.buildFromSeed(
  process.env.MIDNIGHT_SEED,
  httpProvider
);
```

**FR-8:** The headless wallet MUST:
- Support Midnight transaction signing without user interaction
- Read seed phrase from environment variables (never hardcoded)
- Support both testnet and mainnet configurations
- Handle nonce management automatically
- Support concurrent transaction submission with proper sequencing

**FR-9:** The SDK MUST provide wallet utilities:
```javascript
// Check wallet balance
const balance = await tb.getBalance();

// Get wallet address (for dashboard registration)
const address = tb.getAddress();
```

#### 4.1.3 Pre-Built Consent Modal (Optional Browser Component)

**FR-10:** For web-facing consent collection, the SDK MUST also provide an optional browser-compatible consent modal via a separate entry point:
```html
<script src="https://cdn.tracebase.io/v1/tracebase-modal.min.js"></script>
```

**FR-11:** The modal MUST be CCPA and FTC compliant:
- Clear, conspicuous text (minimum 12px font)
- No dark patterns (equal visual weight for Accept/Decline)
- "Do Not Sell My Personal Information" toggle
- Granular purpose checkboxes
- "Verified by Tracebase" badge with blockchain icon

**FR-12:** The modal collects consent choices client-side and sends them to the customer's backend, which uses the SDK Agent to generate the proof and submit to chain.

#### 4.1.4 Revocation

**FR-13:** Revocation MUST generate a blockchain-anchored revocation record via the SDK:
```javascript
await tb.revokeConsent(consentId, 'user_request');
```

**FR-14:** The system MUST support batch revocation via `revokeUserConsents(userId)` — revokes all consents for a given user (CCPA "Right to Delete").

### 4.2 Backend API

#### 4.2.1 Authentication

**FR-15:** The API MUST support two types of API keys:
- **Publishable keys** (prefix: `tb_live_pk_...`) - safe for client-side SDK use, can only record consents
- **Secret keys** (prefix: `tb_live_sk_...`) - server-side only, full API access

**FR-16:** API keys MUST be passed in Authorization header:
```
Authorization: Bearer tb_live_sk_...
```

**FR-17:** The system MUST support test environment keys (prefix: `tb_test_...`) that:
- Don't anchor to blockchain (mock responses)
- Store data separately from production
- Can be reset via dashboard

#### 4.2.2 Consent API Endpoints

**FR-18:** `POST /api/v1/consent` - Record consent
- **Auth:** Publishable or Secret key
- **Body:**
```json
{
  "user_id": "string",
  "policy_id": "uuid",
  "purposes": ["ml_training", "analytics"],
  "data_types": ["chat_messages"],
  "retention_period": "2_years",
  "metadata": {}
}
```
- **Response:** 201 Created
```json
{
  "consent_id": "uuid",
  "proof_url": "https://tracebase.io/proof/{id}",
  "timestamp": "ISO-8601",
  "status": "pending_anchor",
  "blockchain_tx_id": null
}
```

**FR-19:** `GET /api/v1/consent/:id` - Retrieve consent details
- **Auth:** Secret key only
- **Response:** 200 OK
```json
{
  "consent_id": "uuid",
  "user_id": "string",
  "user_id_hash": "sha256-hash",
  "policy_id": "uuid",
  "policy_version": "v1.0",
  "purposes": ["ml_training"],
  "data_types": ["chat_messages"],
  "timestamp": "ISO-8601",
  "status": "anchored",
  "blockchain_tx_id": "midnight-tx-12345",
  "revoked": false,
  "revoked_at": null
}
```

**FR-20:** `DELETE /api/v1/consent/:id` - Revoke consent
- **Auth:** Secret key only
- **Body:**
```json
{
  "reason": "user_request"
}
```
- **Response:** 200 OK
```json
{
  "consent_id": "uuid",
  "status": "revoked",
  "revoked_at": "ISO-8601"
}
```

**FR-21:** `POST /api/v1/consent/batch-revoke` - Revoke all consents for a user
- **Auth:** Secret key only
- **Body:**
```json
{
  "user_id": "string",
  "reason": "account_deletion"
}
```
- **Response:** 200 OK
```json
{
  "revoked_count": 42,
  "consent_ids": ["uuid1", "uuid2", ...]
}
```

**FR-22:** `GET /api/v1/consent?user_id=X&limit=50&cursor=Y` - List consents (paginated)
- **Auth:** Secret key only
- **Query params:** `user_id`, `policy_id`, `status`, `limit`, `cursor`
- **Response:** 200 OK
```json
{
  "consents": [...],
  "next_cursor": "cursor-string",
  "total": 1234
}
```

#### 4.2.3 Policy API Endpoints

**FR-23:** `POST /api/v1/policies` - Create policy
- **Auth:** Secret key only
- **Body:**
```json
{
  "title": "Training Data Collection Policy",
  "description": "We collect your messages to improve our AI",
  "purposes": ["ml_training", "product_improvement"],
  "data_types": ["chat_messages", "user_profile"],
  "retention_period": "2_years"
}
```
- **Response:** 201 Created
```json
{
  "policy_id": "uuid",
  "version": "v1.0",
  "created_at": "ISO-8601"
}
```

**FR-24:** `GET /api/v1/policies` - List all policies
- **Auth:** Secret key only
- **Response:** 200 OK
```json
{
  "policies": [
    {
      "policy_id": "uuid",
      "title": "...",
      "version": "v1.0",
      "purposes": [...],
      "data_types": [...],
      "created_at": "ISO-8601",
      "active": true
    }
  ]
}
```

**FR-25:** `GET /api/v1/policies/:id` - Get policy details
- **Auth:** Secret key only
- **Response:** 200 OK (same structure as in list)

**FR-26:** `PUT /api/v1/policies/:id` - Update policy (creates new version)
- **Auth:** Secret key only
- **Body:** Same as create
- **Response:** 200 OK
```json
{
  "policy_id": "uuid",
  "version": "v1.1",
  "previous_version": "v1.0",
  "created_at": "ISO-8601"
}
```

**FR-27:** Policy updates MUST auto-increment version number (v1.0 → v1.1 → v2.0 for major changes).

#### 4.2.4 Verification API Endpoints

**FR-28:** `POST /api/v1/verify/dataset` - Verify dataset consent coverage
- **Auth:** Secret key only (marketplace account)
- **Body:**
```json
{
  "user_ids": ["user1", "user2", ...],
  "required_purposes": ["ml_training"],
  "required_data_types": ["chat_messages"]
}
```
- **Response:** 200 OK
```json
{
  "total_records": 10000,
  "consented_records": 9847,
  "coverage_percentage": 98.47,
  "missing_consent": 153,
  "breakdown": [
    {
      "purpose": "ml_training",
      "data_type": "chat_messages",
      "consented_count": 9847,
      "blockchain_proofs": ["tx1", "tx2", ...]
    }
  ],
  "revocations": [
    {
      "user_id_hash": "sha256...",
      "revoked_at": "ISO-8601",
      "reason": "user_request"
    }
  ],
  "compliance_score": "A+",
  "verified_at": "ISO-8601"
}
```

**FR-29:** `GET /api/v1/verify/:consent_id` - Verify single consent (reads from chain via indexer)
- **Auth:** Public (no auth required)
- **Behavior:** The backend queries the Midnight Indexer for the on-chain proof status. This reads directly from the blockchain's Public State — not a database lookup.
- **Response:** 200 OK
```json
{
  "valid": true,
  "consent_id": "uuid",
  "dataset_hash": "sha256...",
  "owner": "midnight-address...",
  "compliance_type": "consent",
  "timestamp": "ISO-8601",
  "blockchain_proof": {
    "tx_id": "midnight-tx-12345",
    "block_number": 123456,
    "merkle_root": "sha256...",
    "on_chain": true
  },
  "revoked": false
}
```

### 4.3 Blockchain Integration (Midnight) — SDK-Managed Local Proof Architecture

> **Architecture Decision (v3.0):** The proof server runs **locally on the customer's infrastructure**, managed automatically by the SDK. Data never leaves the customer's environment — only ZK-proofs are submitted to the Midnight blockchain. The Tracebase Dashboard reads proof status from the chain via an indexer. This ensures complete data sovereignty.

#### 4.3.1 Smart Contract: ComplianceRegistry

**FR-30:** The system MUST provide a `ComplianceRegistry.compact` smart contract deployed to Midnight that defines:

**Public State (Ledger):**
```
Map<DatasetHash, {
  owner: Address,
  status: Boolean,
  timestamp: Uint64,
  complianceType: String  // 'consent', 'pii_scan', 'bias_check', 'lineage'
}>
```

**Private State (Witness):**
- Raw dataset hash, scan results, PII scores, bias metrics
- These inputs stay on the customer's machine — never submitted to chain

**Circuit Logic:**
```compact
export circuit verifyDataset(scanResult: Private<u64>, threshold: Private<u64>) {
  // Verify private compliance data meets threshold
  // without revealing the actual scores
  if (scanResult >= threshold) {
    ledger.update(datasetHash, { status: true, timestamp: now() })
  }
}

export circuit anchorConsent(consentHash: Private<bytes32>) {
  // Anchor consent proof hash to public state
  ledger.update(consentHash, { status: true, timestamp: now() })
}

export circuit anchorBatch(merkleRoot: Private<bytes32>, batchSize: Private<u64>) {
  // Anchor Merkle root of batch to public state
  ledger.update(merkleRoot, { status: true, timestamp: now() })
}
```

**FR-30a:** The compiled contract artifacts (`.zkir`, proving keys) MUST be bundled inside the SDK package so customers don't need to compile contracts.

#### 4.3.2 SDK-Managed Local Proof Server

**FR-31:** The SDK MUST automatically manage a local proof server:

```
Customer's Infrastructure (Behind Firewall)
─────────────────────────────────────────────
┌─────────────────────────────────────────────┐
│  Customer's CI/CD Pipeline or Server         │
│                                              │
│  const tb = await Tracebase.init({           │
│    seed: process.env.MIDNIGHT_SEED           │
│  });                                         │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │  SDK "Agent"                           │  │
│  │  - Reads local data                    │  │
│  │  - Runs compliance checks              │  │
│  │  - Manages proof server lifecycle      │  │
│  │  - Signs transactions (headless wallet)│  │
│  └──────────────┬─────────────────────────┘  │
│                 │                             │
│  ┌──────────────▼─────────────────────────┐  │
│  │  Local Proof Server (Docker/Binary)    │  │
│  │  - Generates ZK proofs                 │  │
│  │  - Port 6300 (localhost only)          │  │
│  │  - Auto-started by SDK                 │  │
│  └──────────────┬─────────────────────────┘  │
│                 │ Only ZK proofs leave        │
└─────────────────┼────────────────────────────┘
                  │
                  ▼
         Midnight Blockchain
         (Public State only)
                  │
                  ▼
         Tracebase Dashboard
         (Reads from Indexer)
```

**FR-31a:** The SDK MUST support two proof server modes:
1. **Docker mode** (default): Uses `dockerode` or `child_process` to pull and run `midnightnetwork/proof-server` container
2. **Binary mode**: Extracts and spawns proof server binary bundled in the SDK package

**FR-31b:** The proof server MUST only listen on `localhost` — never exposed to the network.

#### 4.3.3 Batch Anchoring (SDK-Side)

**FR-32:** The SDK MUST support batch anchoring to minimize blockchain costs:
```javascript
// Batch mode: collect multiple operations, anchor once
const batch = tb.createBatch();
batch.addConsent({ userId: 'user1', purposes: ['ml_training'], ... });
batch.addConsent({ userId: 'user2', purposes: ['analytics'], ... });
batch.addDatasetVerification({ datasetPath: './data.csv', checks: ['pii_scan'] });

const result = await batch.submit();
// Builds Merkle tree locally, anchors root to chain in single tx
// Returns individual proofs for each item
```

**FR-33:** During development, the SDK MUST support a mock mode:
```javascript
const tb = await Tracebase.init({
  seed: process.env.MIDNIGHT_SEED,
  mock: true // No real blockchain, no proof server needed
});
```

**FR-34:** Mock mode MUST generate deterministic fake transaction IDs, return simulated proofs, and flag results as `simulated: true`.

#### 4.3.4 On-Chain Verification

**FR-35:** Verification reads directly from the blockchain via the indexer:
1. The Dashboard queries the indexer (GraphQL) for the Public State of ComplianceRegistry
2. The indexer watches the smart contract for state changes
3. Verification is reading on-chain data — not a database lookup

**FR-35a:** The SDK MUST also provide local verification:
```javascript
// Verify a proof locally (no network needed if you have the proof data)
const isValid = await tb.verifyProof({
  proofHash: '0x...',
  merkleProof: ['hash1', 'hash2'],
  merkleRoot: '0x...'
});
```

**FR-36:** The system MUST handle blockchain failures gracefully:
- If Midnight is down, the SDK queues operations locally
- Retry with exponential backoff (30s, 1m, 5m, 15m, 1h)
- Operations remain "pending" until successfully submitted
- The SDK emits events for monitoring: `tb.on('anchorFailed', handler)`

**FR-37:** Revocations MUST also generate blockchain-anchored proofs via the SDK.

### 4.4 Dashboard & Indexer

> **Architecture Note:** The Dashboard reads compliance status from the Midnight blockchain via an indexer. It never receives raw data from customers — it only sees the Public State (dataset hashes, compliance status, timestamps, owner addresses).

#### 4.4.1 Indexer Setup

**FR-38:** The system MUST run a Midnight Indexer that watches the ComplianceRegistry smart contract:
- Subscribe to contract state changes
- Index all dataset verification events
- Provide a GraphQL API for the dashboard to query
- Support real-time updates via subscriptions

**FR-38a:** The indexer data model:
```graphql
type DatasetVerification {
  datasetHash: String!
  owner: String!       # Midnight wallet address
  status: Boolean!     # Verified or not
  complianceType: String!  # 'consent', 'pii_scan', 'bias_check'
  timestamp: DateTime!
  transactionId: String!
  blockNumber: Int!
}
```

#### 4.4.2 Authentication & User Management

**FR-39:** Dashboard MUST use Supabase Auth with email/password authentication.

**FR-40:** Dashboard MUST support user signup with email verification.

**FR-41:** Dashboard MUST support password reset via email.

**FR-42:** Dashboard MUST have role-based access control:
- **Admin** - full access (view all data, manage settings)
- **Compliance** - view verifications, export reports
- **Developer** - view integration docs, test data only
- **Viewer** - read-only analytics

(Note: MVP only implements Admin role; others in post-MVP)

#### 4.4.3 Data Source: Chain, Not Database

**FR-42a:** The Dashboard MUST query the Indexer (GraphQL) for all compliance data — NOT a traditional database:
```
Dashboard (React) → GraphQL Query → Indexer → Midnight Blockchain
```

**FR-42b:** The Dashboard displays:
- Dataset ID (Hash)
- Owner (wallet address, linked to company during registration)
- Compliance Status (Verified / Failed)
- Compliance Type (consent, pii_scan, bias_check, lineage)
- Timestamp
- Transaction ID (link to Midnight explorer)

#### 4.4.2 Dashboard Pages - MVP

**FR-41:** **API Keys Page** - Display publishable and secret keys
- Show masked secret key with "Reveal" button
- "Copy to clipboard" button
- Separate section for test vs live keys
- "Regenerate key" button with confirmation modal

**FR-42:** **Policies Page** - List all policies
- Table showing: Title, Version, Purposes, Data Types, Created Date, Status (Active/Inactive)
- "Create New Policy" button
- Click policy to view details
- Edit policy (creates new version)

**FR-43:** **Create/Edit Policy Form**:
- Title (text input)
- Description (textarea)
- Purposes (multi-select checkboxes: ml_training, analytics, product_improvement, marketing, data_sharing)
- Data Types (multi-select checkboxes: chat_messages, voice_recordings, user_profile, usage_data, location_data)
- Retention Period (dropdown: 1_year, 2_years, 5_years, indefinite)
- "Save" button

**FR-44:** **Consents Page** - List all consent events
- Table showing: User ID (hashed), Policy, Purposes, Data Types, Timestamp, Status, Blockchain TX
- Search by user_id
- Filter by policy, status, date range
- Pagination (50 per page)
- Click consent to view full details

**FR-45:** **Consent Details Page**:
- Full consent JSON
- Blockchain proof section (TX ID, block number, link to Midnight explorer)
- Revocation status
- "Revoke Consent" button (if not already revoked)

**FR-46:** **Analytics Page** - Basic metrics:
- Total consents collected (all-time, last 30 days)
- Active consents (not revoked)
- Revocation rate (%)
- Consents by purpose (pie chart)
- Consents by data type (bar chart)
- Blockchain anchoring status (pending vs anchored)

**FR-47:** Dashboard MUST be responsive (mobile-friendly, min width 768px).

#### 4.4.3 Settings

**FR-48:** **Company Settings Page**:
- Company name
- Logo upload (for SDK modal)
- Contact email
- Save button

**FR-49:** **Account Settings Page**:
- User email
- Change password
- Delete account

### 4.5 Public Proof Pages

**FR-50:** The system MUST provide public proof verification pages at:
```
https://tracebase.io/proof/{consent_id}
```

**FR-51:** Proof page MUST display (no authentication required):
- ✅ "Verified" badge (or ❌ "Invalid" if consent doesn't exist)
- User ID (hashed with SHA-256)
- Consent timestamp
- Purposes consented to
- Data types consented to
- Policy version
- Blockchain transaction ID with link to Midnight explorer
- Merkle proof (collapsible technical details section)
- QR code of proof URL (for easy sharing)
- "Download Proof Certificate" button (PDF)

**FR-51a:** The "Verify on Blockchain" button MUST perform real on-chain verification by querying the indexer for the Public State of the ComplianceRegistry contract. The result MUST clearly indicate whether the proof exists on-chain (`on_chain: true`) or is pending submission.

**FR-52:** Proof page MUST show revocation status if consent was revoked:
- ❌ "Revoked" badge
- Revocation timestamp
- Reason (if provided)

**FR-53:** Proof page MUST be shareable (Open Graph tags for social media previews).

**FR-54:** Proof page MUST work without JavaScript (server-side rendered).

### 4.6 Data Models

**FR-55:** **Consent Event Model**:
```sql
CREATE TABLE consent_events (
  consent_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  user_id_hash TEXT NOT NULL,
  company_id UUID NOT NULL REFERENCES companies(id),
  policy_id UUID NOT NULL REFERENCES policies(id),
  policy_version TEXT NOT NULL,
  purposes TEXT[] NOT NULL,
  data_types TEXT[] NOT NULL,
  retention_period TEXT,
  metadata JSONB,
  proof_hash TEXT NOT NULL,
  blockchain_tx_id TEXT,
  merkle_proof JSONB,
  block_number BIGINT,
  status TEXT NOT NULL DEFAULT 'pending_anchor',
  revoked BOOLEAN DEFAULT FALSE,
  revoked_at TIMESTAMPTZ,
  revocation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  anchored_at TIMESTAMPTZ
);

CREATE INDEX idx_consents_user_id ON consent_events(user_id);
CREATE INDEX idx_consents_company_id ON consent_events(company_id);
CREATE INDEX idx_consents_status ON consent_events(status);
CREATE INDEX idx_consents_created_at ON consent_events(created_at);
```

**FR-56:** **Policy Model**:
```sql
CREATE TABLE policies (
  policy_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  title TEXT NOT NULL,
  description TEXT,
  purposes TEXT[] NOT NULL,
  data_types TEXT[] NOT NULL,
  retention_period TEXT,
  version TEXT NOT NULL,
  previous_version_id UUID REFERENCES policies(policy_id),
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_policies_company_id ON policies(company_id);
```

**FR-57:** **Company Model**:
```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  contact_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**FR-58:** **API Key Model**:
```sql
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  key_type TEXT NOT NULL, -- 'publishable' or 'secret'
  key_hash TEXT NOT NULL,
  key_prefix TEXT NOT NULL, -- 'tb_live_pk_', 'tb_live_sk_', 'tb_test_pk_', 'tb_test_sk_'
  environment TEXT NOT NULL, -- 'live' or 'test'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);
```

**FR-59:** User IDs MUST be hashed with SHA-256 before storing in `user_id_hash` field.

**FR-60:** The system MUST NOT store PII (email, phone, name) unless explicitly added by company to `metadata` field.

### 4.7 CCPA Compliance Features

**FR-61:** The SDK consent modal MUST include a "Do Not Sell or Share My Personal Information" toggle, prominently displayed.

**FR-62:** When "Do Not Sell" is enabled, the system MUST:
- Record this preference in consent metadata
- Mark purposes involving "data_sharing" or "marketing" as declined
- Provide API endpoint to query user's Do Not Sell status

**FR-63:** The system MUST support CCPA "Right to Delete":
- `POST /api/v1/ccpa/delete-request` endpoint
- Accepts user_id
- Revokes all consents for that user
- Returns confirmation

**FR-64:** The system MUST support CCPA "Right to Know":
- `GET /api/v1/ccpa/user-data/:user_id` endpoint
- Returns all consent events for that user
- Returns all policy versions they consented to
- Downloadable as JSON

**FR-65:** The system MUST maintain audit trail:
- All consent events timestamped
- All revocations timestamped
- All policy changes versioned
- No data can be deleted from audit trail (soft delete only)

### 4.8 Error Handling

**FR-66:** The API MUST return consistent error responses:
```json
{
  "error": {
    "code": "invalid_request",
    "message": "User ID is required",
    "field": "user_id"
  }
}
```

**FR-67:** The API MUST use standard HTTP status codes:
- 200 OK - Successful GET/PUT/DELETE
- 201 Created - Successful POST
- 400 Bad Request - Invalid input
- 401 Unauthorized - Missing/invalid API key
- 403 Forbidden - Valid key but insufficient permissions
- 404 Not Found - Resource doesn't exist
- 429 Too Many Requests - Rate limit exceeded
- 500 Internal Server Error - Server error

**FR-68:** Rate limits MUST be enforced:
- Publishable keys: 100 requests/minute
- Secret keys: 1000 requests/minute
- Return 429 with `Retry-After` header

**FR-69:** The SDK MUST handle all API errors gracefully:
- Network errors → queue locally, retry
- 4xx errors → reject promise with clear error message
- 5xx errors → retry with exponential backoff

### 4.9 Security

**FR-70:** All API endpoints MUST use HTTPS only (no HTTP).

**FR-71:** API keys MUST be securely hashed before storing (bcrypt with salt).

**FR-72:** Secret keys MUST never be exposed in client-side code or logs.

**FR-73:** The dashboard MUST implement CSRF protection.

**FR-74:** User passwords MUST be hashed with bcrypt (min 10 rounds).

**FR-75:** The system MUST log all API access for audit purposes:
- Timestamp
- API key used (prefix only)
- Endpoint accessed
- IP address
- Response status

**FR-76:** Personally Identifiable Information (PII) MUST NOT be logged.

### 4.10 Performance

**FR-77:** The consent recording API (`POST /api/v1/consent`) MUST respond in <200ms (95th percentile).

**FR-78:** The verification API (`POST /api/v1/verify/dataset`) MUST handle datasets up to 100,000 user IDs and respond in <5 seconds.

**FR-79:** The SDK JavaScript bundle MUST be <50KB gzipped.

**FR-80:** Dashboard pages MUST load in <2 seconds on 3G connection.

**FR-81:** Blockchain anchoring MUST not block API responses (async queue processing).

---

## 5. Non-Goals (Out of Scope for MVP)

**NG-1:** Multi-language SDK support (Python, Swift, Kotlin) - Post-MVP Week 5-6

**NG-2:** Webhook notifications - Post-MVP Week 5-6

**NG-3:** Integration with data platforms (Snowflake, Databricks, Segment) - Post-MVP

**NG-4:** PDF audit report generation - Post-MVP Week 7-8

**NG-5:** Team management (multi-user accounts with role-based permissions beyond Admin) - Post-MVP

**NG-6:** SSO (Google, GitHub, SAML) - Post-MVP Enterprise feature

**NG-7:** Custom domain for proof pages (e.g., verify.company.com) - Post-MVP Enterprise

**NG-8:** White-label SDK (remove "Verified by Tracebase" branding) - Post-MVP Enterprise

**NG-9:** Private blockchain nodes (enterprise on-prem) - Post-MVP Enterprise

**NG-10:** Advanced analytics (funnel analysis, cohort tracking) - Post-MVP

**NG-11:** A/B testing different consent modal designs - Post-MVP

**NG-12:** Consent modal translations (non-English) - Post-MVP

**NG-13:** GDPR-specific features (consent for EU users) - Post-MVP, focus is US/CCPA for MVP

**NG-14:** COPPA parental consent workflows - Post-MVP

**NG-15:** Integration with existing consent management platforms (OneTrust, Osano) - Post-MVP

---

## 6. Design Considerations

### 6.1 SDK Consent Modal Design

**DC-1:** Modal should be **minimalist and non-intrusive**:
- Clean white background (light mode) or dark gray (dark mode)
- Clear visual hierarchy (title > description > checkboxes > buttons)
- Generous padding and spacing (no cramped UI)

**DC-2:** Purpose checkboxes should use **plain language**:
- ✅ "Improve our AI assistant" not ❌ "Machine learning training"
- ✅ "Analyze app usage" not ❌ "Data analytics"
- ✅ "Share data with partners" not ❌ "Data monetization"

**DC-3:** Modal should include **trust signals**:
- "Verified by Tracebase" badge
- Small blockchain icon next to "Your consent is recorded on a secure blockchain"
- Link to "Why blockchain?" explainer

**DC-4:** Buttons should have **equal visual weight** (CCPA/FTC requirement):
- "Accept" button not significantly larger/brighter than "Decline"
- Both should be clearly clickable
- No hidden "Decline" (e.g., small text link)

**DC-5:** Mobile responsiveness:
- Modal should be full-screen on mobile (<768px width)
- Large touch targets (min 44px height for buttons)
- Scrollable if content exceeds viewport

### 6.2 Dashboard Design

**DC-6:** Dashboard should use **Tailwind UI components** for consistency and speed.

**DC-7:** Color scheme:
- Primary: Blue (#3B82F6) - for buttons, links, active states
- Success: Green (#10B981) - for "Verified" badges
- Warning: Yellow (#F59E0B) - for "Pending" states
- Error: Red (#EF4444) - for revoked consents
- Neutral: Gray (#6B7280) - for text, borders

**DC-8:** Typography:
- Headings: Inter font, bold
- Body: Inter font, regular
- Code/IDs: Monospace font (JetBrains Mono)

**DC-9:** Data tables should support:
- Sorting by column headers
- Search/filter bar at top
- Pagination controls at bottom
- Row hover states for interactivity

### 6.3 Public Proof Page Design

**DC-10:** Proof page should look **professional and trustworthy**:
- Large "✅ Verified" badge at top (green checkmark)
- Certificate-like visual design
- Clear sections: Consent Details, Blockchain Proof, Technical Details
- Shareable URL with QR code

**DC-11:** Blockchain proof section should be **understandable to non-technical users**:
- Show transaction ID with link to explorer
- Explain what blockchain verification means in 1 sentence
- Collapsible "Technical Details" section for Merkle proofs

---

## 7. Technical Considerations

### 7.1 Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Smart Contract | Compact (Midnight) | Defines privacy rules and public compliance registry |
| SDK (Agent) | Node.js / TypeScript | Runs in customer pipeline. Orchestrates local proof server and headless wallet |
| Prover | Docker (managed by SDK) | Generates ZK proofs locally on customer infrastructure |
| Signer | Midnight Wallet SDK | Headless signing of transactions using env var seed phrase |
| Dashboard | Next.js/React + Indexer | Displays verification status read from the blockchain |
| Indexer | Midnight Indexer (GraphQL) | Watches ComplianceRegistry contract, provides dashboard data |
| Backend API | FastAPI (Python 3.11+) | Dashboard API, company registration, indexer proxy |
| Database | Supabase (PostgreSQL) | Company accounts, dashboard auth, API keys (NOT compliance data) |

**TC-1:** **SDK ("The Agent"):** Node.js / TypeScript
- Main deliverable — the NPM package customers install
- Uses `dockerode` for proof server management
- Uses `@midnight-ntwrk/wallet` for headless signing
- Bundles compiled contract artifacts (.zkir, proving keys)
- Targets Node.js 18+ (server-side, not browser)

**TC-2:** **Smart Contract:** Compact (Midnight)
- `ComplianceRegistry.compact` — defines circuit logic for dataset verification
- Compiled with `compactc` to generate ZK artifacts
- Deployed to Midnight testnet (MVP) then mainnet

**TC-3:** **Dashboard:** React 18 + Vite + Tailwind CSS
- TypeScript for type safety
- React Router for navigation
- GraphQL client for Indexer queries (Apollo or urql)
- Zustand for global state (user auth, company context)
- Data source: Indexer (blockchain state), NOT backend database

**TC-4:** **Backend API:** FastAPI (Python 3.11+)
- Lighter role than before — primarily serves dashboard
- Company registration, API key management, dashboard auth
- Proxies indexer queries for the dashboard
- Auto-generated OpenAPI docs at `/docs`

**TC-5:** **Database:** Supabase (PostgreSQL)
- Stores: company accounts, dashboard users, API keys, settings
- Does NOT store compliance data (that lives on-chain)
- Use Supabase Auth for dashboard authentication

**TC-6:** **Hosting:** Railway
- Deploy dashboard backend + frontend
- Indexer runs as a separate service
- Environment variables for secrets

**TC-7:** **Blockchain:** Midnight (testnet for MVP)
- Customer wallets funded via Midnight faucet (testnet)
- Private keys stored in customer's environment variables
- DUST/NIGHT dual-token model for predictable costs

### 7.2 Architecture Decisions

**TC-8:** **Monorepo structure:**
```
/tracebase
  /backend          # FastAPI dashboard API + indexer proxy
  /frontend         # React dashboard (reads from indexer)
  /sdk              # TypeScript SDK "Agent" (the main deliverable)
  /contracts        # Midnight smart contracts (ComplianceRegistry.compact)
  /docs             # Documentation + integration guides
  /scripts          # Deployment, testing scripts
```

**TC-9:** **SDK-side batch anchoring:**
- SDK provides `createBatch()` API for customers
- Builds Merkle tree locally (TypeScript implementation)
- Anchors root hash to Midnight in single transaction
- Returns individual Merkle proofs for each item in batch
- Customers can also use auto-batch mode: SDK collects operations and submits periodically

**TC-10:** **SDK operation queue:**
- Queue operations locally when blockchain is unreachable
- Persist queue to filesystem (Node.js) for crash recovery
- Auto-retry with exponential backoff
- Emit events for monitoring (`tb.on('queueDrained', handler)`)

**TC-11:** **Dashboard data flow:**
```
Indexer (GraphQL) ← Midnight Blockchain ← SDK (customer-side)
       ↓
Dashboard (React) queries Indexer for Public State
       ↓
Shows: Dataset Hash, Owner, Status, Timestamp, Tx ID
```

**TC-12:** **API versioning:**
- Dashboard API endpoints prefixed with `/api/v1/`
- SDK methods versioned via package semver
- Never break public contract interface

### 7.3 Dependencies

**SDK "Agent" (TypeScript/Node.js) — the main deliverable:**
- `@midnight-ntwrk/wallet` - Headless wallet (seed-based signing)
- `@midnight-ntwrk/compact-runtime` - Contract interaction
- `dockerode` - Docker proof server management
- `merkletreejs` - Merkle tree construction
- `ethers` (or `@midnight-ntwrk/providers`) - RPC/transaction utilities
- Bundled: compiled contract artifacts (.zkir, proving keys)

**Backend (Python) — dashboard API:**
- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `supabase` - Database client (company accounts, auth)
- `pydantic` - Data validation
- `python-jose` - JWT handling
- `passlib` - Password hashing
- `gql` - GraphQL client (for indexer queries)

**Frontend (React) — dashboard:**
- `react` + `react-dom`
- `react-router-dom` - Routing
- `@apollo/client` (or `urql`) - GraphQL for indexer queries
- `zustand` - Global state
- `recharts` - Charts for analytics
- `@supabase/supabase-js` - Supabase client
- `tailwindcss` - Styling

**Contracts (Compact):**
- `compactc` - Midnight Compact compiler
- Contract source: `ComplianceRegistry.compact`

### 7.4 Testing Strategy

**TC-12:** **Backend tests:**
- Pytest for unit tests
- Test coverage target: >80%
- Mock Midnight SDK in tests (don't hit real blockchain)
- Integration tests for critical flows (consent creation → verification)

**TC-13:** **Frontend tests:**
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests (critical: consent modal, dashboard login)

**TC-14:** **SDK tests:**
- Jest for unit tests
- Browser testing (Chrome, Firefox, Safari)
- Test offline queue behavior

### 7.5 Deployment

**TC-15:** **CI/CD Pipeline:**
- GitHub Actions for automated testing
- Deploy to Railway on push to `main` branch
- Separate staging environment (Railway preview deployments)

**TC-16:** **Environment variables:**
```
DATABASE_URL=postgresql://...
SUPABASE_URL=https://...
SUPABASE_KEY=...
MIDNIGHT_PRIVATE_KEY=...
MIDNIGHT_RPC_URL=...
JWT_SECRET=...
PUBLISHABLE_KEY_PREFIX=tb_live_pk_
SECRET_KEY_PREFIX=tb_live_sk_
```

**TC-17:** **Database migrations:**
- Use Alembic for schema migrations
- Run migrations automatically on deploy
- Never delete data (soft delete only)

---

## 8. Success Metrics

### 8.1 Technical Metrics (MVP)

**SM-1:** SDK integration time: <10 minutes from docs to first consent recorded

**SM-2:** API response times:
- POST /api/v1/consent: <200ms (p95)
- POST /api/v1/verify/dataset: <5s for 100k user IDs (p95)
- Dashboard page loads: <2s (p95)

**SM-3:** SDK bundle size: <50KB gzipped

**SM-4:** API uptime: >99.5% (excluding planned maintenance)

**SM-5:** Blockchain anchoring success rate: >99% (within 24 hours)

### 8.2 Product Metrics (MVP)

**SM-6:** Beta customer acquisition:
- 3-5 AI startups integrated and actively collecting consents
- 1-2 data marketplaces using verification API

**SM-7:** Consent volume:
- 100+ consents collected across all beta customers
- Demonstrates product works at scale

**SM-8:** Verification usage:
- 10+ dataset verification API calls from marketplaces
- Proves two-sided marketplace value

**SM-9:** Revocation rate: <5% (indicates users trust the system)

**SM-10:** CCPA compliance:
- 100% of consents include purpose and data type granularity
- "Do Not Sell" toggle present in all SDK implementations

### 8.3 Business Metrics (Post-MVP)

**SM-11:** Willingness to pay: At least 1 beta customer willing to convert to paid plan

**SM-12:** Network effect: Startups mention Tracebase verification when approaching marketplaces

**SM-13:** Retention: 80%+ of beta customers still active after 60 days

---

## 9. Open Questions

**OQ-1:** **Midnight blockchain costs:** What is the actual cost per transaction on Midnight mainnet? How does batching affect costs? (Answer needed by Week 3 to optimize batch frequency)

**OQ-2:** **Data marketplace partnerships:** Should we pre-negotiate partnerships with 1-2 data marketplaces before MVP launch? Or build product first, then approach them?

**OQ-3:** **Pricing validation:** What's the willingness-to-pay for AI startups? Should we run pricing interviews during beta or wait until post-MVP?

**OQ-4:** **Consent granularity limits:** Is our purpose/data type taxonomy sufficient? Should we allow custom purposes/data types, or restrict to predefined list for consistency?

**OQ-5:** **International expansion timeline:** When should we add GDPR support (EU market)? Week 8? Month 3? Wait until US market validated?

**OQ-6:** **Blockchain explorer:** Should we build our own Midnight blockchain explorer for proof pages, or link to official Midnight explorer (if one exists)?

**OQ-7:** **Enterprise features prioritization:** Which enterprise feature is most important for post-MVP: SSO, webhooks, or audit reports? (Answer via customer interviews)

**OQ-8:** **SDK customization:** How much visual customization should we allow in the pre-built modal? Full theming or just light/dark mode?

**OQ-9:** **Dataset verification limits:** Should we impose limits on verification API (e.g., max 100k user IDs per request)? Or allow unlimited for enterprise?

**OQ-10:** **Compliance certifications:** Do we need SOC 2, ISO 27001, or other certifications for enterprise sales? Timeline for obtaining them?

---

## 10. Implementation Timeline

### Phase 1: Core Architecture & Smart Contract (Weeks 1-4)
**Goal:** Define what you are proving and deploy the on-chain registry

- Week 1: Develop `ComplianceRegistry.compact` smart contract with public/private state design
- Week 2: Implement circuit logic (verifyDataset, anchorConsent, anchorBatch)
- Week 3: Compile with `compactc`, generate ZK artifacts (.zkir, proving keys)
- Week 4: Deploy to Midnight testnet, end-to-end contract testing

**Deliverable:** Deployed ComplianceRegistry contract with verified circuit logic

### Phase 2: The Headless SDK Development (Weeks 5-8)
**Goal:** Build the NPM package (`@tracebase/compliance-sdk`) — the customer-installed Agent

- Week 5: SDK initialization — Docker proof server automation via `dockerode`, health checks, lifecycle management
- Week 6: Headless wallet implementation — `@midnight-ntwrk/wallet` integration, seed-based signing, nonce management
- Week 7: Core proving workflow — `verifyData()` pipeline (ingest, compute, prove, submit), consent methods, batch anchoring
- Week 8: SDK testing, mock mode, error handling, NPM packaging, documentation

**Deliverable:** Published `@tracebase/compliance-sdk` that customers can `npm install` and run in their pipeline

### Phase 3: The Dashboard & Indexer (Weeks 9-10)
**Goal:** Web UI showing compliance status from the blockchain — no raw data

- Week 9: Set up Midnight Indexer watching ComplianceRegistry, build GraphQL API, connect React dashboard to indexer
- Week 10: Dashboard pages (verification table, analytics, company settings), public proof pages reading from chain

**Deliverable:** Dashboard showing real-time compliance status from blockchain

### Phase 4: Customer Integration Experience (Weeks 11-12)
**Goal:** Polish the end-to-end customer experience

- Week 11: Create quickstart docs, example CI/CD configurations (GitHub Actions, Jenkins), integration guides
- Week 12: Beta customer onboarding (3-5 companies), end-to-end testing, bug fixes, launch prep

**Deliverable:** Production-ready Headless AI Compliance Suite with beta customers

**Customer Integration Flow:**
```bash
# 1. Install
npm install @tracebase/compliance-sdk

# 2. Configure (.env)
MIDNIGHT_SEED=your-wallet-seed-phrase

# 3. Run in CI/CD (GitHub Actions example)
- name: Verify Compliance
  run: node run-compliance-check.js --input ./data/training-set.csv

# Result: Proof submitted to chain, dashboard updates to green automatically
```

---

## 11. Risks & Mitigation

**Risk 1:** Midnight proof server Docker management is unreliable across customer environments
- **Mitigation:** SDK supports binary mode (embedded proof server) as fallback. Health checks with auto-restart. Comprehensive troubleshooting docs.

**Risk 2:** Customer environments lack Docker
- **Mitigation:** Binary mode extracts proof server from SDK package. Also support "external" mode where customer points to their own proof server URL.

**Risk 3:** Headless wallet seed management is a security concern for customers
- **Mitigation:** SDK documentation includes best practices (env vars, secret managers, key rotation). Support HSM integration in Phase 2.

**Risk 4:** Indexer latency causes stale dashboard data
- **Mitigation:** GraphQL subscriptions for real-time updates. Dashboard shows "last synced" timestamp. SDK can also query chain directly for immediate verification.

**Risk 5:** Blockchain anchoring costs are prohibitively expensive
- **Mitigation:** Batching reduces costs 100x. SDK provides auto-batch mode (collect operations, submit periodically). DUST/NIGHT dual-token model helps predict costs.

**Risk 6:** No beta customers want to test during MVP build
- **Mitigation:** Start customer outreach Week 1 (parallel to development). The "data never leaves your infrastructure" pitch is compelling for security-conscious enterprises.

---

## 12. Advanced Features: EU AI Act & Zero-Knowledge Compliance (Phase 2+)

This section outlines the strategic roadmap beyond MVP, positioning Tracebase as the premier "all-in-one" compliance suite for the global AI data economy. These features leverage Midnight's unique dual-state architecture and zero-knowledge capabilities to solve regulatory pain points that centralized competitors cannot address.

### 12.1 Feature 1: Glass Box Data Passport (Selective Disclosure)

**Problem:** Data marketplaces face a trust crisis. Buyers must trust sellers' claims about dataset compliance (copyright clearance, bias checks, source provenance) without independent verification. Sellers are reluctant to expose proprietary licensing agreements or supply chains to prove compliance.

**Solution:** Build a "Data Passport" smart contract using Midnight's Compact language that enables **selective disclosure**—cryptographically proving dataset properties without revealing underlying documentation.

#### Technical Implementation

**FR-200:** The system MUST create a Data Passport for each dataset traded on the platform, storing the following attributes in Midnight's Private State:
- Source provenance (origin, collection method, timestamps)
- License type and restrictions
- Bias score (from automated fairness algorithms)
- Copyright clearance status
- Text-and-data-mining (TDM) opt-out compliance (EU Copyright Directive)

**FR-201:** The system MUST provide ZK-proof functions that answer buyer queries without exposing raw data:

```javascript
// Buyer query: "Is this dataset cleared for commercial use in the EU?"
const proof = await dataPassport.proveCompliance({
  jurisdiction: "EU",
  useCase: "commercial",
  datasetId: "dataset-uuid"
});

// Returns: { verified: true, proofHash: "0x...", blockchainTx: "midnight-tx-..." }
// WITHOUT revealing the actual licensing agreements or contracts
```

**FR-202:** Supported selective disclosure queries:
- "Is copyright cleared for [jurisdiction]?"
- "Bias score < [threshold]?"
- "Source from [verified providers only]?"
- "No TDM opt-outs in this dataset?"

**Differentiation:** Competitors like OneTrust rely on administrative trust ("our database says it's compliant"). Our ZK-proofs provide mathematical non-repudiation—the blockchain-anchored proof cannot be faked or altered by administrators.

### 12.2 Feature 2: GDPR-Native Consent Engine (Dual-State Architecture)

**Problem:** The "immutability paradox" blocks blockchain adoption for consent management. GDPR Article 17 mandates the "Right to be Forgotten" (data erasure), but blockchains are immutable by design. Storing consent records on public chains violates GDPR when users request deletion.

**Solution:** Leverage Midnight's dual-state architecture to separate **what happened** (immutable Public State proof) from **who it happened to** (deletable Private State PII).

#### Technical Implementation

**FR-203:** The system MUST store consent data across two states:

**Private State (Local Storage):**
- User PII (name, email, biometric hash)
- Signed consent forms
- Full consent metadata

**Public State (Midnight Blockchain):**
- SHA-256 hash of consent event
- Timestamp
- Policy version
- Purposes and data types (anonymized categories)

**FR-204:** GDPR "Kill Switch" implementation:

```python
@router.post("/gdpr/right-to-be-forgotten")
async def process_erasure_request(user_id: str):
    # Step 1: Delete Private State (PII)
    await delete_local_pii(user_id)
    await delete_database_records(user_id)

    # Step 2: Public State proof remains on-chain
    # The proof is now an "orphan" - it validates a past action
    # but reveals nothing about the user (mathematically dissociated)

    return {
        "status": "erased",
        "private_data_deleted": True,
        "public_proof_anonymized": True,
        "audit_trail_preserved": True  # Satisfies regulators
    }
```

**FR-205:** The system MUST demonstrate GDPR compliance:
- Private data deletion is verifiable (database records gone)
- Public State proofs contain no PII (only hashes and categories)
- Audit trail remains intact for regulatory compliance
- "Right to be Forgotten" + "Immutable Audit Trail" coexist

**Differentiation:** This makes Tracebase the only "GDPR-proof" blockchain compliance solution. Other chains require complex workarounds (chameleon hashes) that compromise security.

### 12.3 Feature 3: Toxic-Data-Free KYC (Reusable Identity)

**Problem:** Data traders must complete KYC (Know Your Customer) verification to participate in regulated marketplaces, but they're hesitant to upload passports/driver's licenses to new platforms due to hack risk. Platforms accumulate "toxic data"—sensitive documents that become massive liabilities if breached.

**Solution:** Integrate Midnight's Identity Framework to accept **reusable ZK-identity proofs** from trusted providers, allowing users to prove attributes without sharing documents.

#### Technical Implementation

**FR-206:** The system MUST support ZK-identity integration with trusted KYC providers:
- Users complete KYC once with a trusted provider (e.g., Civic, Persona)
- Provider generates a ZK-credential tied to user's Midnight DID
- User presents ZK-proof to Tracebase proving: "I am over 18", "I reside in a non-sanctioned country", "I have a valid business license"

**FR-207:** Anonymous Verification workflow:

```javascript
// User side (generates proof locally)
const identityProof = await midnightIdentity.generateProof({
  attributes: ["age_over_18", "jurisdiction_non_sanctioned", "business_verified"],
  provider: "civic-kyc-provider"
});

// Tracebase backend (verifies proof without seeing documents)
@router.post("/kyc/verify-zk-proof")
async def verify_kyc(proof: IdentityProof):
    is_valid = await midnight_verifier.verify(proof)

    if is_valid:
        # Grant marketplace access
        # We now know user is compliant, but we never saw their passport
        return {"status": "verified", "toxic_data_risk": 0}
```

**FR-208:** Attributes provable without document upload:
- Age verification (> 18, > 21, etc.)
- Residency verification (non-sanctioned countries)
- Business license validation
- Accredited investor status (for regulated data marketplaces)

**Differentiation:** Minimizes platform's "toxic data" liability. If we don't hold passport scans, we can't lose them in a hack. This security posture is a massive selling point for enterprise clients compared to centralized KYC platforms.

### 12.4 Feature 4: Forensic Audit Trails (EU AI Act Compliance)

**Problem:** EU AI Act Article 12 requires high-risk AI systems to maintain automatic, traceable logs of their functioning. Article 53 requires copyright transparency. Manual logging is error-prone, and centralized logs can be tampered with by administrators to hide non-compliance.

**Solution:** Implement automated logging plugin that anchors dataset lineage events to Midnight blockchain, creating tamper-evident audit trails.

#### Technical Implementation

**FR-209:** The system MUST provide a logging SDK (midnight-compliance.js) that auto-logs dataset modifications:

```javascript
// Integrated into data pipeline
import { TracebaseAudit } from '@tracebase/midnight-compliance';

const audit = new TracebaseAudit({ apiKey: 'tb_live_sk_...' });

// Every dataset operation is logged
await audit.logEvent({
  eventType: "dataset_cleaned",
  datasetId: "dataset-uuid",
  operation: "remove_duplicates",
  recordsBefore: 1000000,
  recordsAfter: 987654,
  timestamp: Date.now()
});

// SDK automatically generates ZK-proof and anchors to Midnight
```

**FR-210:** The system MUST anchor log batches to blockchain every 15 minutes:
- Generate Merkle tree of log hashes
- Anchor Merkle root to Midnight
- Store Merkle proof path for each log entry

**FR-211:** Tamper-evident verification:

```python
# In an audit or copyright lawsuit, prove logs haven't been altered
@router.post("/audit/verify-log-integrity")
async def verify_audit_trail(dataset_id: str, date_range: DateRange):
    logs = fetch_logs(dataset_id, date_range)

    for log in logs:
        # Verify log's Merkle proof against blockchain anchor
        is_valid = verify_merkle_proof(
            leaf=log.hash,
            proof=log.merkle_proof,
            root=fetch_blockchain_root(log.blockchain_tx)
        )

        if not is_valid:
            # Log was tampered with!
            return {"tampered": True, "log_id": log.id}

    # All logs verified - legal-grade evidence
    return {"integrity": "verified", "admissible": True}
```

**FR-212:** EU AI Act Article 53 copyright logging:
- Log all training data sources with timestamps
- Track TDM opt-out compliance for each source
- Generate compliance reports for auditors
- Prove data provenance in copyright litigation

**Differentiation:** Creates a "forensic-grade" audit trail. In a regulatory audit or copyright lawsuit, our clients can prove exactly what data entered their model and when, with mathematical certainty that logs weren't doctored.

### 12.5 Feature 5: Compliance Oracle (Real-Time Regulatory Updates)

**Problem:** Regulations evolve constantly (EU AI Act high-risk classifications, copyright TDM databases). Manual tracking of regulatory changes is error-prone and slow, leading to unexpected non-compliance.

**Solution:** Build a Compliance Oracle that ingests regulatory feeds and automatically updates dataset compliance status on-chain.

#### Technical Implementation

**FR-213:** The system MUST integrate with regulatory data sources:
- EU AI Act official gazette (high-risk system classifications)
- Copyright TDM opt-out registries
- Sanctions lists (OFAC, EU)
- Privacy regulation updates (GDPR, CCPA amendments)

**FR-214:** Automatic compliance status updates:

```python
# Oracle monitors EU AI Act updates
async def monitor_ai_act_changes():
    new_high_risk_categories = await fetch_eu_ai_act_updates()

    for category in new_high_risk_categories:
        # Find affected datasets
        datasets = query_datasets_by_use_case(category.use_case)

        for dataset in datasets:
            # Update on-chain compliance status
            await update_data_passport(
                dataset_id=dataset.id,
                compliance_status="requires_review",
                reason=f"New high-risk classification: {category.name}",
                effective_date=category.effective_date
            )

            # Notify dataset owner
            await notify_owner(dataset.owner, category)
```

**FR-215:** Oracle capabilities:
- Copyright TDM opt-out monitoring (notify if training source opts out post-collection)
- High-risk AI classification changes (alert if use case becomes regulated)
- Sanctions list updates (flag datasets from newly sanctioned sources)
- Cross-border data transfer restriction changes

**Differentiation:** Transforms compliance from a static snapshot into dynamic state. When regulations change, the platform automatically flags affected datasets, allowing clients to take immediate remedial action.

### 12.6 Phased Implementation Roadmap

**Phase 1: Foundation (Months 1-3, MVP Complete)**
- ComplianceRegistry smart contract deployed to Midnight
- Headless SDK ("The Agent") published to NPM
- SDK-managed local proof server + headless wallet
- Dashboard + Indexer reading compliance status from chain
- Customer CI/CD integration guides
- ✅ Production-ready with paying customers

**Phase 2: Data Passport (Months 4-6)**
- Implement Compact smart contracts for Data Passport
- Selective disclosure queries (copyright, bias, source)
- ZK-proof generation for compliance assertions
- Marketplace API integration (Ocean Protocol, others)
- Target: 10+ datasets with verified passports

**Phase 3: GDPR & Identity (Months 7-9)**
- Dual-state consent engine (Private/Public separation)
- GDPR "Kill Switch" implementation
- Midnight Identity Framework integration
- Toxic-data-free KYC verification
- Target: EU market expansion, GDPR certification

**Phase 4: EU AI Act Compliance (Months 10-12)**
- Automated audit logging SDK
- Compliance Oracle deployment
- Copyright transparency (Article 53)
- Forensic audit trail generation
- Target: High-risk AI system clients (healthcare, finance)

**Phase 5: Ecosystem & Scale (Year 2)**
- Developer ecosystem (Python/Swift SDKs for Data Scientists)
- Enterprise features (SSO, team management, custom nodes)
- Regulatory partnerships (legal firms, audit firms)
- International expansion (LGPD Brazil, PIPL China)

---

## 13. Glossary

- **Consent Event:** A record of a user agreeing to specific data collection purposes
- **Consent Proof:** Blockchain-anchored cryptographic evidence of a consent event
- **Policy:** A document defining what data is collected and for what purposes
- **Purpose:** The reason for data collection (e.g., "ml_training", "analytics")
- **Data Type:** The category of data being collected (e.g., "chat_messages", "voice_recordings")
- **Blockchain Anchoring:** The process of writing a hash to the Midnight blockchain
- **Merkle Tree:** A tree structure of hashes used for efficient batch blockchain anchoring
- **Merkle Proof:** A cryptographic proof that a specific consent is included in a Merkle tree
- **Revocation:** The act of withdrawing previously given consent
- **Coverage:** The percentage of dataset records that have valid consent
- **CCPA:** California Consumer Privacy Act - US privacy regulation
- **FTC:** Federal Trade Commission - US consumer protection agency
- **Do Not Sell:** CCPA right to opt-out of personal data sales
- **EU AI Act:** European Union's Artificial Intelligence Act - comprehensive AI regulation framework
- **GDPR:** General Data Protection Regulation - EU privacy law mandating data protection
- **Zero-Knowledge Proof (ZKP):** Cryptographic method to prove a statement is true without revealing underlying data
- **Selective Disclosure:** Ability to prove specific attributes (e.g., "age > 18") without revealing the full data
- **Dual-State Architecture:** Midnight's separation of Private State (local data) and Public State (on-chain proofs)
- **Data Passport:** Cryptographic certificate proving dataset compliance properties (copyright, bias, source)
- **TDM Opt-Out:** Text-and-Data-Mining reservation under EU Copyright Directive allowing creators to block AI training use
- **zk-SNARK:** Zero-Knowledge Succinct Non-Interactive Argument of Knowledge - specific type of ZK proof
- **Compact:** Midnight's TypeScript-based smart contract language for zero-knowledge circuits
- **Rational Privacy:** Midnight's approach of proving facts about private data without exposing the data
- **Compliance Oracle:** Automated system monitoring regulatory changes and updating compliance status
- **Toxic Data:** Sensitive documents (passports, IDs) that create liability risk if stored
- **Non-Repudiation:** Property of blockchain proofs that prevents denial or alteration of past actions
- **Forensic Audit Trail:** Tamper-evident log system providing legal-grade evidence of data lineage
- **Article 53:** EU AI Act provision requiring copyright transparency for training data
- **Article 12:** EU AI Act provision mandating automatic logging for high-risk AI systems
- **TEE (Trusted Execution Environment):** Hardware-based confidential computing (used by competing blockchains like Oasis)
- **DUST/NIGHT:** Midnight's dual-token model (NIGHT for governance, DUST for transaction fees)

---

## Appendix A: API Endpoint Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/consent | Publishable/Secret | Record consent |
| GET | /api/v1/consent/:id | Secret | Get consent details |
| DELETE | /api/v1/consent/:id | Secret | Revoke consent |
| POST | /api/v1/consent/batch-revoke | Secret | Revoke all user consents |
| GET | /api/v1/consent | Secret | List consents (paginated) |
| POST | /api/v1/policies | Secret | Create policy |
| GET | /api/v1/policies | Secret | List policies |
| GET | /api/v1/policies/:id | Secret | Get policy details |
| PUT | /api/v1/policies/:id | Secret | Update policy |
| POST | /api/v1/verify/dataset | Secret | Verify dataset coverage |
| GET | /api/v1/verify/:consent_id | Public | Verify single consent |
| POST | /api/v1/ccpa/delete-request | Secret | CCPA deletion request |
| GET | /api/v1/ccpa/user-data/:id | Secret | CCPA data access request |

---

## Appendix B: Database Schema

See FR-55 through FR-58 for complete table definitions.

**Tables:**
1. `consent_events` - All consent records
2. `policies` - Policy versions
3. `companies` - Customer accounts
4. `api_keys` - API authentication
5. `users` - Dashboard users (Supabase Auth)

**Key Indexes:**
- `idx_consents_user_id` - Fast user lookup
- `idx_consents_company_id` - Fast company consent queries
- `idx_consents_status` - Fast pending anchor queries
- `idx_consents_created_at` - Fast date range queries

---

## Appendix C: Compliance Checklist

### CCPA Compliance
- [x] Granular consent (purposes + data types)
- [x] "Do Not Sell" toggle in UI
- [x] Right to Delete API
- [x] Right to Know API
- [x] Audit trail (immutable consent log)
- [x] Clear privacy policy link in modal
- [x] Revocation mechanism

### FTC Compliance
- [x] Clear and conspicuous consent UI
- [x] No dark patterns (equal button weight)
- [x] Plain language purposes
- [x] Specific data types disclosed
- [x] Affirmative action required (no pre-checked boxes)

---

**End of PRD**

*This document should be reviewed and approved by Product, Engineering, Legal/Compliance, and Design teams before implementation begins.*