# Product Roadmap

## Strategic Vision: Phased Evolution from MVP to AI Data Truth Layer

Tracebase's roadmap follows a deliberate strategy: establish product-market fit with core consent management (Phase 1), then layer advanced zero-knowledge capabilities (Phases 2-4) to become the definitive "Truth Layer" for the global AI data economy. Each phase delivers standalone value while building toward the comprehensive compliance suite.

---

## Phase 1: Foundation & MVP (Months 1-3) ✅ CURRENT FOCUS

**Goal:** Launch production-ready consent management with blockchain verification
**Target Customers:** AI startups (US), early data marketplaces
**Success Criteria:** 3-5 beta customers, 100+ consents collected, <10min integration time

### Core Features

1. [ ] **Backend API Foundation** — Build FastAPI backend with Supabase database, implement consent and policy CRUD endpoints with authentication (API key validation), create database schema with Alembic migrations, and deploy to Railway with health monitoring. Complete with comprehensive test coverage (pytest) and OpenAPI documentation. `L`

2. [ ] **SDK Core Implementation** — Create TypeScript SDK with init(), recordConsent(), and revokeConsent() methods, implement offline queue using IndexedDB with exponential backoff retry logic, build and bundle to UMD format (<50KB gzipped), and deploy to Cloudflare CDN. Includes client-side validation and browser compatibility testing. `M`

3. [ ] **Pre-Built Consent Modal UI** — Design and implement CCPA-compliant consent modal with granular purpose checkboxes, "Do Not Sell" toggle, equal-weight Accept/Decline buttons, company branding support (logo/colors), light/dark theme, responsive mobile design, and keyboard accessibility. Test across browsers and screen readers. `M`

4. [ ] **Verification API** — Implement dataset verification endpoint accepting user ID lists and returning coverage percentage, missing consents, revocations, compliance score, and blockchain proof aggregation. Add single consent verification endpoint (public, no auth) with **real on-chain Merkle proof verification** via the hosted proof server — not just a database lookup. Optimize for 100k+ user ID queries with pagination and batch processing. `M`

5. [ ] **CCPA Compliance Endpoints** — Build API endpoints for Right to Delete (batch revoke all user consents with reason tracking) and Right to Know (export all user consent data as JSON). Update SDK to support "Do Not Sell" flag storage in consent metadata. Add audit trail logging for all CCPA requests. `S`

6. [ ] **Mock Blockchain Integration** — Create mock blockchain service returning fake transaction IDs, implement Merkle tree generation for batch anchoring simulation, build batch processing cron job (runs every 15 minutes), and update consent status from "pending_anchor" to "anchored" with mock proofs. Enables product validation before real blockchain costs. `M`

7. [ ] **Dashboard Authentication & Layout** — Integrate Supabase Auth with email/password, build dashboard layout with header, sidebar navigation, and protected routes (React Router), create reusable components (Table, Modal, Button), and implement logout functionality. Set up React Query for API state management and Zustand for auth state. `S`

8. [ ] **Dashboard API Keys & Policies** — Build API Keys page displaying publishable/secret keys with masked reveal, copy-to-clipboard, and test/live separation. Create Policies page with list view (table), create/edit form with multi-select checkboxes for purposes/data types, and automatic version increment on updates. `M`

9. [ ] **Dashboard Consents & Analytics** — Implement Consents page with paginated table, search by user ID, filter by status, and click-through to details view showing full consent JSON, blockchain proof, and revoke button. Build Analytics page with metrics cards (total consents, active, revocation rate) and Recharts visualizations (pie chart for purposes, bar chart for data types). `M`

10. [ ] **Public Proof Pages** — Create public verification pages at /proof/{consent_id} showing verification badge (valid/invalid/revoked), user ID hash, timestamp, purposes/data types, blockchain transaction link, Merkle proof (collapsible), QR code for URL sharing, and "Download Certificate" button generating PDF using jspdf. "Verify on Blockchain" button performs real on-chain verification via hosted proof server. Add Open Graph tags for social sharing. `M`

