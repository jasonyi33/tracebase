# Tracebase

Blockchain-verified consent management platform — collect, store, and prove user consent with an immutable audit trail.

## Architecture

| Component | Path | Stack | Port |
|-----------|------|-------|------|
| Backend API | `backend/` | Python 3.11, FastAPI, SQLAlchemy, Alembic | 8088 (local), 8000 (Docker) |
| Frontend | `frontend/` | React 18, TypeScript, Vite, TailwindCSS | 5174 |
| SDK | `sdk/` | TypeScript, Rollup | — |
| Contracts | `contracts/` | Midnight blockchain, CompactC | — |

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

## Slash Commands

- `/commit-push-pr` — Stage, commit, push, and open a PR
- `/test-all` — Run test suites across components
- `/verify-app` — Full verification: tests + lint + build
