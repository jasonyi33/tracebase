# Product Mission

## Pitch
Tracebase is a blockchain-verified consent management platform that helps AI companies and data marketplaces prove ethical data collection by providing portable, immutable consent proofs anchored on Midnight blockchain - enabling developers to integrate compliance in under 10 minutes while creating verifiable trust in AI training datasets.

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

### AI Companies Lack Verifiable Consent Provenance
AI companies collect vast amounts of user data for training models, but lack a standardized, cryptographically verifiable way to prove that data was ethically and legally obtained. When these companies attempt to monetize datasets through marketplaces, buyers have no reliable method to verify consent coverage, creating legal liability and trust issues on both sides. Current consent management solutions (OneTrust, DataGrail, Osano) focus exclusively on website cookie consent and GDPR compliance for marketing teams - they are not designed for AI data pipelines, training datasets, or data marketplace verification flows.

**The result**: AI startups cannot prove their data is ethically sourced, data marketplaces cannot verify consent before purchases, and end users have no transparency or control over how their data is used in AI training.

**Our Solution**: Tracebase provides blockchain-verified consent proofs that create an immutable, portable record of each consent event. Developers integrate our SDK in under 10 minutes to collect granular consent (purposes and data types), and each consent is anchored to Midnight blockchain with Merkle tree batching for cost efficiency. Data marketplaces can verify entire datasets via API in under 5 seconds, checking consent coverage and detecting revocations before purchase. This creates a two-sided network effect: more startups using Tracebase means more verified datasets, making the verification service more valuable for marketplaces.

## Differentiators

### Blockchain-Anchored Immutable Proof
Unlike traditional consent management platforms that store consent in mutable databases, we anchor consent hashes to Midnight blockchain using batch Merkle tree processing. This provides cryptographic proof that consent events cannot be backdated, tampered with, or deleted - satisfying regulatory auditors and creating buyer trust in data marketplaces. Each consent event receives a public proof URL with blockchain transaction verification.

### Sub-10-Minute Integration Time
Our JavaScript SDK and pre-built CCPA-compliant consent modal enable developers to go from zero to collecting verified consent in under 10 minutes. We provide simple API methods (recordConsent, revokeConsent) with offline queue support and automatic retry logic, making integration frictionless compared to complex compliance platforms that require weeks of implementation.

### Two-Sided Marketplace Network Effect
We solve both sides of the AI data marketplace: startups collect consent with our SDK, marketplaces verify consent with our API. As more startups adopt Tracebase, more datasets become verifiable, increasing the value proposition for marketplaces. As more marketplaces require Tracebase verification, more startups are incentivized to integrate. This creates a powerful network effect that existing consent tools cannot replicate.

### Granular Consent for AI Use Cases
We enable purpose-specific and data-type-specific consent (e.g., "consent to ML training but not marketing" or "consent to chat messages but not voice recordings"). This granularity is critical for CCPA compliance and AI ethics, allowing users to make informed decisions and companies to prove they respect user preferences. Traditional cookie consent tools only support binary "accept all / reject all" which is insufficient for AI training datasets.

### Dataset Verification API for Marketplaces
We provide a dedicated verification API that accepts user ID lists and required purposes/data types, returning coverage percentage, missing consents, revocations, and compliance scores. This enables data marketplaces to integrate automated consent verification into their listing pipelines, reducing manual legal review and providing instant feedback to dataset sellers. No other consent platform provides this marketplace-focused verification layer.

## Key Features

### Core Features
- **JavaScript SDK with CDN Distribution**: Developers load our SDK via script tag, initialize with API key, and call recordConsent() to capture user consent with offline queue support and automatic retry logic.
- **Pre-Built CCPA Consent Modal**: Drop-in consent UI with company branding, granular purpose checkboxes, "Do Not Sell" toggle, and equal-weight Accept/Decline buttons - all FTC compliant out of the box.
- **Blockchain Batch Anchoring**: Automatic batch processing every 15 minutes anchors consent hashes to Midnight blockchain using Merkle trees, providing cost-efficient immutable proof.
- **Public Proof Pages**: Every consent receives a shareable proof URL showing verification badge, blockchain transaction link, timestamp, purposes, and downloadable PDF certificate.
- **CCPA Compliance Endpoints**: API endpoints for Right to Delete (batch revoke all user consents) and Right to Know (export all user consent data as JSON).

### Verification Features
- **Dataset Verification API**: Accepts list of user IDs and required purposes/data types, returns coverage percentage, missing consents, revocation list, and compliance score (A+ to F scale).
- **Single Consent Verification**: Public API endpoint to verify individual consent events with blockchain proof validation - requires no authentication for transparency.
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
