# Tech Stack

## Backend

### Framework & Runtime
- **Application Framework:** FastAPI 0.104+
- **Language/Runtime:** Python 3.11+
- **Package Manager:** pip
- **ASGI Server:** Uvicorn for async request handling

### Database & Storage
- **Database:** PostgreSQL 15+ (via Supabase)
- **ORM:** SQLAlchemy 2.0 for database models
- **Migration Tool:** Alembic for schema versioning
- **Database Client:** Supabase Python SDK for connection management
- **Caching:** In-memory (future: Redis for session/queue management)

### Authentication & Security
- **API Authentication:** Custom API key system (bcrypt hashing, Bearer token format)
- **Dashboard Auth:** Supabase Auth (email/password)
- **Password Hashing:** Passlib with bcrypt (10+ rounds)
- **JWT Handling:** python-jose for token validation

### Blockchain Integration
- **Blockchain:** Midnight testnet/mainnet
- **Smart Contracts:** Compact language (Midnight-native)
- **Python SDK:** Midnight Python SDK for contract interactions
- **Merkle Trees:** Custom implementation using hashlib (SHA-256)
- **Infrastructure:** Full node stack (non-block-producing node, proof server, indexer, client)

### Testing & Quality
- **Test Framework:** Pytest with pytest-asyncio for async tests
- **HTTP Testing:** httpx TestClient for FastAPI endpoint testing
- **Test Coverage:** pytest-cov (target: >80%)
- **Fixtures:** conftest.py for shared test database and client fixtures
- **Linting/Formatting:** (to be added: Black, Flake8, mypy)

### Background Jobs
- **Task Scheduler:** APScheduler BackgroundScheduler for batch anchoring cron jobs
- **Queue Processing:** Custom offline queue implementation with exponential backoff

## Frontend (Dashboard)

### Framework & Build Tools
- **JavaScript Framework:** React 19
- **Language:** TypeScript 5.0+
- **Build Tool:** Vite 5.0 for fast dev server and optimized builds
- **Package Manager:** npm

### UI & Styling
- **CSS Framework:** Tailwind CSS 3.0+ for utility-first styling
- **UI Components:** Custom components built with Tailwind (Header, Sidebar, Table, Modal, Button)
- **Icons:** (to be added: Heroicons or Lucide React)
- **Charts:** Recharts for analytics visualizations (pie charts, bar charts)

### State Management & Data Fetching
- **API State:** TanStack Query (React Query) for server state, caching, and pagination
- **Global State:** Zustand for auth state and company context
- **Routing:** React Router DOM 6.0+ for client-side navigation
- **API Client:** Axios for HTTP requests with interceptors

### Authentication
- **Auth Provider:** Supabase Auth SDK (@supabase/supabase-js)
- **Protected Routes:** Custom route wrapper component with redirect logic

### Testing & Quality
- **Test Framework:** Vitest for unit/component tests
- **Component Testing:** React Testing Library
- **E2E Testing:** Playwright for end-to-end browser automation
- **Linting/Formatting:** (to be added: ESLint, Prettier)

## SDK (JavaScript)

### Build & Distribution
- **Language:** TypeScript compiled to ES5 for maximum browser compatibility
- **Bundler:** Rollup for tree-shaking and UMD output
- **Target:** ES5 with no polyfills (assume modern browsers)
- **Output:** Single minified bundle <50KB gzipped
- **CDN:** Cloudflare R2/Pages for global distribution

### Core Dependencies
- **Offline Storage:** idb (IndexedDB wrapper) for offline queue
- **HTTP Client:** Native fetch() API (no external dependencies)
- **Minimal Dependencies:** Keep bundle size small by avoiding heavy libraries

### Testing
- **Test Framework:** Jest for unit tests
- **Browser Testing:** Manual testing in Chrome, Firefox, Safari
- **Mocking:** Jest mocks for HTTP requests and IndexedDB

## Smart Contracts

### Language & Tools
- **Contract Language:** Compact (Midnight-native)
- **Compiler:** Midnight Compact compiler
- **Deployment:** Python scripts using Midnight Python SDK
- **Testing:** Python tests with pytest, deploying to local Midnight testnet

### Infrastructure Requirements
- **Non-block-producing node:** For syncing with Midnight network
- **Local proof server:** For zero-knowledge proof generation
- **Publish-subscriber indexer:** For blockchain data indexing
- **Client software:** For application-to-blockchain communication

## Deployment & Infrastructure

### Hosting
- **Backend Hosting:** Railway with automatic deploys from main branch
- **Frontend Hosting:** Railway or Cloudflare Pages
- **SDK CDN:** Cloudflare R2/Pages for global edge distribution
- **Database Hosting:** Supabase (managed PostgreSQL)

