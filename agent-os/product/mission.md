# Product Mission

## Pitch
Tracebase is the **"Truth Layer" for the AI data economy**—a zero-knowledge compliance suite that helps AI companies and data marketplaces prove ethical data collection through cryptographic verification. Built on Midnight blockchain's dual-state architecture, we provide portable, immutable consent proofs and selective disclosure capabilities that satisfy both US (CCPA) and EU (GDPR, EU AI Act) regulations. All blockchain infrastructure (proof server, Midnight node, batch anchoring) is hosted and managed by Tracebase — companies never run Docker containers or manage crypto wallets. Developers integrate in under 10 minutes via SDK to collect verified consent, while data traders use zero-knowledge proofs to demonstrate dataset compliance (copyright clearance, bias checks, source provenance) without exposing proprietary information—creating verifiable trust in AI training datasets with mathematical non-repudiation that centralized competitors cannot match.

## Users

### Primary Customers
- **AI Startup Developers**: Teams building AI products who need to collect user consent for training data and prove data provenance to partners and buyers.
- **Data Marketplace Operators**: Platforms that buy, sell, or list AI training datasets who need to verify consent coverage before transactions to reduce legal liability.

### User Personas

**Emily Chen, ML Engineer at AI Startup** (28-35)
- **Role:** Senior ML Engineer at 12-person AI chatbot startup
- **Context:** Building training pipeline for conversational AI, preparing to monetize dataset through marketplace
- **Pain Points:**
  - No standardized way to prove training data has user consent
  - Existing consent tools (OneTrust, DataGrail) focus on cookies, not AI data pipelines
  - Data marketplaces require proof of consent before purchasing datasets
  - Manual consent tracking is error-prone and not auditable
  - Regulatory audits (CCPA, FTC) require immutable consent trails
- **Goals:**
  - Collect granular user consent (specific purposes and data types)
  - Generate cryptographic proof for each consent event
  - Pass regulatory compliance audits
  - Monetize training data with verifiable consent coverage

**Marcus Rodriguez, Compliance Lead at Data Marketplace** (32-40)
- **Role:** Head of Legal & Compliance at data marketplace platform
- **Context:** 50-person startup connecting dataset sellers with AI companies, processing 100+ dataset listings per month
- **Pain Points:**
  - Sellers provide datasets with claims of "user consent" but no proof
  - Legal liability if datasets are later found to violate privacy laws
  - Manual verification of consent is time-consuming and unreliable
  - No standardized consent verification API across different sellers
- **Goals:**
  - Verify consent coverage of datasets before listing (automated API calls)
  - See granular breakdown of what purposes/data types have consent
  - Detect revoked consents that invalidate datasets
  - Reduce legal liability through auditable verification trails

