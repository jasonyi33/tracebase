# Tracebase Product Feature Summary
## Comprehensive Analysis for Customer Targeting

**Document Purpose:** This document provides a complete inventory of Tracebase features to help identify and analyze potential customer segments based on their specific needs.

---

## Executive Summary

Tracebase is a **blockchain-native consent management platform** built specifically for AI companies and data marketplaces. It provides immutable, cryptographically-verified consent proofs using Midnight blockchain technology, with developer-first SDK integration and multi-regulation compliance out-of-the-box.

**Core Value Proposition:**
- Prove ethical data sourcing with blockchain-verified consent
- Integrate in <10 minutes with developer-friendly SDK
- Support 4 major privacy regulations automatically
- Reduce compliance costs by 60-70% vs. legacy solutions

---

## Table of Contents

1. [Consent Collection Features](#1-consent-collection-features)
2. [Blockchain & Verification Features](#2-blockchain--verification-features)
3. [Compliance & Regulation Features](#3-compliance--regulation-features)
4. [Developer Tools & SDK](#4-developer-tools--sdk)
5. [Dashboard & Analytics](#5-dashboard--analytics)
6. [Data Marketplace Features](#6-data-marketplace-features)
7. [Enterprise Features](#7-enterprise-features)
8. [Feature-to-Customer Mapping](#8-feature-to-customer-mapping)

---

## 1. Consent Collection Features

### 1.1 Pre-Built Consent Modal

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Drop-in UI Component** | Ready-to-use consent modal with professional design | Deploy in minutes, no design work needed |
| **Multi-Regulation Display** | Automatically adapts content for GDPR/CCPA/LGPD/PIPEDA | Single implementation for global compliance |
| **Granular Purpose Selection** | Checkboxes for individual purposes (ML training, analytics, etc.) | Users control exactly what they consent to |
| **Data Type Transparency** | Clear display of data types being collected | Builds user trust through transparency |
| **Retention Period Display** | Shows how long data will be kept | Required for GDPR compliance |
| **Mobile-Responsive** | Full-screen on mobile, optimized for all devices | Works on any user device |
| **Customizable Theming** | Light/dark mode, custom colors and branding | Matches your brand identity |
| **Company Branding** | Display your logo and company name | Maintains brand consistency |
| **"Verified by Tracebase" Badge** | Blockchain verification indicator | Builds user trust |

### 1.2 Consent Recording

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Instant Recording** | Consent captured in <200ms | No user experience lag |
| **Unique Consent ID** | UUID for each consent event | Easy tracking and verification |
| **User ID Hashing** | SHA-256 hashing of user IDs | Privacy-preserving storage |
| **Metadata Support** | Custom metadata fields per consent | Capture context-specific data |
| **Timestamp Tracking** | Precise ISO 8601 timestamps | Audit-ready records |
| **Policy Linking** | Each consent linked to specific policy version | Version control for compliance |

### 1.3 Consent Management

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Single Consent Revocation** | Revoke individual consent by ID | Honor user requests precisely |
| **Batch User Revocation** | Revoke all consents for a user | CCPA "Right to Delete" compliance |
| **Revocation Reason Tracking** | Record why consent was revoked | Audit trail for investigations |
| **Revocation Timestamps** | Precise revocation time recording | Prove timely response to requests |
| **Soft Delete Architecture** | Data preserved but marked revoked | Meet retention requirements |

### 1.4 Supported Consent Purposes

| Purpose ID | Display Name | Use Case |
|------------|--------------|----------|
| `ml_training` | Machine Learning Training | AI model training on user data |
| `analytics` | Analytics & Insights | Usage pattern analysis |
| `product_improvement` | Product Improvement | Feature enhancement based on feedback |
| `marketing` | Marketing Communications | Promotional communications |
| `data_sharing` | Data Sharing/Sales | Third-party data sharing or sale |

### 1.5 Supported Data Types

| Data Type ID | Display Name | Examples |
|--------------|--------------|----------|
| `chat_messages` | Chat Messages | Chatbot conversations, support tickets |
| `voice_recordings` | Voice Recordings | Voice assistant interactions, calls |
| `user_profile` | User Profile | Name, email, preferences |
| `usage_data` | Usage Data | App usage, feature interactions |
| `location_data` | Location Data | GPS, IP-based location |
| `behavioral_data` | Behavioral Data | Click patterns, session data |
| `generated_content` | Generated Content | User-created content, uploads |

### 1.6 Retention Period Options

| Period ID | Display | Duration |
|-----------|---------|----------|
| `90_days` | 90 Days | 3 months |
| `1_year` | 1 Year | 12 months |
| `2_years` | 2 Years | 24 months |
| `5_years` | 5 Years | 60 months |
| `indefinite` | Indefinite | Until revoked |

---

## 2. Blockchain & Verification Features

### 2.1 Midnight Blockchain Integration

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Immutable Anchoring** | Consent hashes stored on Midnight blockchain | Tamper-proof records that survive audits |
| **Transaction ID Tracking** | Every anchor gets blockchain TX ID | Verifiable proof on public ledger |
| **Block Number Recording** | Block number stored for each anchor | Precise timestamp verification |
| **Explorer Links** | Direct links to Midnight block explorer | Third-party verification possible |

### 2.2 Merkle Tree Optimization

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Batch Anchoring** | Groups consents into 15-minute batches | 100x cost reduction |
| **Merkle Root Storage** | Single root anchored per batch | Efficient blockchain usage |
| **Individual Proof Paths** | Each consent gets its Merkle proof | Verify any consent individually |
| **Proof Verification** | Cryptographic proof validation | Mathematical certainty of inclusion |

### 2.3 Zero-Knowledge Proofs

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Commitment-Based Storage** | Only commitments stored on-chain | No raw data exposed |
| **Privacy-Preserving Verification** | Verify consent without revealing details | Compliance without data exposure |
| **ZK Circuit Support** | Midnight Compact language ZK circuits | Future-proof privacy technology |

### 2.4 Public Verification

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Public Proof URLs** | Shareable verification links | Share proof with partners/auditors |
| **No-Auth Verification** | Anyone can verify without login | Third-party auditors can verify |
| **QR Code Generation** | QR codes for proof URLs | Easy mobile verification |
| **PDF Certificate Export** | Downloadable proof certificates | Offline audit documentation |
| **Verification API** | Programmatic verification endpoint | Automate verification workflows |

---

## 3. Compliance & Regulation Features

### 3.1 Multi-Regulation Support

| Regulation | Jurisdiction | Key Requirements Supported |
|------------|--------------|---------------------------|
| **GDPR** | EU/EEA + UK | DPO contact, legal basis, explicit consent, data retention, third-country transfers |
| **CCPA/CPRA** | California, USA | Do-not-sell link, opt-out mechanism, right to delete, right to know, minor handling |
| **LGPD** | Brazil | DPO designation, data sharing disclosure, international transfer safeguards |
| **PIPEDA** | Canada | Privacy officer, express/implied consent types, sensitivity levels |

### 3.2 GDPR-Specific Features

| Feature | Description | Article Reference |
|---------|-------------|-------------------|
| **DPO Contact Requirement** | Enforces DPO email in policy | Article 37 |
| **Legal Basis Documentation** | Records legal basis for processing | Article 6 |
| **Explicit Consent Enforcement** | Requires affirmative opt-in | Article 7 |
| **Retention Period Limits** | Enforces retention documentation | Article 5(1)(e) |
| **Third-Country Transfer Tracking** | Documents transfer mechanisms | Chapter V |
| **Automated Decision Disclosure** | Records ADM usage | Article 22 |
| **Legitimate Interest Assessment** | LIA documentation support | Article 6(1)(f) |

### 3.3 CCPA/CPRA-Specific Features

| Feature | Description | Section Reference |
|---------|-------------|-------------------|
| **"Do Not Sell" Toggle** | Modal includes opt-out toggle | 1798.120 |
| **Do-Not-Sell Link Validation** | Validates required link in policy | 1798.135 |
| **Opt-Out Link Validation** | Validates opt-out mechanism | 1798.135 |
| **Right to Delete API** | Batch revocation endpoint | 1798.105 |
| **Right to Know Export** | User data export endpoint | 1798.100 |
| **Data Sale Disclosure** | Records data sale practices | 1798.115 |
| **Minor Handling** | Special consent for under-16 | 1798.120(c) |

### 3.4 LGPD-Specific Features

| Feature | Description |
|---------|-------------|
| **DPO Email Requirement** | Enforces DPO contact |
| **Data Sharing Countries** | Documents sharing jurisdictions |
| **International Transfer Safeguards** | Records transfer mechanisms |
| **Purpose-Specific Consent** | Granular purpose consent |

### 3.5 PIPEDA-Specific Features

| Feature | Description |
|---------|-------------|
| **Privacy Officer Designation** | Records responsible officer |
| **Consent Type Selection** | Express vs. implied consent |
| **Sensitivity Level Classification** | Low/medium/high sensitivity |
| **Purpose Documentation** | Clear purpose statements |

### 3.6 Automatic Jurisdiction Detection

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **IP-Based Detection** | Detects user location from IP | Automatic regulation selection |
| **Country/Region Identification** | Identifies specific jurisdiction | Granular compliance (e.g., California vs. other US states) |
| **Regulation Recommendation** | Suggests applicable regulation | Reduces compliance decisions |
| **24-Hour Caching** | Caches detection results | Faster repeat visits |
| **Manual Override** | Can set regulation explicitly | Developer control when needed |
| **Confidence Scoring** | High/medium/low confidence levels | Transparency on detection accuracy |

### 3.7 Policy Management

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Policy Versioning** | Automatic version increment | Audit trail of policy changes |
| **Major/Minor Versions** | Major for purpose changes, minor for others | Clear change significance |
| **Version History** | Complete history of all versions | Regulatory audit support |
| **Policy Validation** | Validates against regulation requirements | Prevents non-compliant policies |
| **Multi-Policy Support** | Different policies for different products | Flexibility for complex orgs |
| **Policy Deactivation** | Soft-delete policies | Maintain history while retiring |

---

## 4. Developer Tools & SDK

### 4.1 SDK Installation Options

| Method | Code | Best For |
|--------|------|----------|
| **NPM Package** | `npm install @tracebase/sdk` | Modern JS/TS projects |
| **CDN Script** | `<script src="https://cdn.tracebase.io/v1/tracebase.min.js">` | Quick integration, legacy sites |
| **Yarn** | `yarn add @tracebase/sdk` | Yarn-based projects |

### 4.2 SDK Core Methods

| Method | Purpose | Returns |
|--------|---------|---------|
| `Tracebase.init(config)` | Initialize SDK with API key | Promise<void> |
| `Tracebase.showModal(options)` | Display consent modal | Promise<ConsentResult> |
| `Tracebase.recordConsent(data)` | Record consent programmatically | Promise<ConsentRecord> |
| `Tracebase.revokeConsent(id, reason)` | Revoke specific consent | Promise<void> |
| `Tracebase.revokeUserConsents(userId)` | Revoke all user consents | Promise<RevokeResult> |
| `Tracebase.detectRegulation()` | Get recommended regulation | Promise<Regulation> |

### 4.3 SDK Configuration Options

```javascript
Tracebase.init({
  apiKey: 'tb_live_pk_...',      // Required: Publishable API key
  environment: 'production',      // 'production' or 'test'
  theme: 'light',                 // 'light' or 'dark'
  primaryColor: '#8B5CF6',        // Custom brand color
  companyName: 'Your Company',    // Display name
  companyLogo: 'https://...',     // Logo URL
  privacyPolicyUrl: 'https://...' // Link to privacy policy
});
```

### 4.4 SDK Technical Specs

| Specification | Value |
|---------------|-------|
| **Bundle Size** | <50KB gzipped |
| **Browser Support** | ES5+ (IE11+, all modern browsers) |
| **TypeScript** | Full type definitions included |
| **Dependencies** | Zero external dependencies |
| **Loading** | Async, non-blocking |

### 4.5 Offline Support

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **IndexedDB Queue** | Failed requests queued locally | No lost consents during outages |
| **Auto-Retry** | Automatic retry when online | Seamless recovery |
| **Exponential Backoff** | 1s, 2s, 4s, 8s, 16s retry intervals | Prevents server overload |
| **Queue Limit** | Max 100 queued events | Prevents storage bloat |
| **Background Sync** | Non-blocking sync when online | No UI impact |

### 4.6 API Endpoints

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/v1/consent` | POST | Publishable | Record consent |
| `/api/v1/consent/{id}` | GET | Secret | Get consent details |
| `/api/v1/consent/{id}` | DELETE | Secret | Revoke consent |
| `/api/v1/consent/batch-revoke` | POST | Secret | Revoke all user consents |
| `/api/v1/policies` | GET/POST | Secret | Manage policies |
| `/api/v1/verify/{id}` | GET | None | Public verification |
| `/api/v1/verify/dataset` | POST | Secret | Dataset verification |
| `/api/v1/geolocation/detect` | GET | None | Jurisdiction detection |
| `/api/v1/ccpa/do-not-sell` | POST | Publishable | CCPA opt-out |
| `/api/v1/ccpa/deletion-request` | POST | Publishable | CCPA delete request |
| `/api/v1/ccpa/user-data/{id}` | GET | Publishable | CCPA data export |

### 4.7 API Key Types

| Key Type | Prefix | Use Case | Rate Limit |
|----------|--------|----------|------------|
| **Publishable (Live)** | `tb_live_pk_` | Frontend SDK, consent recording | 100/min |
| **Secret (Live)** | `tb_live_sk_` | Backend, admin operations | 1000/min |
| **Publishable (Test)** | `tb_test_pk_` | Development, testing | 100/min |
| **Secret (Test)** | `tb_test_sk_` | Development backend | 1000/min |

### 4.8 Error Handling

| Error Code | Meaning | Resolution |
|------------|---------|------------|
| `INVALID_API_KEY` | API key not recognized | Check key format and validity |
| `RATE_LIMITED` | Too many requests | Implement backoff, check Retry-After header |
| `INVALID_POLICY` | Policy ID not found | Verify policy exists and is active |
| `CONSENT_NOT_FOUND` | Consent ID not found | Check consent ID |
| `VALIDATION_ERROR` | Invalid request data | Check required fields |
| `BLOCKCHAIN_ERROR` | Blockchain unavailable | Consent queued, retry later |

---

## 5. Dashboard & Analytics

### 5.1 Dashboard Home

| Metric | Description | Value |
|--------|-------------|-------|
| **Total Consents** | All-time consent count | Real-time counter |
| **Active Consents** | Non-revoked consents | Current active |
| **Revocation Rate** | % of consents revoked | Percentage |
| **Pending Anchors** | Awaiting blockchain | Queue size |
| **Monthly Growth** | Month-over-month change | % change |
| **Weekly Growth** | Week-over-week change | % change |

### 5.2 Analytics Features

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Time Series Charts** | Consent trends over time | Visualize growth patterns |
| **Purpose Breakdown** | Pie chart of consent purposes | Understand user preferences |
| **Data Type Breakdown** | Bar chart of data types | See what data users share |
| **Status Distribution** | Active vs. revoked breakdown | Monitor revocation rates |
| **User Segments** | Engagement level grouping | Identify power users |
| **Date Range Selector** | 7d, 30d, 90d, 1y views | Flexible analysis periods |
| **Export Capability** | Download analytics data | Reporting and BI integration |

### 5.3 Consent Management UI

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Searchable List** | Search by consent ID or user hash | Quick lookup |
| **Filterable** | Filter by policy, status, date | Find specific records |
| **Sortable Columns** | Sort by any column | Organize data your way |
| **Pagination** | 50 records per page | Handle large datasets |
| **Detail View** | Click for full consent record | Complete information |
| **Inline Revocation** | Revoke directly from list | Quick action |
| **Blockchain Proof Display** | TX ID, block number, Merkle proof | Verification at a glance |

### 5.4 Policy Management UI

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Policy List** | All policies with status | Overview of policies |
| **Create Policy Modal** | Form-based policy creation | Guided creation |
| **Edit Policy** | Update with version increment | Controlled changes |
| **Version History** | View all policy versions | Audit trail |
| **Regulation Templates** | Pre-filled regulation requirements | Faster policy setup |
| **Validation Feedback** | Real-time compliance checking | Prevent mistakes |

### 5.5 API Key Management UI

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Key List** | All keys with type and status | Key overview |
| **Key Generation** | Create new keys with name | Easy key creation |
| **Reveal/Hide Toggle** | Show/hide key values | Security control |
| **Copy to Clipboard** | One-click copy | Developer convenience |
| **Key Revocation** | Disable compromised keys | Security management |
| **Environment Separation** | Live vs. test keys separated | Clear organization |
| **Usage Timestamps** | Last used tracking | Monitor key usage |

### 5.6 Settings

| Setting | Description |
|---------|-------------|
| **Company Name** | Organization display name |
| **Company Logo** | Logo for consent modal |
| **Contact Email** | Privacy contact email |
| **Account Email** | Login email |
| **Password Change** | Update account password |
| **Account Deletion** | Delete entire account |

---

## 6. Data Marketplace Features

### 6.1 Dataset Verification API

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Batch Verification** | Verify up to 10,000 user IDs at once | Scale verification |
| **Purpose Coverage** | Check specific purpose consent | Verify exact compliance |
| **Data Type Coverage** | Check specific data type consent | Detailed verification |
| **Coverage Percentage** | % of dataset with valid consent | Quick compliance score |
| **Missing Consent Report** | List users without consent | Know exactly what's missing |
| **Revocation Check** | Identify revoked consents | Catch stale data |
| **Compliance Score** | A+ to F rating | Easy-to-understand result |

### 6.2 Verification Response

```json
{
  "total_records": 10000,
  "consented_records": 9750,
  "coverage_percentage": 97.5,
  "missing_consent": 250,
  "revocations": 15,
  "compliance_score": "A",
  "breakdown": {
    "ml_training": { "consented": 9500, "missing": 500 },
    "analytics": { "consented": 9800, "missing": 200 }
  },
  "verified_at": "2024-01-15T10:30:00Z"
}
```

### 6.3 Public Proof URLs

| Feature | Description | Customer Benefit |
|---------|-------------|------------------|
| **Shareable Links** | `https://app.tracebase.io/proof/{id}` | Share with buyers |
| **No Login Required** | Anyone can verify | Third-party verification |
| **Blockchain Details** | TX ID, block number visible | Full transparency |
| **QR Code** | Scannable verification | Mobile-friendly |
| **PDF Export** | Downloadable certificate | Offline documentation |

---

## 7. Enterprise Features

### 7.1 Security

| Feature | Description |
|---------|-------------|
| **API Key Hashing** | bcrypt hashing of secret keys |
| **JWT Authentication** | Secure dashboard sessions |
| **HTTPS Only** | All traffic encrypted |
| **CSRF Protection** | Dashboard form protection |
| **Rate Limiting** | Prevents abuse |
| **Audit Logging** | All operations logged |

### 7.2 Scalability

| Feature | Description |
|---------|-------------|
| **Async Operations** | Non-blocking database calls |
| **Connection Pooling** | Efficient database connections |
| **Pagination** | Handle millions of records |
| **Batch Processing** | Efficient bulk operations |
| **Caching** | Reduced database load |

### 7.3 Multi-Tenancy

| Feature | Description |
|---------|-------------|
| **Company Isolation** | Complete data separation |
| **Per-Company API Keys** | Isolated authentication |
| **Company-Scoped Policies** | Independent policy management |
| **Separate Environments** | Live/test separation |

### 7.4 Reliability

| Feature | Description |
|---------|-------------|
| **99.9% Uptime SLA** | High availability target |
| **Automatic Retries** | Blockchain anchoring retries |
| **Queue Management** | Pending anchor queue |
| **Error Recovery** | Graceful degradation |
| **Health Monitoring** | System health endpoints |

---

## 8. Feature-to-Customer Mapping

### 8.1 By Company Type

| Customer Type | Must-Have Features | Nice-to-Have Features |
|---------------|-------------------|----------------------|
| **AI/ML Startups** | Consent modal, ML training purpose, blockchain proof, SDK | Analytics, dataset verification |
| **Data Marketplaces** | Dataset verification API, public proof URLs, batch verification | Analytics, multi-regulation |
| **SaaS Companies** | Multi-regulation, consent modal, revocation, analytics | Blockchain proof, data marketplace |
| **Healthcare Tech** | HIPAA-ready (enterprise), audit trail, revocation, encryption | Blockchain proof |
| **Fintech** | Audit trail, compliance validation, security features | Blockchain proof, analytics |
| **E-commerce** | CCPA compliance, cookie consent, analytics | Multi-regulation, blockchain |

### 8.2 By Pain Point

| Pain Point | Relevant Features |
|------------|-------------------|
| **"Can't prove ethical data sourcing"** | Blockchain proof, public verification, proof URLs |
| **"Compliance is too expensive"** | Multi-regulation support, automated validation, 60-70% cost savings |
| **"Integration takes too long"** | SDK, CDN script, <10 min integration |
| **"Can't verify dataset consent"** | Dataset verification API, batch verification, coverage scoring |
| **"Manual consent tracking doesn't scale"** | Dashboard, analytics, batch operations |
| **"Fear of regulatory fines"** | Regulation validation, audit trail, blockchain immutability |
| **"Users don't trust us with data"** | Transparent modal, blockchain badge, proof URLs |
| **"Need to support multiple regulations"** | Auto-detection, 4 regulations out-of-box, jurisdiction detection |

### 8.3 By Company Stage

| Stage | Priority Features | Why |
|-------|-------------------|-----|
| **Pre-Seed/Seed** | Free tier, SDK, basic modal | Get compliant fast, limited budget |
| **Series A** | Analytics, multi-regulation, team features | Scale with growth |
| **Series B+** | Enterprise features, SSO, custom SLAs | Enterprise sales requirements |
| **Enterprise** | On-premise, custom contracts, dedicated support | Security and control |

### 8.4 By Use Case

| Use Case | Key Features | Example Scenario |
|----------|--------------|------------------|
| **AI Model Training** | ML training purpose, blockchain proof, dataset verification | "Prove our LLM training data has consent" |
| **Data Monetization** | Dataset verification, proof URLs, coverage scoring | "Sell verified datasets on marketplace" |
| **Global Expansion** | Multi-regulation, auto-detection, jurisdiction support | "Launch in EU without rebuilding" |
| **Investor Due Diligence** | Audit trail, blockchain proof, analytics | "Show VCs we're compliant" |
| **Enterprise Sales** | Compliance documentation, audit export, security features | "Pass enterprise security review" |
| **User Trust Building** | Transparent modal, blockchain badge, proof access | "Build trust with privacy-conscious users" |

---

## 9. Competitive Comparison

### 9.1 Feature Comparison

| Feature | Tracebase | OneTrust | TrustArc | Cookiebot |
|---------|-----------|----------|----------|-----------|
| **Blockchain Proof** | ✅ | ❌ | ❌ | ❌ |
| **ZK Verification** | ✅ | ❌ | ❌ | ❌ |
| **AI/ML Purposes** | ✅ | ⚠️ Limited | ⚠️ Limited | ❌ |
| **Dataset Verification** | ✅ | ❌ | ❌ | ❌ |
| **Developer SDK** | ✅ <10 min | ⚠️ Days | ⚠️ Days | ✅ 1 hour |
| **Multi-Regulation** | ✅ 4 built-in | ✅ | ✅ | ⚠️ 2 |
| **Auto-Detection** | ✅ | ✅ | ✅ | ✅ |
| **Free Tier** | ✅ 10K/month | ❌ | ❌ | ⚠️ Limited |
| **Starting Price** | $0 | $25K/yr | $15K/yr | $99/mo |

### 9.2 Unique Differentiators

1. **Only blockchain-backed consent solution** - Immutable, tamper-proof records
2. **Built for AI era** - ML training, data marketplace, dataset verification
3. **Zero-knowledge proofs** - Privacy-preserving verification
4. **Developer-first** - <10 minute integration, modern SDK
5. **60-70% lower cost** - Competitive pricing vs. incumbents
6. **Data marketplace API** - Unique dataset verification capability

---

## 10. Technical Specifications Summary

| Specification | Details |
|---------------|---------|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Vite |
| **Backend** | Python 3.11, FastAPI, async/await |
| **Database** | PostgreSQL via Supabase |
| **Blockchain** | Midnight Network (Compact language) |
| **SDK** | TypeScript, <50KB, ES5+ compatible |
| **API** | REST, JSON, OpenAPI documented |
| **Auth** | JWT (dashboard), API keys (SDK) |
| **Hosting** | Railway (backend/frontend), Cloudflare (SDK CDN) |
| **Uptime** | 99.9% SLA target |
| **Response Time** | <200ms p95 for consent recording |
| **Batch Size** | Up to 10,000 users per verification request |

---

## Appendix: Quick Reference

### A. All Supported Regulations
- GDPR (EU/EEA/UK)
- CCPA/CPRA (California)
- LGPD (Brazil)
- PIPEDA (Canada)

### B. All Consent Purposes
- `ml_training` - Machine Learning Training
- `analytics` - Analytics & Insights
- `product_improvement` - Product Improvement
- `marketing` - Marketing Communications
- `data_sharing` - Data Sharing/Sales

### C. All Data Types
- `chat_messages` - Chat/conversation data
- `voice_recordings` - Audio recordings
- `user_profile` - Profile information
- `usage_data` - App usage data
- `location_data` - Location information
- `behavioral_data` - Behavioral patterns
- `generated_content` - User-created content

### D. Consent Statuses
- `pending_anchor` - Awaiting blockchain confirmation
- `anchored` - Confirmed on blockchain
- `revoked` - User revoked consent

### E. Key URLs
- Dashboard: `https://app.tracebase.io/dashboard`
- API Base: `https://api.tracebase.io/v1`
- SDK CDN: `https://cdn.tracebase.io/v1/tracebase.min.js`
- Public Proof: `https://app.tracebase.io/proof/{consent_id}`
- Block Explorer: `https://explorer.midnight.network/tx/{tx_id}`

---

**Document Version:** 1.0
**Last Updated:** December 2025
**Maintained By:** Product Team
