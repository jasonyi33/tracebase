# Backend Setup Fixes

## Summary
You're correct - Tracebase uses **Supabase as the database backend** with a **FastAPI middle layer** that connects to it. The architecture is:

```
Frontend (React) → FastAPI Backend → Supabase (PostgreSQL + APIs)
```

## Issues Fixed

### 1. ✅ API Endpoint Mismatch
**Problem**: Frontend was calling `/api/v1/consents` (plural) but backend endpoint is `/api/v1/consent` (singular)

**Fixed in**: `frontend/src/components/consent/CreateConsentModal.tsx`
- Line 105: Changed from `/api/v1/consents` to `/api/v1/consent`  
- Line 169: Changed from `/api/v1/consents/${id}/anchor` to `/api/v1/consent/${id}/anchor`

### 2. ✅ Improved Error Handling
Added better error handling for JSON parsing failures in case the backend is down or returns non-JSON responses.

### 3. ⚠️ Backend Dependencies Installed
Installed core dependencies:
- ✅ fastapi, uvicorn
- ✅ pydantic, pydantic-settings
- ✅ supabase (Python client)
- ✅ python-dotenv
- ✅ python-jose, passlib
- ✅ httpx, pytest, pytest-asyncio
- ✅ psycopg2-binary, alembic

## Remaining Issue: Backend Won't Start

### Error
```
ModuleNotFoundError: No module named 'sentry_sdk'
```

The backend is trying to import Sentry for error tracking but it's not installed.

### Solutions

#### Option 1: Install Missing Dependencies (Recommended)
```bash
cd /Users/amogh/Projects/tracebase/backend
pip install sentry-sdk geoip2 maxminddb
```

#### Option 2: Comment Out Sentry (Quick Fix)
Edit `backend/main.py` and `backend/app/core/sentry.py` to disable Sentry imports if you don't need error tracking.

## How to Start Backend

Once dependencies are installed:

```bash
cd /Users/amogh/Projects/tracebase/backend
python -m uvicorn main:app --reload --port 8000
```

## Environment Variables

Make sure your `.env` file in `/backend` has valid Supabase credentials:

```env
SUPABASE_URL=https://bepxovowzxeizpavqnvd.supabase.co
SUPABASE_KEY=<your_anon_key>
SUPABASE_SERVICE_KEY=<your_service_role_key>
DATABASE_URL=postgresql://postgres.bepxovowzxeizpavqnvd:<password>@aws-0-us-west-1.pooler.supabase.com:5432/postgres
```

You can find these at: https://supabase.com/dashboard/project/bepxovow/settings/api

## Testing

Once the backend starts, test the consent creation endpoint:

```bash
curl -v http://localhost:8000/api/v1/consent -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test_secret_key" \
  -d '{
    "user_id": "test-user-123",
    "policy_id": "550e8400-e29b-41d4-a716-446655440000",
    "purposes": ["ml_training"],
    "data_types": ["chat_messages"],
    "retention_period": "2_years"
  }'
```

Expected response:
```json
{
  "consent_id": "uuid-here",
  "proof_hash": "0x...",
  "status": "pending_anchor",
  "created_at": "2025-11-12T..."
}
```

## Next Steps

1. **Install missing dependencies** (sentry-sdk, etc.)
2. **Configure Supabase credentials** in `.env`
3. **Start backend server**
4. **Test consent creation** via the frontend UI
5. **Verify blockchain integration** works

## Architecture Notes

- **Backend**: FastAPI app that handles business logic, blockchain integration, and talks to Supabase
- **Supabase**: PostgreSQL database + Auth + Real-time + Storage
- **Frontend**: React app with Vite dev server proxying `/api/*` to `localhost:8000`
- **Blockchain**: Midnight Network for consent anchoring

The backend server MUST be running for the frontend to work - it's not a serverless setup with Supabase Edge Functions.