**Sarah Johnson, Product End User** (22-45)
- **Role:** User of AI-powered applications
- **Context:** Uses multiple AI apps (chatbots, voice assistants, recommendation engines)
- **Pain Points:**
  - Unclear what data is collected and how it's used
  - No control over specific uses (can't consent to product improvement but decline data sales)
  - No proof that consent choices were recorded
  - Difficult to revoke consent or exercise data deletion rights
- **Goals:**
  - Understand clearly what data is collected and why
  - Provide granular consent (yes to some uses, no to others)
  - Trust that consent is recorded immutably
  - Exercise CCPA rights (Do Not Sell, Right to Delete)

**David Kim, Compliance Officer at Enterprise AI Company** (35-50)
- **Role:** VP of Legal & Compliance at 200-person AI company
- **Context:** Managing compliance for multiple AI products, preparing for SOC 2 audit
- **Pain Points:**
  - Responding to regulatory audits requires producing consent records
  - Need to prove consent history over time (when collected, when revoked)
  - Tracking policy version changes is manual and error-prone
  - No immutable audit trail (database records can be modified)
- **Goals:**
  - Generate audit reports showing all consent events with timestamps
  - Track revocation history to prove CCPA compliance
  - Manage policy versions with clear change history
  - Provide blockchain-anchored proof that satisfies auditors

## The Problem

### The AI Data Economy Faces a Trust Crisis
The burgeoning AI data economy stands at a precipice. As demand for high-quality datasets for LLM training and RAG systems accelerates, the underlying infrastructure for trust and compliance is fracturing. The market faces a tripartite crisis:

**1. Opacity of Data Lineage (Copyright Litigation Risk)**
- AI companies lack verifiable proof that training data has proper licensing and copyright clearance
- EU AI Act Article 53 mandates detailed summaries of training content and respect for Text-and-Data-Mining (TDM) opt-outs
- Current "black box" models create massive liability exposure—copyright holders can sue for billions in damages
- Manual tracking of millions of data sources is impossible; verification requires cryptographic proof

**2. Regulatory Fragmentation (GDPR vs. CCPA vs. EU AI Act)**
- GDPR (EU) requires "Right to be Forgotten" but blockchain is immutable—creating fundamental incompatibility
- EU AI Act Articles 10, 12, 19 mandate automatic logging, bias mitigation, and tamper-evident audit trails for high-risk AI
- CCPA (California) requires granular consent and "Do Not Sell" opt-outs
- Current solutions focus on single jurisdictions; global AI companies need unified compliance

**3. Erosion of Trust (Data Marketplace Verification)**
- Data buyers must trust sellers' claims about consent coverage, bias checks, and source provenance with no independent verification
- Sellers are reluctant to expose proprietary licensing agreements or supply chains to prove compliance
- Centralized compliance platforms rely on "trust us" databases that can be tampered with by administrators
- No cryptographic non-repudiation—logs can be backdated or altered to hide non-compliance

**The Centralized Competitor Weakness:**
Current market leaders (OneTrust, Credo AI, DataGrail) offer administrative logging but fundamentally lack:
- **Cryptographic Verifiability**: Their databases are mutable; admins can alter logs
- **Zero-Knowledge Capabilities**: Cannot prove dataset properties (e.g., "bias score < 0.2") without exposing the dataset
- **GDPR-Compatible Blockchain**: Cannot provide immutable audit trails while satisfying "Right to be Forgotten"
- **Marketplace Network Effects**: No two-sided platform connecting data providers and buyers

**Our Solution: The "Truth Layer" for AI Data**

Tracebase leverages Midnight blockchain's unique dual-state architecture to solve the "Privacy Trilemma":
- **Traditional Databases**: Fast but mutable (no non-repudiation)
- **Public Blockchains**: Immutable but expose private data (GDPR-incompatible)
- **Midnight's Dual-State**: Immutable proofs (Public State) + private data (Private State) = verifiable + compliant

**Phase 1 (MVP - Months 1-3):** Blockchain-verified consent management
- Developers integrate SDK in <10 minutes to collect granular consent (purposes + data types)
- Each consent anchored to Midnight with Merkle tree batching for cost efficiency
- All blockchain infrastructure hosted by Tracebase (proof server, Midnight node, batch anchoring) — companies never touch Docker or crypto
- Real on-chain verification via hosted proof server — not just database lookups
- Data marketplaces verify datasets via API in <5 seconds
- Two-sided network effect: more startups using Tracebase = more verified datasets

**Phase 2+ (Advanced Features):** Zero-knowledge compliance suite
- **Data Passport**: Prove dataset compliance (copyright, bias, source) via ZK-proofs without exposing contracts
- **GDPR-Native Consent**: Dual-state architecture satisfies "Right to be Forgotten" + immutable audit trail
- **Toxic-Data-Free KYC**: Accept reusable ZK-identity proofs without storing passports/IDs
- **Forensic Audit Trails**: Tamper-evident logging for EU AI Act Article 12 compliance
- **Compliance Oracle**: Real-time monitoring of regulatory changes with automatic status updates

## Differentiators

### 1. Cryptographic Non-Repudiation (vs. OneTrust's "Trust Us" Model)
Unlike traditional platforms that store consent in mutable databases, we anchor consent hashes to Midnight blockchain using batch Merkle tree processing. This provides **mathematical proof** that consent events cannot be backdated, tampered with, or deleted by platform administrators. In high-stakes AI litigation (copyright lawsuits, regulatory audits), our blockchain-anchored proofs serve as independent, forensic-grade evidence—OneTrust relies on "our database says so" which can be challenged in court.

### 2. Zero-Knowledge Selective Disclosure (vs. All-or-Nothing Verification)
We enable data traders to **prove dataset properties without exposing proprietary information** using Midnight's zk-SNARKs:
- Prove "copyright cleared for commercial use" without revealing licensing agreements
- Prove "bias score < 0.2" without exposing the dataset itself
- Prove "source from verified providers" without disclosing supply chain

Competitors require full data disclosure for verification—we provide cryptographic assertions that protect trade secrets while building buyer trust.

### 3. GDPR-Compatible Blockchain (vs. Immutability Paradox)
Midnight's dual-state architecture solves the fundamental conflict between blockchain immutability and GDPR's "Right to be Forgotten":
- **Private State**: User PII stored locally, deletable on demand
- **Public State**: Cryptographic proofs on-chain, mathematically dissociated from personal data

When a user requests erasure, we delete Private State while Public State proofs remain as anonymized audit evidence. This makes Tracebase the only "GDPR-proof" blockchain compliance solution—other chains require complex workarounds that compromise security.

### 4. Toxic-Data-Free KYC (vs. Honeypot Risk)
We accept **reusable ZK-identity proofs** from trusted KYC providers, allowing users to prove age/residency/business-license without uploading documents to our platform. This minimizes our "toxic data" liability—if we don't hold passport scans, we can't lose them in a hack. Centralized competitors accumulate millions of sensitive documents that become breach targets.

### 5. Two-Sided Marketplace Network Effect (vs. Single-Sided Tools)
We solve both sides of the AI data marketplace: startups collect consent with our SDK, marketplaces verify consent with our API. As more startups adopt Tracebase, more datasets become verifiable, increasing value for marketplaces. As more marketplaces require Tracebase verification, more startups integrate. This creates winner-take-all dynamics that existing single-sided consent tools cannot replicate.

### 6. EU AI Act Compliance-Native (vs. US-Only Focus)
We're architected from the ground up for EU AI Act Articles 10, 12, 19, 53:
- **Article 53 (Copyright Transparency)**: Track TDM opt-out compliance for all training sources
- **Article 12 (Automatic Logging)**: Tamper-evident audit trails with blockchain anchoring
- **Article 10 (Data Governance)**: ZK-proofs for bias mitigation without exposing datasets
- **Article 19 (Conformity Assessment)**: Generate compliance reports for EU AI Office audits

Competitors focus on CCPA/cookie consent—we address the $50B+ EU regulatory market.

### 7. Developer Velocity (Compact Language vs. Circom/Rust ZK)
Midnight's Compact language is TypeScript-based, allowing us to tap the vast pool of web developers (largest demographic globally) rather than hunting for scarce ZK engineers. We can build custom compliance modules rapidly (e.g., "Article 53 copyright verifier") and offer a seamless integration: `import midnight_compliance; mc.prove_bias_check(dataset)`. Traditional ZK development has a 6-12 month learning curve.

### 8. Predictable SaaS Economics (DUST/NIGHT vs. Volatile Gas Fees)
Midnight's dual-token model (NIGHT generates non-transferable DUST for gas) enables SaaS-style subscriptions without crypto volatility exposure. We hold NIGHT to generate DUST, subsidizing user transactions. Clients pay flat fiat fees ($500/month for unlimited proofs) without wallets or gas fee spikes. All blockchain infrastructure (proof server, Midnight node, batch anchoring) is hosted by Tracebase — companies never manage Docker containers, run nodes, or deal with crypto. Ethereum-based competitors expose clients to unpredictable operational costs and infrastructure complexity.

## Key Features

### Core Features
- **JavaScript SDK with CDN Distribution**: Developers load our SDK via script tag, initialize with API key, and call recordConsent() to capture user consent with offline queue support and automatic retry logic.
- **Pre-Built CCPA Consent Modal**: Drop-in consent UI with company branding, granular purpose checkboxes, "Do Not Sell" toggle, and equal-weight Accept/Decline buttons - all FTC compliant out of the box.
- **Blockchain Batch Anchoring**: Automatic batch processing every 15 minutes anchors consent hashes to Midnight blockchain using Merkle trees via the Tracebase-hosted proof server, providing cost-efficient immutable proof. Companies never manage blockchain infrastructure.
- **Public Proof Pages**: Every consent receives a shareable proof URL showing verification badge, blockchain transaction link, timestamp, purposes, and downloadable PDF certificate. "Verify on Blockchain" performs real on-chain Merkle proof verification.
- **Hosted Proof Server**: All ZK-proof generation, batch anchoring, and on-chain verification runs on Tracebase infrastructure (`proof.tracebase.io`). SDK and dashboard connect to the hosted service — no Docker containers required.
- **CCPA Compliance Endpoints**: API endpoints for Right to Delete (batch revoke all user consents) and Right to Know (export all user consent data as JSON).

### Verification Features
- **Dataset Verification API**: Accepts list of user IDs and required purposes/data types, returns coverage percentage, missing consents, revocation list, and compliance score (A+ to F scale).
- **Single Consent Verification (On-Chain)**: Public API endpoint to verify individual consent events with **real on-chain Merkle proof verification** via the hosted proof server — not just a database lookup. Returns `on_chain: true` flag for anchored consents.
- **Revocation Detection**: Verification API identifies consents that were revoked after dataset creation, alerting marketplaces to potentially invalid data.

### Dashboard Features
- **API Key Management**: Dashboard displays publishable and secret keys with masked reveal, copy-to-clipboard, and separate test/live environments.
- **Policy Management**: Create and version consent policies defining purposes, data types, retention periods - each update auto-increments version number.
- **Consent Event Browser**: Paginated table of all consent events with search by user ID, filter by status (pending/anchored/revoked), and click-through to full details.
- **Analytics Dashboard**: Real-time metrics showing total consents, active consents, revocation rate, consents by purpose (pie chart), consents by data type (bar chart), and anchoring status.
- **Revocation Tools**: One-click consent revocation with reason tracking, or batch revoke all consents for a user (CCPA deletion compliance).

### Advanced Features
- **Offline Queue with IndexedDB**: SDK queues failed consent events locally when backend is unreachable, automatically retrying with exponential backoff when connection restores.
- **Merkle Proof Generation**: Each consent in a batch receives a Merkle proof path, enabling independent verification that the consent was included in the blockchain-anchored batch.
- **Granular Purpose and Data Type Taxonomy**: Predefined taxonomy (ml_training, analytics, product_improvement, marketing, data_sharing) and (chat_messages, voice_recordings, user_profile, usage_data, location_data) with extensibility for custom types.
- **Policy Versioning**: Automatic version management for consent policies, tracking which policy version each consent was collected under - critical for audit trails.

## Success Metrics

### Product-Market Fit Indicators
- **Integration Time**: 95% of developers complete first consent recording in under 10 minutes from SDK docs to live implementation
- **Beta Adoption**: 3-5 AI startups actively collecting consents and 1-2 data marketplaces using verification API within 4 weeks of MVP launch
- **Two-Sided Growth**: At least one marketplace explicitly requests Tracebase verification from dataset sellers (proving network effect)
- **Retention**: 80%+ of beta customers still active after 60 days (proving product stickiness)

### Technical Performance
- **API Response Times**: consent recording <200ms (p95), dataset verification <5s for 100k users (p95), dashboard loads <2s (p95)
- **SDK Bundle Size**: <50KB gzipped (ensures fast page loads)
- **Blockchain Anchoring Success**: >99% of consents successfully anchored within 24 hours
- **Uptime**: >99.5% API uptime excluding planned maintenance

### Compliance and Trust
- **CCPA Coverage**: 100% of consents include purpose and data type granularity (required for "Right to Know" compliance)
- **Revocation Rate**: <5% (indicates users trust the system and make informed consent decisions)
- **Audit Readiness**: All consent events have blockchain proofs accessible via public URL (satisfies regulatory audit requirements)

### Business Validation
- **Willingness to Pay**: At least 1 beta customer expresses intent to convert to paid plan post-trial
- **Verification Volume**: 10+ dataset verification API calls from marketplaces (proving marketplace value proposition)
- **Consent Volume**: 100+ consents collected across all beta customers (demonstrating SDK adoption at scale)
- **Word-of-Mouth**: Startups mention Tracebase verification when approaching marketplaces without prompting (proving brand recognition)
