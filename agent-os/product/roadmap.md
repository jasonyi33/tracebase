# Product Roadmap

1. [ ] **Backend API Foundation** — Build FastAPI backend with Supabase database, implement consent and policy CRUD endpoints with authentication (API key validation), create database schema with Alembic migrations, and deploy to Railway with health monitoring. Complete with comprehensive test coverage (pytest) and OpenAPI documentation. `L`

2. [ ] **SDK Core Implementation** — Create TypeScript SDK with init(), recordConsent(), and revokeConsent() methods, implement offline queue using IndexedDB with exponential backoff retry logic, build and bundle to UMD format (<50KB gzipped), and deploy to Cloudflare CDN. Includes client-side validation and browser compatibility testing. `M`

3. [ ] **Pre-Built Consent Modal UI** — Design and implement CCPA-compliant consent modal with granular purpose checkboxes, "Do Not Sell" toggle, equal-weight Accept/Decline buttons, company branding support (logo/colors), light/dark theme, responsive mobile design, and keyboard accessibility. Test across browsers and screen readers. `M`

4. [ ] **Verification API** — Implement dataset verification endpoint accepting user ID lists and returning coverage percentage, missing consents, revocations, compliance score, and blockchain proof aggregation. Add single consent verification endpoint (public, no auth). Optimize for 100k+ user ID queries with pagination and batch processing. `M`

5. [ ] **CCPA Compliance Endpoints** — Build API endpoints for Right to Delete (batch revoke all user consents with reason tracking) and Right to Know (export all user consent data as JSON). Update SDK to support "Do Not Sell" flag storage in consent metadata. Add audit trail logging for all CCPA requests. `S`

6. [ ] **Mock Blockchain Integration** — Create mock blockchain service returning fake transaction IDs, implement Merkle tree generation for batch anchoring simulation, build batch processing cron job (runs every 15 minutes), and update consent status from "pending_anchor" to "anchored" with mock proofs. Enables product validation before real blockchain costs. `M`

7. [ ] **Dashboard Authentication & Layout** — Integrate Supabase Auth with email/password, build dashboard layout with header, sidebar navigation, and protected routes (React Router), create reusable components (Table, Modal, Button), and implement logout functionality. Set up React Query for API state management and Zustand for auth state. `S`

8. [ ] **Dashboard API Keys & Policies** — Build API Keys page displaying publishable/secret keys with masked reveal, copy-to-clipboard, and test/live separation. Create Policies page with list view (table), create/edit form with multi-select checkboxes for purposes/data types, and automatic version increment on updates. `M`

9. [ ] **Dashboard Consents & Analytics** — Implement Consents page with paginated table, search by user ID, filter by status, and click-through to details view showing full consent JSON, blockchain proof, and revoke button. Build Analytics page with metrics cards (total consents, active, revocation rate) and Recharts visualizations (pie chart for purposes, bar chart for data types). `M`

10. [ ] **Public Proof Pages** — Create public verification pages at /proof/{consent_id} showing verification badge (valid/invalid/revoked), user ID hash, timestamp, purposes/data types, blockchain transaction link, Merkle proof (collapsible), QR code for URL sharing, and "Download Certificate" button generating PDF using jspdf. Add Open Graph tags for social sharing. `M`

11. [ ] **Midnight Blockchain Integration** — Set up full Midnight infrastructure (non-block-producing node, local proof server, publish-subscriber indexer, client software), write Compact smart contract for anchorHash() and anchorBatch(), deploy to Midnight testnet, replace mock blockchain client with real MidnightClient using Midnight Python SDK, and migrate existing mock consents to real blockchain. Verify all components healthy before production. `XL`

12. [ ] **Production Deployment & CI/CD** — Configure Railway production environment with Supabase, set up environment variables and SSL, run database migrations, deploy SDK to Cloudflare CDN, create GitHub Actions CI/CD pipeline (test on push, deploy to Railway on merge to main), integrate Sentry error tracking, configure UptimeRobot monitoring, and complete end-to-end production testing. `L`

> Notes
> - Roadmap prioritizes building incrementally from backend APIs to SDK to dashboard to blockchain
> - Mock blockchain (item 6) enables product validation before Midnight integration costs
> - Midnight integration (item 11) is most complex due to full node infrastructure requirements
> - All items represent end-to-end functional features testable in browser or via API
