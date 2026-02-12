# Tracebase Deployment Debug Log

Complete record of all deployment errors encountered and fixes applied while deploying the Tracebase backend (FastAPI) to Railway, targeting the domain `tracebase.io`.

---

## Project Context

- **Project**: Tracebase — blockchain-verified consent management platform
- **Backend**: FastAPI (Python) with Supabase (PostgreSQL), Midnight blockchain integration
- **Frontend**: React 19 SPA with Vite, served via nginx
- **Deployment Platform**: Railway (Docker-based)
- **Domain**: `app.tracebase.io` (frontend), `api.tracebase.io` (backend)
- **Supabase Project**: `https://yubtlfhoiaveyhfrvsfy.supabase.co`

### Deployment Architecture

- Railway project with **two separate services** (backend + frontend), same GitHub repo
- Each service uses `RAILWAY_DOCKERFILE_PATH` env var to point to its Dockerfile
- Build context is the **repo root** (not subdirectories)
- Environment variables provided via Railway dashboard/CLI at runtime

---

## Current File State

### backend/Dockerfile
```dockerfile
FROM python:3.10-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends gcc build-essential && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### backend/requirements.txt
```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.4.2
pydantic-settings==2.1.0
python-jose==3.3.0
passlib==1.7.4
pytest==7.4.3
pytest-asyncio==0.21.1
httpx==0.24.1
requests==2.31.0
alembic==1.12.0
supabase==2.0.0
python-dotenv==1.0.0
python-multipart==0.0.6
merkletools==1.0.3
psycopg2-binary==2.9.9
slowapi==0.1.9
redis==5.0.1
sentry-sdk==1.40.0
```

### backend/app/core/config.py
```python
from pydantic_settings import BaseSettings
from pydantic import ValidationInfo, field_validator
from typing import List, Optional
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "Tracebase"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = True
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://localhost:5174"

    @field_validator("CORS_ORIGINS")
    @classmethod
    def validate_cors_origins(cls, value: str, info: ValidationInfo) -> List[str]:
        return [origin.strip() for origin in value.split(",") if origin.strip()]

    SECRET_KEY: str = "supersecretkey"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    DATABASE_URL: str = "sqlite:///./test.db"
    USE_MOCK_BLOCKCHAIN: bool = True
    MIDNIGHT_NETWORK: str = "testnet"
    MIDNIGHT_CONTRACT_ADDRESS: str = "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
    MIDNIGHT_DEPLOYER_KEY: str = ""
    MIDNIGHT_RPC_URL: Optional[str] = "https://rpc.ankr.com/midnight_testnet"
    MIDNIGHT_PRIVATE_KEY: Optional[str] = ""
    MIDNIGHT_CHAIN_ID: int = 0
    MIDNIGHT_GAS_PRICE: int = 20000000000
    MIDNIGHT_GAS_LIMIT: int = 100000
    MIDNIGHT_TX_TIMEOUT: int = 120
    MIDNIGHT_MIN_CONFIRMATIONS: int = 1
    MIDNIGHT_POLL_INTERVAL: int = 2
    MIDNIGHT_MAX_RETRIES: int = 5
    MIDNIGHT_RETRY_BASE_DELAY: float = 1.0
    BATCH_ANCHORING_INTERVAL_MINUTES: int = 15
    SENTRY_DSN: Optional[str] = ""
    VERSION: Optional[str] = "0.1.0"

    @field_validator("SUPABASE_URL", "SUPABASE_KEY")
    @classmethod
    def validate_supabase_settings(cls, v, info: ValidationInfo):
        environment = info.data.get("ENVIRONMENT", "development")
        if environment == "production" and not v:
            raise ValueError("Supabase credentials are required in production: set SUPABASE_URL and SUPABASE_KEY")
        return v

    @field_validator("MIDNIGHT_PRIVATE_KEY")
    @classmethod
    def validate_midnight_private_key(cls, v, info: ValidationInfo):
        use_mock = info.data.get("USE_MOCK_BLOCKCHAIN", True)
        if not use_mock:
            if not v:
                raise ValueError("MIDNIGHT_PRIVATE_KEY is required when USE_MOCK_BLOCKCHAIN=false.")
            if not isinstance(v, str) or not v.startswith("0x"):
                raise ValueError("MIDNIGHT_PRIVATE_KEY must be a hex string with 0x prefix")
            if len(v) != 66:
                raise ValueError("MIDNIGHT_PRIVATE_KEY must be 66 characters long")
        return v

    @field_validator("MIDNIGHT_RPC_URL")
    @classmethod
    def validate_midnight_rpc_url(cls, v, info: ValidationInfo):
        use_mock = info.data.get("USE_MOCK_BLOCKCHAIN", True)
        if not use_mock:
            if not v:
                raise ValueError("MIDNIGHT_RPC_URL is required when USE_MOCK_BLOCKCHAIN=false.")
            if not (v.startswith("http://") or v.startswith("https://")):
                raise ValueError("MIDNIGHT_RPC_URL must be a valid HTTP or HTTPS URL")
        return v

    @field_validator("MIDNIGHT_CHAIN_ID")
    @classmethod
    def validate_midnight_chain_id(cls, v, info: ValidationInfo):
        use_mock = info.data.get("USE_MOCK_BLOCKCHAIN", True)
        if not use_mock and (not isinstance(v, int) or v <= 0):
            raise ValueError("MIDNIGHT_CHAIN_ID must be a positive integer when USE_MOCK_BLOCKCHAIN=false.")
        return v

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore",
    }

