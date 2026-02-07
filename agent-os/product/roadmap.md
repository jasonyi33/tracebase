# Product Roadmap

## Strategic Vision: Headless AI Compliance Suite

Tracebase is a **Headless AI Compliance Suite** built on a simple architectural principle: **data never leaves your firewall, only proofs go to chain**. Companies install an NPM SDK ("The Agent") that manages a local proof server (Docker container) automatically, processes data behind the customer's firewall, generates zero-knowledge proofs locally, and submits only those proofs to the Midnight blockchain via a headless wallet. The Tracebase Dashboard reads proofs from chain via an indexer — never from customer infrastructure.

Each phase delivers standalone value while building toward the comprehensive "Truth Layer" for the global AI data economy. The 5-phase roadmap follows a deliberate strategy: establish the core headless architecture with on-chain compliance proofs (Phase 1), then layer advanced zero-knowledge capabilities (Phases 2-4) to become the definitive compliance platform, and finally expand the ecosystem globally (Phase 5).

---

## Phase 1: Core Architecture & Smart Contract + Headless SDK (Months 1-3) - CURRENT FOCUS

**Goal:** Deploy ComplianceRegistry smart contract on Midnight and publish the headless SDK to NPM so that customers can generate and submit compliance proofs from their own infrastructure
**Target Customers:** AI startups (US), data-intensive companies needing compliance automation
**Success Criteria:** 3-5 beta customers running SDK in their pipeline, dashboard showing real-time compliance status from chain

### Core Features

1. [ ] **ComplianceRegistry.compact Smart Contract** — Develop the ComplianceRegistry smart contract in Midnight's Compact language. Public State: dataset compliance registry (dataset ID, compliance status hash, timestamp, company ID). Private State: customer's raw compliance data, scores, and consent metadata (never exposed on-chain). Circuit logic: `verifyDataset` (prove a dataset meets compliance thresholds without revealing scores), `anchorConsent` (anchor a single consent proof with Merkle path), `anchorBatch` (anchor a batch root hash for bulk operations). Deploy to Midnight testnet with comprehensive circuit tests. `XL`

2. [ ] **SDK Agent Core** — Build the `@tracebase/compliance-sdk` NPM package with `init()` that automatically manages a local Docker proof server container (pull image, start, health check, stop on exit). Integrate headless wallet creation from a seed phrase so the SDK can sign and submit transactions to Midnight without any manual wallet interaction. Bundle ComplianceRegistry contract artifacts (compiled circuits, ABI) into the SDK so customers never handle contract files. Provide configuration for testnet/mainnet, custom Docker image tags, and wallet recovery. The customer experience is `npm install @tracebase/compliance-sdk` and a single `init()` call — no other infrastructure setup required. `XL`

3. [ ] **SDK Proving Workflow** — Implement the core proving pipeline within the SDK: `verifyData(dataset)` ingests data locally, computes compliance scores behind the customer's firewall, generates a ZK proof via the local proof server, and submits the proof to the ComplianceRegistry contract on Midnight via the headless wallet. Implement `anchorConsent(consent)` for single consent proof submission, and `anchorBatch(consents)` for Merkle tree batch anchoring (build tree locally, submit root hash on-chain, return individual Merkle paths). All data processing happens locally — only cryptographic proofs and hashes are transmitted to the blockchain. `L`

4. [ ] **SDK Mock Mode & Testing** — Implement a mock mode (`init({ mock: true })`) that simulates the full proving pipeline without Docker or blockchain connectivity, returning deterministic fake proofs and transaction IDs for development and CI environments. Write unit tests covering init, proving, consent, and batch workflows. Write integration tests that run against Midnight testnet with a real local proof server. Ensure mock mode is the default in test environments so customers can run their test suites without Docker or network access. `M`

5. [ ] **Dashboard Indexer Setup** — Deploy a Midnight Indexer instance watching the ComplianceRegistry contract for all state transitions (new verifications, consent anchors, batch anchors). Expose a GraphQL API that the dashboard and public proof pages query for real-time compliance data. The indexer is the sole data source for the dashboard — it reads from chain, never from customer infrastructure. Implement websocket subscriptions for live updates. `L`