### CI/CD
- **CI/CD Platform:** GitHub Actions
- **Workflow:**
  - Run all tests (backend pytest, frontend vitest, SDK jest) on push
  - Build Docker images for backend/frontend
  - Deploy to Railway on merge to main (production)
  - Deploy to Railway preview on feature branches (staging)

### Containerization
- **Container Runtime:** Docker with docker-compose for local development
- **Backend Container:** Python 3.11 with all dependencies
- **Frontend Container:** Node 20 with Vite build
- **Local Database:** PostgreSQL 15 container for development

### Environment Management
- **Configuration:** Environment variables via .env files
- **Secrets Management:** Railway environment variables for production
- **Example Config:** .env.example with all required variables documented

## Monitoring & Observability

### Error Tracking
- **Error Monitoring:** Sentry (free tier) for backend and frontend error tracking
- **Sentry SDKs:** Python SDK for backend, JavaScript SDK for frontend

### Logging
- **Backend Logging:** Python logging module with stdout output (captured by Railway)
- **Log Aggregation:** Railway built-in log aggregation

### Uptime Monitoring
- **Uptime Checks:** UptimeRobot (free tier) for API health checks
- **Alerting:** Email notifications for downtime

### Performance Monitoring
- **API Performance:** FastAPI built-in request timing
- **Frontend Performance:** (to be added: Lighthouse CI for performance budgets)

## Third-Party Services

### Core Services
- **Authentication:** Supabase Auth for dashboard users
- **Database:** Supabase PostgreSQL for all data storage
- **Blockchain:** Midnight testnet (free) → mainnet (paid)

### Developer Tools
- **Version Control:** Git with GitHub for code hosting
- **Documentation:** Markdown files in /docs directory
- **API Documentation:** FastAPI auto-generated OpenAPI docs at /docs endpoint

### Future Integrations
- **Email:** (post-MVP: SendGrid or Postmark for transactional emails)
- **Webhooks:** (post-MVP: custom webhook delivery system)
- **Analytics:** (post-MVP: Plausible or PostHog for product analytics)

## Development Tools

### Code Quality
- **Backend:** pytest for testing, (future: Black for formatting, mypy for type checking)
- **Frontend:** Vitest for testing, (future: ESLint for linting, Prettier for formatting)
- **SDK:** Jest for testing

### Database Tools
- **Migrations:** Alembic CLI for creating and running migrations
- **Database GUI:** Supabase dashboard for visual database exploration
- **Query Testing:** psql CLI or DBeaver for direct SQL queries

### API Testing
- **API Client:** FastAPI /docs Swagger UI for interactive testing
- **HTTP Client:** Postman or curl for manual API testing
- **Load Testing:** (future: k6 or Locust for performance testing)

## Architecture Decisions

### Monorepo Structure
```
/tracebase
  /backend          # FastAPI application
  /frontend         # React dashboard
  /sdk              # TypeScript SDK
  /contracts        # Midnight smart contracts
  /docs             # Documentation
  /scripts          # Migration and deployment scripts
```

### API Versioning
- All endpoints prefixed with /api/v1/
- Version in URL path (not header) for simplicity
- Never break v1 API; create v2 when needed

### Batch Anchoring Strategy
- Batch processing every 15 minutes (configurable)
- Merkle tree for efficient multi-consent anchoring
- Trade-off: slight delay (max 15 min) vs. significant cost savings

### Offline Queue Strategy
- SDK queues failed requests in IndexedDB (web) or AsyncStorage (mobile - future)
- Exponential backoff: 1s, 2s, 4s, 8s, 16s max
- Max queue size: 100 items (drops oldest if full)
- Background sync when connection restored

### Database Design
- User IDs hashed with SHA-256 before storage (privacy)
- Consent events never deleted (soft delete via revoked flag for audit trail)
- Policy versioning via previous_version_id foreign key
- Indexes on user_id, company_id, status, created_at for fast queries

## Performance Targets

### API Response Times
- POST /api/v1/consent: <200ms (p95)
- POST /api/v1/verify/dataset: <5s for 100k users (p95)
- Dashboard page loads: <2s (p95)

### Bundle Sizes
- SDK bundle: <50KB gzipped
- Frontend chunks: <200KB per route (code-split)

### Blockchain
- Anchoring success rate: >99% within 24 hours
- Batch processing: 100+ consents per batch
- Transaction confirmation: <5 minutes on Midnight

### Uptime & Reliability
- API uptime: >99.5% (excluding planned maintenance)
- Database connection pool: 20 connections (configurable)
- Request rate limits: 100 req/min (publishable keys), 1000 req/min (secret keys)
