# Tracebase

Headless AI Compliance Suite — SDK runs locally behind customer firewall, only ZK-proofs go to Midnight blockchain, dashboard reads from chain via indexer.

> See `PRD.md` for full product requirements, user stories, API contracts, and data models.

## Architectural Overview

```
SDK (customer infra) → ZK Proof → Midnight Blockchain → Indexer → Dashboard
DATA STAYS HERE         PROOFS ONLY    ON-CHAIN           READ-ONLY   READ-ONLY
```

**Key principle: Data never leaves the customer's infrastructure.**

- The **SDK ("The Agent")** runs on-premise, managing a local proof server, headless wallet, and compliance checks. It collects consent, generates ZK proofs, and posts them to the Midnight blockchain.
- The **Dashboard** reads Public State from the blockchain via the indexer — it never touches raw consent data.
- The **Backend API** serves the dashboard and manages organization/API key state. It does not process raw consent events.

## Developer Ownership

| Area | Owner | Scope |
|------|-------|-------|
| Smart Contracts + SDK Agent | Dev1 | `contracts/`, `sdk/` (headless wallet, proof server, chain interaction) |
| Dashboard + Backend + Indexer | Dev2 | `frontend/`, `backend/`, indexer service |
| Shared | All | `CLAUDE.md`, `.claude/`, CI/CD, docs |

See `dev1implementation.md` and `dev2implementation.md` for detailed task breakdowns.

## Architecture

| Component | Path | Stack | Port |
|-----------|------|-------|------|
| Backend API | `backend/` | Python 3.11, FastAPI, SQLAlchemy, Alembic | 8088 (local), 8000 (Docker) |
| Frontend | `frontend/` | React 18, TypeScript, Vite, TailwindCSS | 5174 |
| SDK | `sdk/` | TypeScript, Rollup | — |
| Contracts | `contracts/` | Midnight blockchain, CompactC | — |
| Indexer | (future) | Dev2 scope — reads Public State from Midnight | — |

## Development Commands

### Backend

```bash
cd backend && source venv/bin/activate && USE_MOCK_BLOCKCHAIN=true python -m uvicorn main:app --reload --port 8088
```

### Frontend

```bash
cd frontend && npm run dev
```

### SDK

```bash
cd sdk && npm run build
```

### Tests

```bash
# Backend (from backend/)
USE_MOCK_BLOCKCHAIN=true pytest --cov=app --cov-report=term-missing -v

# Frontend (from frontend/)
npm test

# SDK (from sdk/)
npm test

# E2E (from frontend/)
npm run test:e2e
```

### Lint

```bash
# Backend (from backend/)
black --check .
flake8 .
isort --check-only .

# Frontend (from frontend/)
npm run lint

# SDK (from sdk/)
npm run lint
```

### Database Migrations

```bash
# From backend/
alembic revision --autogenerate -m "description of change"
alembic upgrade head
```

## Code Style

**Python:** Black (88 char line length) + isort + flake8. Config in `backend/pyproject.toml`.

**TypeScript:** Prettier (no semicolons, single quotes) + ESLint (zero warnings). Config in each component's root.

Pre-commit hooks defined in `.pre-commit-config.yaml` — runs Black, isort, flake8, bandit, Prettier, ESLint, plus checks for large files, merge conflicts, and private keys.

## Rules

1. **Always set `USE_MOCK_BLOCKCHAIN=true`** in dev and test environments. The real Midnight blockchain node is not available locally.
2. **Keep backend, frontend, and SDK in sync** when changing regulations, consent types, or API contracts. A change in one component almost always requires changes in the others.
3. **Reuse existing utilities** — check these before writing new code:
   - `backend/app/services/` (consent, blockchain, regulation, geolocation services)
   - `frontend/src/utils/` (logger, validation)
   - `frontend/src/hooks/` (useConsents, usePolicies, useApiKeys, etc.)
   - `sdk/src/` (client, modal, queue, geolocation, logger)
4. **Write tests for every change.** No untested code lands.
5. **Never commit `.env` files.** They are gitignored for a reason.
6. **Always use Alembic for schema changes.** Never modify the database directly.
7. **SDK bundle must stay under 50KB gzipped.**
8. **Use conventional commits:** `type(scope): description` (e.g., `feat(backend): add CCPA consent endpoint`).
9. **Run `/verify-app` before committing** to catch lint, test, and build failures early.
10. **Reference `PRD.md` and dev implementation plans** before starting new features. Understand the full context before writing code.

## Engineering Principles

1. **KISS (Keep It Simple, Stupid)** — Choose the simplest solution that works. Avoid premature abstraction. Three similar lines of code are better than a clever helper nobody understands.
2. **YAGNI (You Aren't Gonna Need It)** — Don't build features, abstractions, or "flexibility" for hypothetical future requirements. Build what's needed now. Delete dead code rather than commenting it out.
3. **TDD (Test-Driven Development)** — Write the test first, then the implementation. If you can't write a test for it, rethink the design. Every PR must include tests for the changes it introduces.
4. **Ask Before Acting** — When requirements are ambiguous, ask clarifying questions before writing code. A 2-minute conversation prevents 2-hour rewrites. This applies to both human developers and AI assistants.

## Testing

| Component | Framework | Min Coverage | Config |
|-----------|-----------|-------------|--------|
| Backend | pytest + pytest-cov | 80% | `backend/pytest.ini`, `backend/pyproject.toml` |
| Frontend | Vitest | — | `frontend/vitest.config.ts` |
| SDK | Jest | — | `sdk/jest.config.ts` |
| E2E | Playwright | — | `frontend/playwright.config.ts` |

Backend integration tests (`tests/integration/`) are excluded by default via `pytest.ini` (`--ignore=tests/integration`). Run them explicitly when testing blockchain or external service interactions.

## CI/CD

Pipeline: `.github/workflows/ci-dev2.yml`

| Job | What it does |
|-----|-------------|
| `backend-tests` | Runs pytest with mock blockchain |
| `frontend-tests` | Runs Vitest |
| `sdk-tests` | Runs Jest |
| `lint-backend` | Black + flake8 + isort (optional, continue-on-error) |
| `lint-frontend` | ESLint (optional, continue-on-error) |
| `ci-success` | Summary gate — all required jobs must pass |
| `deploy-staging` | Deploys to Railway staging environment |

## Key References

| Document | Path | What it covers |
|----------|------|----------------|
| Product Requirements | `PRD.md` | Full product spec, user stories, API contracts, data models |
| Dev1 Implementation | `dev1implementation.md` | Smart contract evolution, SDK agent, headless wallet, proving workflow |
| Dev2 Implementation | `dev2implementation.md` | Indexer setup, backend refactor, dashboard migration, onboarding |
| Architecture | `docs/parallel-dev-architecture.md` | Detailed parallel development architecture |
| Deployment | `docs/archive/DEPLOYMENT.md` | Deployment procedures |
| Dev2 Quickstart | `docs/archive/DEV2_QUICKSTART.md` | Dev2 onboarding guide |
| Archived Docs | `docs/archive/` | Strategic plans, GTM, debugging notes, Phase 1 plan |

## Slash Commands

- `/commit-push-pr` — Stage, commit, push, and open a PR
- `/test-all` — Run test suites across components
- `/verify-app` — Full verification: tests + lint + build