6. [ ] **Dashboard UI** — Build the React dashboard application that reads all compliance data from the indexer (not from a backend database). Verification table showing all on-chain dataset verifications with status, timestamp, and proof details. Analytics page with metrics cards (total verifications, active consents, compliance score distribution) and Recharts visualizations. Company registration and onboarding flow. All data displayed originates from on-chain state via the indexer GraphQL API. `M`

7. [ ] **Backend API (Dashboard)** — Build a lightweight FastAPI backend serving the dashboard. Handles company authentication (email/password via Supabase Auth), API key management (publishable/secret keys for SDK configuration), and proxies indexer GraphQL queries with auth context so companies only see their own on-chain data. This backend does NOT process compliance data or generate proofs — it is purely for dashboard auth, API key management, and indexer access control. `M`

8. [ ] **Public Proof Pages** — Create public verification pages at `/proof/{verification_id}` that read verification status directly from the Midnight blockchain via the indexer. Display verification badge (valid/invalid/expired), dataset ID hash, compliance timestamp, proof type, and on-chain transaction link. Include "Verify on Chain" button that performs independent on-chain verification. QR code for URL sharing and "Download Certificate" PDF generation. Open Graph tags for social sharing. No authentication required — these are public, chain-verified pages. `M`

9. [ ] **Customer Integration Guides** — Write quickstart documentation covering: SDK installation, `init()` configuration, first `verifyData()` call, viewing results on the dashboard. Provide CI/CD integration examples for GitHub Actions (run `verifyData` on merge to main), Jenkins pipelines, and GitLab CI. Include Docker prerequisites documentation and troubleshooting guide for the SDK-managed local proof server. Document mock mode usage for test environments. `S`

10. [ ] **Production Deployment & CI/CD** — Deploy the dashboard and indexer to production infrastructure. Publish the SDK to NPM as `@tracebase/compliance-sdk`. Deploy the ComplianceRegistry contract to Midnight mainnet (or testnet for beta). Set up GitHub Actions CI/CD pipeline (test on push, deploy dashboard on merge to main, publish SDK on version tag). Configure Sentry error tracking for dashboard, UptimeRobot monitoring for indexer and dashboard, and NPM package health monitoring. End-to-end production testing: SDK installed from NPM, proof generated locally, submitted to chain, visible on dashboard via indexer. `L`

**Deliverables:**
- Published `@tracebase/compliance-sdk` on NPM
- ComplianceRegistry contract deployed on Midnight
- Dashboard reading real-time compliance data from chain via indexer
- Customer CI/CD integration working (GitHub Actions example verified)
- No infrastructure required from the customer beyond `npm install` and Docker (which the SDK manages automatically)
- 3-5 beta customers with SDK running in their pipeline
- <200ms dashboard response times (indexer queries)

---

## Phase 2: Data Passport & Selective Disclosure (Months 4-6)

**Goal:** Enable zero-knowledge dataset verification and selective disclosure for data marketplaces
**Target Customers:** Data marketplaces, AI data traders (global)
**Success Criteria:** 10+ datasets with verified passports, 50+ marketplace API calls, 1 major marketplace partnership

### Advanced Features

11. [ ] **Data Passport Smart Contract** — Extend ComplianceRegistry with a Data Passport contract in Compact defining dataset schema (source, license_type, bias_score, copyright_status, tdm_compliance). Public State: cryptographic commitments to passport attributes. Private State: full licensing agreements, bias reports, source provenance — all stored locally by the customer, never on Tracebase servers. Deploy to Midnight testnet with comprehensive circuit tests. `XL`

12. [ ] **SDK Selective Disclosure Methods** — Add selective disclosure proving methods to the SDK: `proveAttribute(dataset, query)` generates a ZK proof answering buyer queries ("Is copyright cleared for [jurisdiction]?", "Bias score < [threshold]?") without exposing private data. Proof generation happens entirely on the customer's local proof server behind their firewall. The SDK returns a proof object that buyers can independently verify against on-chain commitments. Optimize for <5s proof generation. `L`