11. [ ] **Midnight Blockchain Integration (Hosted Proof Server)** — Replace mock blockchain with real Midnight infrastructure using a **Tracebase-hosted proof server** model: set up full node stack (non-block-producing node, hosted proof server, publish-subscriber indexer, client software) managed by Tracebase — companies do NOT run any blockchain infrastructure. Write Compact smart contract for anchorHash() and anchorBatch(), deploy to Midnight testnet. Integrate Midnight Python SDK for transaction signing. Build real on-chain verification endpoint that verifies Merkle proofs against anchored root hashes (replacing the current database-only lookup). Wire SDK and dashboard "Verify on Blockchain" to use hosted proof server for real on-chain verification. Migrate existing mock consents to real blockchain. `XL`

12. [ ] **Production Deployment & CI/CD** — Configure Railway production environment with Supabase, set up environment variables and SSL, run database migrations, deploy SDK to Cloudflare CDN, create GitHub Actions CI/CD pipeline (test on push, deploy to Railway on merge to main), integrate Sentry error tracking, configure UptimeRobot monitoring, and complete end-to-end production testing. `L`

**Deliverables:**
- ✅ Functional SDK (<10min integration)
- ✅ Working dashboard with analytics
- ✅ Real Midnight blockchain anchoring via hosted proof server
- ✅ Real on-chain verification (not database lookup)
- ✅ 3-5 paying customers
- ✅ <200ms API response times
- ✅ Companies integrate via SDK only — no Docker, no infra

---

## Phase 2: Data Passport & Selective Disclosure (Months 4-6)

**Goal:** Enable zero-knowledge dataset verification for data marketplaces
**Target Customers:** Data marketplaces, AI data traders (global)
**Success Criteria:** 10+ datasets with verified passports, 50+ marketplace API calls, 1 major marketplace partnership

### Advanced Features

13. [ ] **Compact Smart Contract Development** — Write Data Passport contract in Midnight's Compact language defining dataset schema (source, license_type, bias_score, copyright_status, tdm_compliance). Implement state management for Private State (full licensing agreements, bias reports) and Public State (cryptographic commitments). Deploy to Midnight testnet with comprehensive unit tests. `XL`

14. [ ] **Selective Disclosure API** — Build ZK-proof generation endpoints accepting buyer queries ("Is copyright cleared for [jurisdiction]?", "Bias score < [threshold]?") and returning cryptographic proofs without exposing Private State data. All proof generation runs on the Tracebase-hosted proof server — buyers call the API, Tracebase generates proofs server-side. Implement proof verification endpoint for buyers to independently validate. Optimize for <5s proof generation on commodity hardware. `L`

15. [ ] **Data Passport Dashboard** — Create Data Passport management UI allowing dataset owners to upload compliance documentation (licensing agreements, bias reports, source provenance), generate cryptographic commitments, and publish to Midnight Public State. Show real-time passport status, answer buyer queries, and track verification statistics. `M`

16. [ ] **Marketplace Integration SDK** — Build API client libraries (Python, TypeScript) for marketplace operators to integrate Data Passport verification into listing pipelines. Provide webhook support for real-time passport status updates. Partner with 2-3 data marketplaces for beta integration. `M`

17. [ ] **Copyright Transparency Module (EU AI Act Article 53)** — Implement automated TDM (Text-and-Data-Mining) opt-out tracking by ingesting EU Copyright Directive registries. Flag datasets containing opted-out sources, generate compliance reports for training data summaries, and provide blockchain-anchored proof of copyright due diligence. `L`

**Deliverables:**
- ✅ Working Data Passport smart contracts
- ✅ Selective disclosure proving <5s
- ✅ 10+ verified datasets
- ✅ 1 marketplace partnership

---

## Phase 3: GDPR Compliance & Identity (Months 7-9)

**Goal:** Expand to EU market with GDPR-native architecture
**Target Customers:** EU AI companies, multinational enterprises
**Success Criteria:** GDPR certification, 5+ EU customers, zero GDPR violations

### GDPR Features

18. [ ] **Dual-State Consent Engine** — Refactor consent storage to separate Private State (user PII, signed consent forms) from Public State (SHA-256 hashes, anonymized categories). Implement local encryption for Private State with user-controlled keys. Build GDPR "Kill Switch" allowing instant Private State deletion while preserving Public State proofs as anonymized audit evidence. `XL`

19. [ ] **Right to be Forgotten Implementation** — Build `/gdpr/right-to-be-forgotten` endpoint that deletes all user PII from databases while maintaining on-chain proofs. Implement verification that proofs contain no recoverable personal data (hash-only, no reversibility). Generate compliance certificates proving erasure + audit trail preservation for regulatory submission. `L`

