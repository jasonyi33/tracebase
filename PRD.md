# Product Requirements Document: Tracebase - AI Data Compliance Suite

**Document Version:** 2.0
**Date:** February 5, 2026
**Last Updated:** Expanded to include EU AI Act compliance and zero-knowledge features
**File Location:** `/tasks/0001-prd-tracebase-mvp.md`

> **Strategic Shift:** This PRD has been expanded from a simple consent management MVP to a comprehensive AI data compliance suite. The core MVP (Section 4) remains unchanged, but new advanced features (Section 13) position Tracebase as the definitive "Truth Layer" for the AI data economy, supporting both US (CCPA) and EU (GDPR, EU AI Act) regulations.

---

## 1. Introduction/Overview

### Problem Statement
AI companies collect vast amounts of user data for training models and product improvement, but lack a standardized, verifiable way to prove that data was ethically and legally obtained. When these companies want to monetize their datasets through data marketplaces, buyers have no reliable method to verify consent provenance, creating legal liability and trust issues on both sides.

Current solutions (OneTrust, DataGrail) focus on website cookie consent and are not designed for AI data pipelines, training datasets, or data marketplace transactions.

### Solution
Tracebase provides **portable, blockchain-verified consent proofs** that enable:
1. **AI startups** to collect granular user consent with immutable proof anchored on Midnight blockchain
2. **Data marketplaces** to verify consent coverage of any dataset before purchase
3. **Regulatory compliance** (CCPA, FTC) through auditable consent trails

All blockchain infrastructure (proof server, Midnight node, batch anchoring) is hosted and managed by Tracebase as a SaaS service. Companies integrate via SDK and dashboard only — no Docker containers, no node infrastructure, no crypto wallet management.

Think of it as "Stripe for compliance" - developers integrate in minutes, get cryptographic proof of consent, and can demonstrate this proof to partners, auditors, and customers.

### Core Value Proposition
- **For AI Startups:** Monetize training data with verifiable consent + pass regulatory audits
- **For Data Marketplaces:** Reduce liability by verifying consent before purchasing datasets
- **Network Effect:** More startups using Tracebase = more verified datasets = more valuable for marketplaces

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

### 4.1 Consent Collection (SDK)

#### 4.1.1 JavaScript SDK - Core Functionality
**FR-1:** The system MUST provide a JavaScript SDK that can be loaded via CDN script tag:
```html
<script src="https://cdn.tracebase.io/v1/tracebase.min.js"></script>
```

**FR-2:** The SDK MUST support initialization with API key:
```javascript
Tracebase.init({
  apiKey: 'tb_live_...',
  environment: 'production' // or 'test'
})
```

**FR-3:** The SDK MUST provide a `recordConsent()` method that accepts:
- `userId` (string, required) - company-provided user identifier
- `purposes` (array of strings, required) - e.g., `['ml_training', 'analytics', 'product_improvement']`
- `dataTypes` (array of strings, required) - e.g., `['chat_messages', 'voice_recordings', 'user_profile']`
- `retentionPeriod` (string, optional) - e.g., `'2_years'`, `'5_years'`, `'indefinite'`
- `metadata` (object, optional) - custom key-value pairs

**FR-4:** The `recordConsent()` method MUST return a promise that resolves with:
```javascript
{
  consentId: 'uuid-v4',
  proofUrl: 'https://tracebase.io/proof/{consentId}',
  timestamp: 'ISO-8601 timestamp',
  status: 'pending_anchor' // or 'anchored'
}
```

**FR-5:** The SDK MUST queue consent events locally (IndexedDB for web) if backend is unreachable, and auto-retry with exponential backoff (1s, 2s, 4s, 8s, 16s max). Maximum queue size: 100 events.

**FR-6:** The SDK MUST handle offline scenarios gracefully and not block the main thread or user experience.

#### 4.1.2 Pre-Built Consent Modal

**FR-7:** The SDK MUST provide a pre-built consent modal via `Tracebase.showModal()` that:
- Displays company name and logo (configured in dashboard)
- Shows clear description of data collection purposes
- Presents granular checkboxes for each purpose (users can opt-in/out individually)
- Shows data types being collected
- Displays retention period
- Includes "Do Not Sell My Personal Information" toggle (CCPA requirement)
- Has clear "Accept" and "Decline" buttons
- Shows "Verified by Tracebase" badge with blockchain icon