13. [ ] **Data Passport Dashboard** — Create Data Passport management UI in the dashboard. Dataset owners see their passports as read from chain via the indexer. Show passport status, attribute commitments, and verification history. Buyers can submit queries and receive proofs — all proof generation is triggered by the dataset owner's SDK instance, not by the dashboard. Track verification statistics from on-chain events. `M`

14. [ ] **Marketplace Integration SDK** — Build API client libraries (Python, TypeScript) for marketplace operators to integrate Data Passport verification into listing pipelines. Verification is read-only (checking on-chain proofs via indexer) — no data flows through the marketplace integration. Provide webhook support for real-time passport status updates from chain events. Partner with 2-3 data marketplaces for beta integration. `M`

15. [ ] **Copyright Transparency Module (EU AI Act Article 53)** — Add SDK methods for automated TDM (Text-and-Data-Mining) opt-out tracking. The SDK ingests EU Copyright Directive registries locally, flags datasets containing opted-out sources, generates compliance proofs locally, and anchors them on-chain. The dashboard displays copyright compliance status from chain data. Blockchain-anchored proof of copyright due diligence is publicly verifiable. `L`

**Deliverables:**
- Working Data Passport smart contracts extending ComplianceRegistry
- Selective disclosure proof generation <5s (on customer's local proof server)
- 10+ verified datasets with on-chain passports
- 1 marketplace partnership
- All proof generation happens in customer's SDK — data never leaves their firewall

---

## Phase 3: GDPR Compliance & Identity (Months 7-9)

**Goal:** Expand to EU market with GDPR-native architecture leveraging the headless SDK model
**Target Customers:** EU AI companies, multinational enterprises
**Success Criteria:** GDPR certification, 5+ EU customers, zero GDPR violations

### GDPR Features

16. [ ] **Dual-State Consent Engine via SDK** — The headless architecture naturally separates Private State (user PII, signed consent forms) from Public State (SHA-256 hashes, anonymized categories). Private State lives entirely on the customer's infrastructure, managed by the SDK. Public State proofs are anchored on-chain. The SDK provides `encryptPrivateState()` with customer-controlled encryption keys and `anchorPublicState()` for on-chain proof submission. GDPR "Kill Switch": customer deletes local data (Private State is gone), while Public State proofs remain on chain as anonymized, non-reversible audit evidence. `XL`

17. [ ] **Right to be Forgotten Implementation** — Add SDK method `erasePII(userId)` that deletes all user PII from the customer's local storage. The SDK generates a ZK proof that erasure occurred (proving the data existed and was deleted) and anchors it on-chain. On-chain proofs contain only hashes — no recoverable personal data. The dashboard shows erasure proof status from chain, enabling compliance officers to verify GDPR compliance without accessing the customer's systems. Generate downloadable compliance certificates from on-chain data. `L`

18. [ ] **Midnight Identity Framework Integration** — Integrate Midnight's DID (Decentralized Identifier) system into the SDK. Add methods for ZK-identity verification: age verification (>18, >21), residency verification (non-sanctioned countries), business license validation, accredited investor status. The SDK generates identity proofs locally using trusted KYC provider credentials (Civic, Persona) and submits only the ZK proof on-chain. No passports, IDs, or personal documents ever leave the customer's infrastructure. `XL`

19. [ ] **Anonymous Verification API** — Expose SDK methods allowing users to prove attributes (age, jurisdiction, credentials) without uploading documents. Proof generation is local; verification is on-chain. Implement proof caching in the SDK to avoid redundant KYC checks. The dashboard shows verified attribute counts and status from chain data — never the underlying documents. `M`

20. [ ] **GDPR Compliance Dashboard** — Create EU-specific compliance reporting in the dashboard, reading all data from the indexer. Show: active consent proofs on chain, erasure proofs processed, audit trail integrity status from on-chain Merkle roots, data minimization metrics, and cross-border transfer tracking (Schrems II compliance). Generate automated GDPR audit reports from on-chain evidence for Data Protection Authorities. `M`

**Deliverables:**
- GDPR certification achieved
- Dual-state architecture live (Private State = customer local, Public State = on-chain proofs)
- Toxic-data-free KYC operational (ZK-identity via SDK, no PII on-chain or on Tracebase servers)
- 5+ EU enterprise customers
- Private State deletion = customer deletes local data; public proofs remain as anonymized evidence

---

## Phase 4: EU AI Act & Forensic Audit Trails (Months 10-12)

**Goal:** Become the definitive compliance platform for high-risk AI systems
**Target Customers:** High-risk AI providers (healthcare, finance, law enforcement), audit firms
**Success Criteria:** 3+ high-risk AI clients, 1 audit firm partnership, SOC 2 certification

### EU AI Act Features

21. [ ] **Automated Logging SDK Plugin (Article 12)** — Build an audit logging plugin as an extension of `@tracebase/compliance-sdk` that auto-logs dataset lifecycle events (cleaning, merging, annotation, training). The plugin hooks into ML frameworks (TensorFlow, PyTorch, Hugging Face) to capture events automatically. All logging happens locally. The SDK generates ZK-proofs for each operation and anchors them to the ComplianceRegistry on Midnight via batch submission every 15 minutes. `L`

22. [ ] **Tamper-Evident Audit Trails** — Implement Merkle tree batch anchoring for log integrity within the SDK. The SDK builds a local Merkle tree of all logged events, anchors the root hash on-chain periodically, and stores Merkle paths locally. Add SDK method `verifyLogIntegrity(dateRange)` that proves logs have not been altered by verifying local Merkle paths against on-chain root hashes. The dashboard displays audit trail status from chain data. Generate legal-grade evidence certificates from on-chain proofs for copyright litigation and regulatory audits. `M`

23. [ ] **Bias Mitigation Verification (Article 10)** — Add SDK methods allowing clients to run bias-detection algorithms locally and generate ZK-proofs that datasets passed fairness thresholds (demographic parity, equal opportunity) without revealing proprietary training data. The SDK submits bias compliance proofs to the ComplianceRegistry. The dashboard shows bias verification status from chain. Support common bias metrics (disparate impact, calibration). All computation and data processing remains behind the customer's firewall. `XL`

24. [ ] **Compliance Oracle** — Build an automated monitoring system that watches chain state via the indexer and cross-references with external regulatory feeds: EU AI Act official gazette (high-risk classifications), copyright TDM registries, sanctions lists (OFAC, EU), privacy regulation updates. Auto-flag on-chain compliance records affected by regulatory changes. Send real-time alerts to affected companies via the dashboard. The oracle monitors chain state — it never accesses customer data. `L`

25. [ ] **Article 53 Training Data Summaries** — Add SDK methods to generate blockchain-anchored summaries of training data content. The SDK locally computes: data source inventory, TDM opt-out compliance, copyright clearance status, license types, and geographic restrictions. Proofs are submitted on-chain. The dashboard and public proof pages display these summaries from chain data, satisfying EU AI Act transparency requirements without exposing the underlying training data. `M`

26. [ ] **Conformity Assessment Support (Article 19)** — Build dashboard templates for EU AI Office conformity assessments. Templates aggregate on-chain evidence: risk classification proofs, data governance proofs, bias mitigation proofs, logging compliance proofs, and third-party audit trails — all sourced from the indexer. Generate assessment documents from on-chain data. Partner with EU law firms to validate templates. `M`

**Deliverables:**
- EU AI Act compliance certified
- 3+ high-risk AI system clients
- Forensic audit trail operational (SDK logging plugin + on-chain Merkle anchoring)
- 1 audit firm partnership
- All audit data processed locally by SDK; only proofs visible on chain and dashboard

---

## Phase 5: Ecosystem & Global Expansion (Year 2)

**Goal:** Build developer ecosystem and expand to additional jurisdictions
**Target:** 100+ customers, 10+ jurisdictions, ecosystem of 3rd-party integrations

### Ecosystem Features

27. [ ] **Multi-Language SDKs** — Build Python SDK (`pip install tracebase`) for data scientists, Swift SDK for iOS apps, and Kotlin SDK for Android apps. Each SDK follows the same headless architecture: manage a local proof server, process data locally, submit only proofs to chain. Maintain feature parity across all SDKs. Auto-generate client libraries from a shared contract interface specification. `L`

28. [ ] **Data Platform Integrations** — Build native integrations with: Snowflake (compliance verification for data warehouses), Databricks (ML pipeline audit logging), Hugging Face (model training verification). Each integration is a plugin for the SDK that hooks into the platform's event system, processes data locally, and submits compliance proofs to chain. Provide Zapier connectors for no-code proof verification (read-only, via indexer). `XL`

29. [ ] **Webhook System** — Implement configurable webhooks in the dashboard backend, triggered by on-chain events observed by the indexer: new verification proofs, consent anchors, compliance status changes, regulatory alerts from the oracle. Support retry logic, signature verification, and webhook testing playground. Webhooks notify about on-chain events — they never contain customer data. `M`

30. [ ] **Developer Ecosystem Program** — Launch developer portal with: API reference, video tutorials, compliance templates, and community forum. Build "Compliance as Code" examples: `sdk.verifyData(dataset)`, `sdk.proveBiasCheck(dataset)`, `sdk.verifyCopyright(sources)`, `sdk.trackLineage(pipeline)`. All examples demonstrate the headless model — data stays local, proofs go to chain. Sponsor AI conferences and compliance workshops. `M`

31. [ ] **Enterprise Features** — Implement: SSO (Google, GitHub, SAML) for dashboard, team management with RBAC, custom Docker proof server images for enterprise compliance requirements, white-label SDK (remove branding), dedicated Midnight contract deployments for data isolation, support SLAs, and custom contract terms. Enterprise customers run the same headless SDK — no architectural difference, just additional configuration and support. `XL`

32. [ ] **International Expansion** — Add regulatory support for: LGPD (Brazil), PIPL (China), PIPEDA (Canada), APPI (Japan). Each regulation maps to new circuit logic in the ComplianceRegistry contract and new SDK proving methods. Localize dashboard to 10+ languages. Partner with regional law firms for compliance validation. `XL`

33. [ ] **Audit Report Generation** — Build automated PDF/Excel report generation in the dashboard, sourcing all data from the indexer: GDPR Data Protection Impact Assessments (DPIA), EU AI Act conformity documentation, CCPA annual reports, SOC 2 evidence collection, and custom audit templates. All reports are generated from on-chain evidence — verifiable, tamper-evident, and independently auditable. Integrate with DocuSign for regulatory submission workflows. `L`

**Deliverables:**
- 100+ paying customers
- 10+ jurisdictions supported
- 3rd-party developer ecosystem
- Enterprise-ready platform
- Multi-language SDKs all following headless architecture (data local, proofs on-chain)

---

## Success Metrics by Phase

### Phase 1 (Core Architecture & Headless SDK)
- SDK published on NPM and installable in <5 minutes
- `init()` to first proof submitted: <10 minutes
- Dashboard response times: <200ms (indexer queries)
- SDK bundle: <100KB gzipped (excluding Docker image)
- Beta customers: 3-5 with SDK in CI/CD pipeline
- On-chain verifications: 50+
- Local proof generation time: <30 seconds

### Phase 2 (Data Passport)
- Selective disclosure proof generation: <5 seconds (local)
- Datasets with on-chain passports: 10+
- Marketplace partnerships: 1+
- Selective disclosure accuracy: 100%
- Copyright tracking sources: 1M+

### Phase 3 (GDPR)
- GDPR certification: Achieved
- EU customers: 5+
- GDPR violations: 0
- Erasure proofs anchored on-chain: <24 hours from request
- ZK-identity proofs verified: 100+

### Phase 4 (EU AI Act)
- High-risk AI clients: 3+
- Audit firm partnerships: 1+
- Audit trail integrity: 100% verifiable from chain
- Bias proof generation: <10 minutes (local)
- Regulatory alerts: <1 hour latency

### Phase 5 (Ecosystem)
- Total customers: 100+
- Jurisdictions: 10+
- 3rd-party integrations: 5+
- Developer adoption: 1000+ SDK downloads/month
- Enterprise clients: 10+
- Multi-language SDK feature parity: 100%

---

## Timeline Summary

```
Month 1-3:  Phase 1 (ComplianceRegistry contract + Headless SDK + Dashboard via Indexer)
Month 4-6:  Phase 2 (Data Passport + Selective Disclosure via SDK)
Month 7-9:  Phase 3 (GDPR Compliance + ZK-Identity via SDK)
Month 10-12: Phase 4 (EU AI Act + Forensic Audit Trails via SDK Plugins)
Year 2:     Phase 5 (Ecosystem + Multi-Language SDKs + Global Expansion)
```

---

## Architecture Summary

```
Customer Infrastructure                    Midnight Blockchain              Tracebase Cloud
========================                   ====================             ================

  Customer's App/Pipeline                    ComplianceRegistry             Dashboard (React)
         |                                     Smart Contract                    |
         v                                         ^                             |
  @tracebase/compliance-sdk                        |                             v
         |                                    [ZK Proofs &                  Indexer (GraphQL)
         v                                    Root Hashes]                       |
  Local Proof Server (Docker)                      ^                             |
         |                                         |                             v
    [Data stays here]                              |                    Reads proofs from chain
    [Proofs generated here]  --------------------->|
         |
    Headless Wallet (from seed)
```

**Data flow:** Customer data is ingested and processed entirely within the customer's infrastructure by the SDK. The local proof server generates zero-knowledge proofs. Only those proofs (and Merkle root hashes) are submitted to the Midnight blockchain via the SDK's headless wallet. The Tracebase Dashboard reads all compliance data from the blockchain via the indexer. At no point does customer data leave their firewall or touch Tracebase servers.

---

## Risk Management

**Midnight Integration Complexity:** Mitigated by SDK mock mode in Phase 1, allowing product validation before full blockchain dependency. The headless architecture means the SDK abstracts away all blockchain complexity — customers call `verifyData()`, never interact with contracts or wallets directly. Mock mode enables development and testing without Docker or network access.

**Docker Dependency:** The SDK requires Docker for the local proof server. Mitigated by: (1) clear documentation and prerequisite checks in `init()`, (2) mock mode for environments where Docker is unavailable (CI runners, serverless), (3) future exploration of WASM-based proof generation to eliminate Docker requirement entirely.

**Market Timing (EU AI Act):** EU AI Act enforcement begins Q4 2026. Our Phase 4 (months 10-12) aligns perfectly with market demand surge. The headless SDK model means customers can adopt incrementally — start with basic consent anchoring, add EU AI Act logging when enforcement begins.

**Developer Adoption:** `npm install` + `init()` + `verifyData()` is a 3-step integration. Mock mode means developers can evaluate without any infrastructure. CI/CD examples (GitHub Actions, Jenkins) reduce adoption friction. The SDK handles all complexity (Docker management, wallet creation, contract interaction).

**Data Privacy Guarantees:** The headless architecture provides a structural guarantee: customer data never leaves their firewall. This is not a policy promise but an architectural fact — the SDK processes data locally and only transmits cryptographic proofs. This eliminates an entire category of data breach risk and simplifies compliance conversations with enterprise security teams.

**Competitive Response:** The headless model creates a unique competitive moat. Competitors offering hosted compliance solutions require customers to send data to their servers. Tracebase's "data stays local, proofs go to chain" architecture is fundamentally more secure and easier to sell to privacy-conscious enterprises. Combined with ZK proofs on Midnight and the open-source SDK, this creates defensibility that hosted competitors cannot replicate without a full architectural rewrite.

---

> **Note:** This roadmap prioritizes incremental value delivery. Each phase is independently valuable while building toward the comprehensive "Truth Layer" vision. The headless SDK architecture ensures that the core value proposition — data never leaves your firewall, only proofs go to chain — is present from Phase 1 and reinforced in every subsequent phase. Phases can be adjusted based on customer feedback and market conditions.