settings = Settings()
```

### .dockerignore
```
backend/.env
backend/.env.*
frontend/.env
frontend/.env.*
**/__pycache__
**/*.pyc
**/.pytest_cache
.git
**/node_modules
```

### railway.json
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "deploy": {
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

### Railway Environment Variables (backend service)
```
RAILWAY_DOCKERFILE_PATH=backend/Dockerfile
DEBUG=False
ENVIRONMENT=production
CORS_ORIGINS=https://app.tracebase.io,https://tracebase.io
SUPABASE_URL=https://yubtlfhoiaveyhfrvsfy.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIs... (anon key)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs... (service role key)
SECRET_KEY=d158b585918eed0cab62f239c276b079ba7f5297080349237d5cfd6e31a4f6a2
JWT_SECRET=d158b585918eed0cab62f239c276b079ba7f5297080349237d5cfd6e31a4f6a2
API_KEY_SECRET=58c429dee8820277076b41c82fe21c0538aec9b172ee1836cd0e4b48909fd5cb
USE_MOCK_BLOCKCHAIN=true
MIDNIGHT_NETWORK=testnet-02
MIDNIGHT_RPC_URL=https://rpc.testnet-02.midnight.network
MIDNIGHT_CONTRACT_ADDRESS=020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9
RATE_LIMIT_PER_MINUTE=100
```

---

## Error Log (Chronological)

### Error 1: Dockerfile `Dockerfile` does not exist

**When**: Initial deployment via GitHub integration
**Error**:
```
Dockerfile `Dockerfile` does not exist
```
**Root Cause**: `railway.json` had a top-level `"dockerfilePath": "Dockerfile"` pointing to a non-existent root-level Dockerfile. The Dockerfiles are in `backend/Dockerfile` and `frontend/Dockerfile`.
**Fix**: Removed the invalid `build` block from `railway.json`. Set `RAILWAY_DOCKERFILE_PATH=backend/Dockerfile` as a Railway env var to tell Railway where the Dockerfile is.

---

### Error 2: COPY requirements.txt — file not found

**When**: First `railway up` deployment via CLI
**Error**:
```
[2/5] WORKDIR /app
failed to copy: httpReadSeeker: failed open...
"/requirements.txt": not found
```
**Root Cause**: When using `RAILWAY_DOCKERFILE_PATH`, the Docker build context is the **repo root**, not the `backend/` subdirectory. The Dockerfile had `COPY requirements.txt .` which looked for `/requirements.txt` at the repo root.
**Fix**: Changed Dockerfile paths from relative to repo-root-relative:
```dockerfile
# Before (broken)
COPY requirements.txt .
COPY . .