**FR-8:** The modal MUST be customizable via configuration:
```javascript
Tracebase.showModal({
  policyId: 'policy-uuid',
  onAccept: (consent) => { /* callback */ },
  onDecline: () => { /* callback */ },
  theme: 'light' // or 'dark'
})
```

**FR-9:** The modal UI MUST be CCPA and FTC compliant:
- Clear, conspicuous text (minimum 12px font)
- No dark patterns (equal visual weight for Accept/Decline)
- Plain language (no legal jargon in primary text)
- Specific purposes listed (not generic "we collect data")

**FR-10:** The modal MUST be responsive and work on mobile devices (320px min width).

#### 4.1.3 Revocation

**FR-11:** The SDK MUST provide a `revokeConsent()` method:
```javascript
Tracebase.revokeConsent(consentId, reason)
```

**FR-12:** The `revokeConsent()` method MUST accept:
- `consentId` (string, required)
- `reason` (string, optional) - e.g., "user_request", "account_deletion"

**FR-13:** Revocation MUST update the consent status to "revoked" and create a blockchain-anchored revocation record.

**FR-14:** The system MUST support batch revocation via `revokeUserConsents(userId)` - revokes all consents for a given user (for account deletion scenarios).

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

**FR-29:** `GET /api/v1/verify/:consent_id` - Verify single consent (with real on-chain proof)
- **Auth:** Public (no auth required)
- **Behavior:** For anchored consents, the backend calls the hosted proof server to verify the Merkle proof against the on-chain root hash. This is real blockchain verification, not a database lookup.
- **Response:** 200 OK
```json
{
  "valid": true,
  "consent_id": "uuid",
  "user_id_hash": "sha256...",
  "policy_version": "v1.0",
  "purposes": ["ml_training"],
  "data_types": ["chat_messages"],
  "timestamp": "ISO-8601",
  "blockchain_proof": {
    "tx_id": "midnight-tx-12345",
    "block_number": 123456,
    "merkle_root": "sha256...",
    "merkle_proof": ["hash1", "hash2", ...],
    "on_chain": true
  },
  "revoked": false
}
```

### 4.3 Blockchain Integration (Midnight) — Hosted Proof Server Architecture

> **Architecture Decision:** The proof server and blockchain infrastructure are hosted by Tracebase as a managed service. Companies do NOT run their own proof servers, Midnight nodes, or Docker containers. They integrate exclusively via the SDK and dashboard. This is a SaaS model — Tracebase owns and operates all blockchain infrastructure.

#### 4.3.1 Hosted Proof Server

**FR-30:** The system MUST provide a Tracebase-hosted proof server (`proof.tracebase.io`) that handles all ZK-proof generation, blockchain anchoring, and on-chain verification. Companies MUST NOT be required to run Docker containers, Midnight nodes, or any blockchain infrastructure.

**FR-30a:** The hosted proof server MUST expose the following internal services:
- **Batch Anchoring Worker** — Collects pending consents every 15 minutes, builds Merkle trees, anchors root hashes to Midnight blockchain
- **On-Chain Verification** — Verifies Merkle proofs against anchored root hashes on-chain (not just database lookup)
- **Proof Generation** — Generates ZK-proofs for selective disclosure queries (Phase 2+)

**FR-30b:** The SDK MUST connect to the hosted proof server for real-time verification:
```
SDK → api.tracebase.io/v1/verify/{consent_id}
                ↓
    Tracebase Backend → proof.tracebase.io (internal)
                ↓
    Midnight Blockchain (on-chain Merkle root verification)
                ↓
    Returns: {verified: true, blockchain_tx_id, merkle_proof, on_chain: true}
```

**FR-30c:** The dashboard "Verify on Blockchain" button MUST call the same hosted proof endpoint, providing real on-chain verification — not just a database lookup.

#### 4.3.2 Batch Anchoring

**FR-31:** Consent anchoring MUST use **batch processing** (every 15 minutes) to minimize blockchain costs:
- Collect all pending consents in batch window
- Create Merkle tree of consent hashes
- Anchor Merkle root to Midnight via the hosted proof server
- Store Merkle proof path for each consent

