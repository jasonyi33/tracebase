# Run Test Suites

Run tests for one or all components and report results.

## Arguments

`$ARGUMENTS` — Optional: `backend`, `frontend`, `sdk`, or `all`. Defaults to `all` if empty.

## Test Commands

### Backend

```bash
cd backend && source venv/bin/activate && USE_MOCK_BLOCKCHAIN=true pytest --cov=app --cov-report=term-missing -v
```

Note: Integration tests (`tests/integration/`) are excluded by default via `pytest.ini`. To include them, run `pytest tests/integration/` separately.

### Frontend

```bash
cd frontend && npm test
```

### SDK

```bash
cd sdk && npm test
```

## Execution

1. Parse `$ARGUMENTS` to determine which components to test. If empty or `all`, test all three.
2. Run each selected component's test command.
3. Capture the output: number of tests run, passed, failed, and coverage percentage (if available).

## Summary

After all tests complete, output a summary table:

```
| Component | Status | Tests Run | Passed | Failed | Coverage |
|-----------|--------|-----------|--------|--------|----------|
| Backend   | PASS   | 42        | 42     | 0      | 85%      |
| Frontend  | PASS   | 28        | 28     | 0      | —        |
| SDK       | FAIL   | 15        | 13     | 2      | —        |
```

If any component fails, clearly state which tests failed and include the error output.
