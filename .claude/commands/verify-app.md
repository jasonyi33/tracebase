# Verify App

Full verification workflow: run tests, lint, and build for each component. Run this before committing.

## Arguments

`$ARGUMENTS` — Optional: `backend`, `frontend`, `sdk`, or `all`. Defaults to `all` if empty.

## Verification Steps Per Component

Run each step in order. Continue checking all components even if one fails — report everything at the end.

### Backend

**Tests:**
```bash
cd backend && source venv/bin/activate && USE_MOCK_BLOCKCHAIN=true pytest --cov=app --cov-report=term-missing -v
```

**Lint:**
```bash
cd backend && source venv/bin/activate && black --check . && flake8 . && isort --check-only .
```

No build step — Python is interpreted.

### Frontend

**Tests:**
```bash
cd frontend && npm test
```

**Lint:**
```bash
cd frontend && npm run lint
```

**Build:**
```bash
cd frontend && npm run build
```

### SDK

**Tests:**
```bash
cd sdk && npm test
```

**Lint:**
```bash
cd sdk && npm run lint
```

**Build:**
```bash
cd sdk && npm run build
```

**Bundle size check** (after build):
```bash
gzip -c sdk/dist/tracebase-sdk.umd.js | wc -c
```

The gzipped bundle must be under 50KB (51200 bytes). If it exceeds this, report a failure.

## Summary

After all checks complete, output a summary table:

```
| Component | Tests | Lint  | Build | Status |
|-----------|-------|-------|-------|--------|
| Backend   | PASS  | PASS  | —     | PASS   |
| Frontend  | PASS  | PASS  | PASS  | PASS   |
| SDK       | PASS  | PASS  | PASS  | PASS   |
```

Mark the overall Status as FAIL if any step in that row failed. Clearly report which specific step failed and include the error output.

If all components pass, output: "All checks passed. Safe to commit."

If any component fails, output: "Verification failed. Fix the issues above before committing."