20. [ ] **Midnight Identity Framework Integration** — Integrate with Midnight's DID (Decentralized Identifier) system and trusted KYC providers (Civic, Persona). Build ZK-identity verification accepting reusable proofs for: age verification (>18, >21), residency verification (non-sanctioned countries), business license validation, accredited investor status. Eliminate toxic data risk by never storing passports/IDs. `XL`

21. [ ] **Anonymous Verification API** — Expose endpoints allowing users to prove attributes (age, jurisdiction, credentials) without uploading documents. Implement proof caching to avoid redundant KYC checks across multiple services. Build dashboard showing verified attributes without displaying underlying documents. `M`

22. [ ] **GDPR Compliance Dashboard** — Create EU-specific compliance reporting showing: active consents, erasure requests processed, audit trail integrity status, data minimization metrics, and cross-border transfer tracking (Schrems II compliance). Generate automated GDPR audit reports for Data Protection Authorities. `M`

**Deliverables:**
- ✅ GDPR certification achieved
- ✅ Dual-state architecture live
- ✅ Toxic-data-free KYC operational
- ✅ 5+ EU enterprise customers

---

## Phase 4: EU AI Act & Forensic Audit Trails (Months 10-12)

**Goal:** Become the definitive compliance platform for high-risk AI systems
**Target Customers:** High-risk AI providers (healthcare, finance, law enforcement), audit firms
**Success Criteria:** 3+ high-risk AI clients, 1 audit firm partnership, SOC 2 certification

### EU AI Act Features

23. [ ] **Automated Logging SDK (Article 12)** — Build `@tracebase/midnight-compliance` npm package that auto-logs dataset lifecycle events (cleaning, merging, annotation, training). Generate ZK-proofs for each operation and anchor to Midnight every 15 minutes. Provide plugin architecture for common ML frameworks (TensorFlow, PyTorch, Hugging Face). `L`

24. [ ] **Tamper-Evident Audit Trails** — Implement Merkle tree batch anchoring for log integrity. Build `/audit/verify-log-integrity` endpoint accepting date ranges and returning cryptographic proof that logs haven't been altered since creation. Generate legal-grade evidence certificates for copyright litigation and regulatory audits. `M`

25. [ ] **Bias Mitigation Verification (Article 10)** — Allow clients to run bias-detection algorithms locally and generate ZK-proofs that datasets passed fairness thresholds (demographic parity, equal opportunity) without revealing proprietary training data. Publish proofs to Public State for regulator verification. Support common bias metrics (disparate impact, calibration). `XL`

26. [ ] **Compliance Oracle Deployment** — Build automated monitoring system ingesting: EU AI Act official gazette (high-risk classifications), copyright TDM registries, sanctions lists (OFAC, EU), privacy regulation updates. Auto-update dataset compliance status on-chain when regulations change. Send real-time alerts to affected dataset owners. `L`

27. [ ] **Article 53 Training Data Summaries** — Generate blockchain-anchored summaries of training data content showing: data sources with timestamps, TDM opt-out compliance, copyright clearance status, license types, and geographic restrictions. Provide public proof URLs satisfying EU AI Act transparency requirements. `M`

28. [ ] **Conformity Assessment Support (Article 19)** — Build templates for EU AI Office conformity assessments showing: risk classification, data governance measures, bias mitigation evidence, logging compliance, and third-party audit trails. Partner with EU law firms to validate templates. `M`

**Deliverables:**
- ✅ EU AI Act compliance certified
- ✅ 3+ high-risk AI system clients
- ✅ Forensic audit trail operational
- ✅ 1 audit firm partnership

---

## Phase 5: Ecosystem & Global Expansion (Year 2)

**Goal:** Build developer ecosystem and expand to additional jurisdictions
**Target:** 100+ customers, 10+ jurisdictions, ecosystem of 3rd-party integrations

### Ecosystem Features

29. [ ] **Multi-Language SDKs** — Build Python SDK for data scientists (pip install tracebase), Swift SDK for iOS apps, Kotlin SDK for Android apps, and Ruby SDK for Rails backends. Maintain feature parity across all SDKs with auto-generated client libraries from OpenAPI spec. `L`

30. [ ] **Data Platform Integrations** — Build native integrations with: Snowflake (consent tracking for data warehouses), Databricks (ML pipeline logging), Segment (customer data platform), Hugging Face (model training verification). Provide Zapier connectors for no-code integrations. `XL`