# After (fixed)
COPY backend/requirements.txt .
COPY backend/ .
```

---

### Error 3: Failed to build pysha3

**When**: After fixing Dockerfile paths
**Error**:
```
ERROR: Failed building wheel for pysha3
ERROR: Could not build wheels for pysha3, which is required to install pyproject...
```
**Root Cause**: `pysha3` is a transitive dependency of `merkletools==1.0.3`. It requires C compilation but `python:3.11-slim` lacks build tools.
**Fix Attempt 1**: Added `gcc` and `build-essential` to Dockerfile:
```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends gcc build-essential && rm -rf /var/lib/apt/lists/*
```
**Result**: Still failed. `pysha3` is fundamentally **incompatible with Python 3.11+** — it uses the `pystrhex.h` header which was removed in Python 3.11.

**Fix Attempt 2**: Installed `safe-pysha3` (maintained fork) before `merkletools`:
```dockerfile
RUN pip install --no-cache-dir safe-pysha3 && pip install --no-cache-dir -r requirements.txt
```
**Result**: Still failed. `merkletools` has `pysha3` as a **hard dependency** in its `setup.py`, so pip still tries to install it regardless.

**Fix (final)**: Downgraded Docker image from `python:3.11-slim` to `python:3.10-slim`. Python 3.10 still has the C headers that `pysha3` needs.

---

### Error 4: No module named 'pydantic_settings'

**When**: After successful build, at container startup
**Error**:
```
ModuleNotFoundError: No module named 'pydantic_settings'
```
**Root Cause**: Pydantic v2 moved `BaseSettings` to a separate `pydantic-settings` package. The code imports `from pydantic_settings import BaseSettings` but `pydantic-settings` was not in `requirements.txt`.
**Fix**: Added `pydantic-settings==2.1.0` to `requirements.txt`.

---

### Error 5: SUPABASE_KEY validation error (empty value)

**When**: After fixing pydantic-settings
**Error**:
```
pydantic_core._pydantic_core.ValidationError: 1 validation error for Settings
SUPABASE_KEY
  Value error, Supabase credentials are required in production: set SUPABASE_URL and SUPABASE_KEY
  [type=value_error, input_value='', input_type=str]
```
**Root Cause**: The `config.py` Settings class used `os.getenv()` as default values for every field:
```python
# BROKEN — os.getenv runs at import time and returns "" before Railway vars are available
SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
```
This **pre-empts** pydantic-settings' own env var reading. `os.getenv()` returns `""` at class definition time, and pydantic uses that empty string instead of reading from Railway's environment.

**Fix Attempt 1**: Added `.dockerignore` to exclude `.env` files from Docker image (thought the `.env` with placeholders was overriding Railway vars).
**Result**: Did not help — the real issue was `os.getenv()` in the code, not the `.env` file.

**Fix (final)**: Removed all `os.getenv()` wrappers from Settings fields, using plain default values instead:
```python
# FIXED — let pydantic-settings read env vars natively
SUPABASE_KEY: str = ""
```
Pydantic-settings automatically reads environment variables matching field names.

---

### Error 6: MIDNIGHT_PRIVATE_KEY validation error

**When**: After fixing Supabase key issue
**Error**:
```
pydantic_core._pydantic_core.ValidationError: 1 validation error for Settings
MIDNIGHT_PRIVATE_KEY
  Value error, MIDNIGHT_PRIVATE_KEY is required when USE_MOCK_BLOCKCHAIN=false.
```
**Root Cause**: Railway had `USE_MOCK_BLOCKCHAIN=false` set, which triggered the validator requiring a properly formatted private key. No private key was set.
**Fix**: Set `USE_MOCK_BLOCKCHAIN=true` in Railway env vars for initial launch (mock blockchain mode).

---

### Error 7: No module named 'requests'

**When**: After fixing blockchain validation
**Error**:
```
ModuleNotFoundError: No module named 'requests'
```
**Root Cause**: `requests` is imported in `midnight_blockchain_service.py` and `geolocation.py` but was never listed in `requirements.txt`.
**Fix**: Added `requests==2.31.0` to `requirements.txt`.

---

### Error 8: Cannot import 'AuthApiError' from 'supabase'

**When**: After fixing requests import
**Error**:
```
ImportError: cannot import name 'AuthApiError' from 'supabase'
  File "/app/app/api/v1/endpoints/auth.py", line 6, in <module>
    from supabase import AuthApiError
```
**Root Cause**: In `supabase==2.0.0`, `AuthApiError` was moved from `supabase` to `gotrue.errors`.
**Fix**: Updated the import in `auth.py`:
```python
try:
    from gotrue.errors import AuthApiError
except ImportError:
    from supabase import AuthApiError
```

---

### Error 9: CURRENT (unresolved)

**Status**: The latest deployment after the AuthApiError fix is still pending/running. The next error (if any) has not been reported yet.

---

## Key Lessons / Patterns

1. **Railway + monorepo**: Use `RAILWAY_DOCKERFILE_PATH` env var, and remember build context is always the repo root — all `COPY` paths in Dockerfiles must be relative to repo root.

2. **pydantic-settings + os.getenv**: NEVER use `os.getenv()` as default values in pydantic-settings `BaseSettings` fields. It pre-empts pydantic-settings' native env var reading. Use plain defaults instead.

3. **Python version compatibility**: `pysha3` (dep of `merkletools`) is broken on Python 3.11+. Use Python 3.10 or replace `merkletools`.

4. **supabase-py 2.x breaking changes**: `AuthApiError` moved from `supabase` to `gotrue.errors`.

5. **Missing dependencies**: The `requirements.txt` was incomplete — `pydantic-settings`, `requests` were used in code but not listed.

6. **.env files in Docker**: Even with `.dockerignore`, the real fix for env var issues was in the code (removing `os.getenv` wrappers), not in preventing `.env` files from being copied.

---

## Import Chain (where errors manifest)

The crash always follows this import chain:
```
uvicorn loads main:app
  → main.py imports app.api.v1.endpoints (consent, policies, auth, etc.)
    → consent.py imports ConsentService
      → consent_service.py imports get_supabase
        → database.py imports config.settings
          → config.py instantiates Settings() ← validation errors happen here
    → auth.py imports AuthApiError from supabase ← import errors happen here
    → consent_service.py imports MidnightBlockchainService
      → midnight_blockchain_service.py imports requests ← missing module errors
```

---

## Backend App Entry Point (main.py imports)

```python
from app.api.v1.endpoints import consent, policies, verification, ccpa, api_keys, analytics, search, notifications, auth, geolocation
from app.api.v1.endpoints import settings as settings_router
from app.api.v1.endpoints import geolocation, policies_enhanced
from app.core.config import settings
from app.core.sentry import configure_sentry
from app.db.database import get_supabase
from app.services.mock_blockchain_service import MockBlockchainService
from app.services.anchoring_job import init_anchoring_job
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.rate_limit import limiter, custom_rate_limit_handler
```

---

*Last updated: January 27, 2026*