**FR-32:** During development (before Midnight integration), the system MUST use **mock blockchain responses** via factory pattern:
- Generate fake transaction IDs
- Return fake blockchain proofs
- Flag as "simulated" in database
- Toggle via `USE_MOCK_BLOCKCHAIN` environment variable

**FR-33:** The system MUST migrate all existing mock proofs to real Midnight blockchain:
- Run migration script to re-anchor all consents
- Update blockchain_tx_id fields
- Mark migration status

#### 4.3.3 On-Chain Verification (Real Blockchain Proof)

**FR-34:** The `GET /api/v1/verify/{consent_id}` endpoint MUST perform **real on-chain verification** when the consent is anchored:
1. Look up the consent record and its Merkle proof path from the database
2. Call the hosted proof server to verify the Merkle proof against the on-chain root hash
3. Return the verification result with `on_chain: true` flag
4. If the consent is `pending_anchor`, return `{valid: true, status: "pending_anchor", on_chain: false}`

**FR-34a:** The system MUST store in database:
- `proof_hash` - SHA-256 of consent JSON
- `blockchain_tx_id` - Midnight transaction ID
- `merkle_proof` - JSON array of hashes for Merkle proof path
- `merkle_root` - Root hash anchored to blockchain
- `block_number` - Midnight block number
- `anchored_at` - timestamp of blockchain confirmation

**FR-35:** The system MUST handle blockchain failures gracefully:
- If Midnight is down, queue consents for anchoring
- Retry failed anchors every 30 minutes for up to 24 hours
- Alert admin if anchoring fails >1 hour
- Consent status remains "pending_anchor" until successful

**FR-36:** Revocations MUST also be blockchain-anchored (same batch process as consents).

### 4.4 Dashboard

#### 4.4.1 Authentication & User Management

**FR-37:** Dashboard MUST use Supabase Auth with email/password authentication.

**FR-38:** Dashboard MUST support user signup with email verification.

**FR-39:** Dashboard MUST support password reset via email.

**FR-40:** Dashboard MUST have role-based access control:
- **Admin** - full access (create policies, view all data, manage API keys)
- **Compliance** - view consents, export reports, no policy creation
- **Developer** - view API keys, test data only
- **Viewer** - read-only analytics

(Note: MVP only implements Admin role; others in post-MVP)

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

**FR-51a:** The "Verify on Blockchain" button MUST perform real on-chain verification by calling the hosted proof server (via `GET /api/v1/verify/{consent_id}`), not just a database lookup. The result MUST clearly indicate whether verification was performed on-chain (`on_chain: true`) or is pending anchor.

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

**TC-1:** **Backend:** FastAPI (Python 3.11+)
- Use async/await for all database and blockchain operations
- Pydantic for request/response validation
- Auto-generated OpenAPI docs at `/docs`

**TC-2:** **Database:** Supabase (PostgreSQL)
- Use Supabase Auth for dashboard authentication
- Use Supabase client libraries for database access
- Enable Row Level Security (RLS) for multi-tenancy

**TC-3:** **Frontend:** React 18 + Vite + Tailwind CSS
- TypeScript for type safety
- React Router for navigation
- TanStack Query (React Query) for API state management
- Zustand for global state (user auth, company context)

**TC-4:** **SDK:** TypeScript compiled to ES5
- Rollup for bundling (better tree-shaking than Webpack)
- Target: ES5 for maximum browser compatibility
- Polyfills: None (keep bundle small, assume modern browsers)

**TC-5:** **Hosting:** Railway
- Deploy backend + frontend in single monorepo
- Use Railway's PostgreSQL addon (or connect to Supabase)
- Environment variables for secrets

**TC-6:** **CDN:** Cloudflare
- Host SDK bundle on Cloudflare CDN
- Automatic minification and compression
- Global distribution for low latency

**TC-7:** **Blockchain:** Midnight (testnet for MVP)
- Use Midnight Python SDK
- Store private keys in environment variables (not in database)
- Use testnet tokens for development (zero cost)

### 7.2 Architecture Decisions

**TC-8:** **Monorepo structure:**
```
/tracebase
  /backend          # FastAPI application
  /frontend         # React dashboard
  /sdk              # TypeScript SDK
  /contracts        # Midnight smart contracts
  /docs             # Documentation
  /scripts          # Migration, deployment scripts
```