31. [ ] **Webhook System** — Implement configurable webhooks for: consent events (created, revoked), blockchain anchoring (successful, failed), compliance status changes, regulatory updates. Support retry logic, signature verification, and webhook testing playground. `M`

32. [ ] **Developer Ecosystem Program** — Launch developer portal with: API reference, video tutorials, compliance templates, and community forum. Build "Compliance as Code" examples showing: `mc.prove_bias_check(dataset)`, `mc.verify_copyright(sources)`, `mc.track_lineage(pipeline)`. Sponsor AI conferences and compliance workshops. `M`

33. [ ] **Enterprise Features** — Implement: SSO (Google, GitHub, SAML), team management with RBAC, custom Midnight nodes for enterprise clients, white-label SDK (remove branding), private blockchain deployments, dedicated support SLAs, and custom contract terms. `XL`

34. [ ] **International Expansion** — Add regulatory support for: LGPD (Brazil), PIPL (China), PIPEDA (Canada), APPI (Japan). Localize dashboard to 10+ languages. Partner with regional law firms for compliance validation. Set up regional Midnight nodes for data sovereignty. `XL`

35. [ ] **Audit Report Generation** — Build automated PDF/Excel report generation for: GDPR Data Protection Impact Assessments (DPIA), EU AI Act conformity documentation, CCPA annual reports, SOC 2 evidence collection, and custom audit templates. Integrate with DocuSign for regulatory submission workflows. `L`

**Deliverables:**
- ✅ 100+ paying customers
- ✅ 10+ jurisdictions supported
- ✅ 3rd-party developer ecosystem
- ✅ Enterprise-ready platform

---

## Success Metrics by Phase

### Phase 1 (MVP)
- Integration time: <10 minutes (95th percentile)
- API response: <200ms (p95)
- SDK bundle: <50KB gzipped
- Beta customers: 3-5
- Consents collected: 100+
- Verification API calls: 10+

### Phase 2 (Data Passport)
- Proof generation: <5 seconds
- Datasets with passports: 10+
- Marketplace partnerships: 1+
- Selective disclosure accuracy: 100%
- Copyright tracking sources: 1M+

### Phase 3 (GDPR)
- GDPR certification: Achieved
- EU customers: 5+
- GDPR violations: 0
- Erasure requests processed: <24 hours
- KYC proofs verified: 100+

### Phase 4 (EU AI Act)
- High-risk AI clients: 3+
- Audit firm partnerships: 1+
- Log integrity: 100% verifiable
- Bias proof generation: <10 minutes
- Regulatory alerts: <1 hour latency

### Phase 5 (Ecosystem)
- Total customers: 100+
- Jurisdictions: 10+
- 3rd-party integrations: 5+
- Developer adoption: 1000+ SDK downloads/month
- Enterprise clients: 10+

---

## Timeline Summary

```
Month 1-3:  Phase 1 (MVP with Midnight blockchain)
Month 4-6:  Phase 2 (Data Passport + Selective Disclosure)
Month 7-9:  Phase 3 (GDPR Compliance + Identity)
Month 10-12: Phase 4 (EU AI Act + Audit Trails)
Year 2:     Phase 5 (Ecosystem + Global Expansion)
```

---

## Risk Management

**Midnight Integration Complexity:** Mitigated by mock blockchain in Phase 1, allowing product validation before full Midnight dependency. Hosted proof server model means companies are never exposed to blockchain complexity — only Tracebase engineers manage node infrastructure. Can extend mock if Midnight integration blocked.

**Market Timing (EU AI Act):** EU AI Act enforcement begins Q4 2026. Our Phase 4 (months 10-12) aligns perfectly with market demand surge. Early movers will capture market.

**Developer Adoption:** Sub-10-minute integration time and pre-built components remove friction. Developer ecosystem (Phase 5) creates community-driven growth.

**Regulatory Changes:** Compliance Oracle (Phase 4) automates monitoring, ensuring platform stays current as regulations evolve.

**Competitive Response:** Network effects (two-sided marketplace) and technical moats (ZK architecture, GDPR-native design) create defensibility that centralized competitors cannot replicate quickly.

---

> **Note:** This roadmap prioritizes incremental value delivery. Each phase is independently valuable while building toward the comprehensive "Truth Layer" vision. Phases can be adjusted based on customer feedback and market conditions.