**TC-9:** **Batch anchoring implementation:**
- Cron job runs every 15 minutes
- Fetch all consents with `status='pending_anchor'`
- Build Merkle tree (use `merkletools` Python library)
- Anchor root hash to Midnight
- Update all consents with `blockchain_tx_id` and `merkle_proof`

**TC-10:** **Offline SDK queue:**
- Use IndexedDB for web (via `idb` library)
- Store failed requests with retry count
- Background sync when connection restored
- Clear queue after successful sync or 100 items reached

**TC-11:** **API versioning:**
- All endpoints prefixed with `/api/v1/`
- Version in URL path (not header)
- Never break v1 API; create v2 when needed

### 7.3 Dependencies

**Backend (Python):**
- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `supabase` - Database client
- `pydantic` - Data validation
- `python-jose` - JWT handling
- `passlib` - Password hashing
- `midnight-sdk` - Blockchain integration
- `merkletools` - Merkle tree generation

**Frontend (React):**
- `react` + `react-dom`
- `react-router-dom` - Routing
- `@tanstack/react-query` - API state
- `zustand` - Global state
- `recharts` - Charts for analytics
- `@supabase/supabase-js` - Supabase client
- `tailwindcss` - Styling

**SDK (TypeScript):**
- `idb` - IndexedDB wrapper
- No other dependencies (keep bundle small)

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

### Week 1: Backend + Infrastructure
- Day 1-2: Setup FastAPI + Supabase + Railway deployment
- Day 3-4: Implement consent API endpoints (FR-18 to FR-22)
- Day 5: Implement policy API endpoints (FR-23 to FR-27)
- Day 6: Implement verification API (FR-28, FR-29)
- Day 7: Mock blockchain integration + database migrations

**Deliverable:** Fully functional API with mock blockchain (testable via Postman/Curl)

### Week 2: SDK + Consent Collection
- Day 1-2: Build TypeScript SDK core (FR-1 to FR-6)
- Day 3-4: Build pre-built consent modal (FR-7 to FR-10)
- Day 5: Implement offline queue + retry logic (FR-5)
- Day 6: SDK testing + CDN deployment
- Day 7: Documentation + example integration

**Deliverable:** Working SDK that developers can integrate in <10 minutes

### Week 3: Dashboard + Verification Features
- Day 1-2: Dashboard authentication + API keys page (FR-37 to FR-41)
- Day 3: Policies page + create/edit forms (FR-42 to FR-43)
- Day 4: Consents page + details view (FR-44 to FR-45)
- Day 5: Basic analytics page (FR-46)
- Day 6: Public proof pages (FR-50 to FR-54)
- Day 7: Revocation API + UI (FR-11 to FR-14)

**Deliverable:** Full dashboard + proof pages (complete product except real blockchain)

### Week 4: Midnight Integration + Launch Prep
- Day 1-2: Write + deploy Midnight smart contract
- Day 3-4: Integrate real blockchain (replace mock)
- Day 5: Migration script for existing consents
- Day 6: End-to-end testing + bug fixes
- Day 7: Documentation + launch prep

**Deliverable:** Production-ready MVP with real blockchain anchoring

---

## 11. Risks & Mitigation

**Risk 1:** Midnight blockchain integration is more complex than expected
- **Mitigation:** Mock blockchain in Week 1-2 allows product validation without blockchain dependency. Can extend mock if needed.

**Risk 2:** No beta customers want to test during MVP build
- **Mitigation:** Start customer outreach Week 1 (parallel to development). Show mockups/prototypes for early feedback.

**Risk 3:** CCPA compliance requirements are more complex than anticipated
- **Mitigation:** Legal review of consent modal copy and API responses by compliance expert (Week 2). Budget 2-3 days for revisions.

**Risk 4:** Verification API performance issues with large datasets (100k+ users)
- **Mitigation:** Database indexing optimization. Implement pagination/chunking if needed. Load testing Week 3.

**Risk 5:** Blockchain anchoring costs are prohibitively expensive
- **Mitigation:** Batching reduces costs 100x. If still too expensive, explore alternative chains or delay batches (every 1 hour vs 15 min).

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
- Core consent collection + blockchain anchoring
- CCPA compliance endpoints
- Basic dashboard + API keys
- Dataset verification API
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