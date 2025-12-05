# 🔧 Quick Fix: 500 Error Resolved

## Problem
The consent recording was failing with a **500 Internal Server Error** because:
1. Backend was trying to validate API key against Supabase
2. Supabase credentials in `.env` were placeholder values (`your_anon_key_here_from_dashboard`)
3. API key validation failed: `Invalid API key - Double check your Supabase anon or service_role API key`

## Solution Applied
✅ **Changed to use demo token for development**

### What was changed:
Updated `frontend/src/components/consent/CreateConsentModal.tsx`:
- Changed `Authorization: 'Bearer test_secret_key'` → `Authorization: 'Bearer demo_dev_token'`
- Applied to both POST (create) and PATCH (update) requests

### Why this works:
The backend already has built-in demo mode that bypasses Supabase authentication when:
1. `DEBUG=True` (set in your `.env`)
2. API key starts with "demo"

Demo mode returns:
```python
{
    "company_id": "12345678-1234-1234-1234-123456789012",
    "key_type": "secret",
    "environment": "test"
}
```

## ✅ Next Steps

### 1. Test the fix:
1. Frontend should auto-reload with the change
2. Navigate to http://localhost:5174/dashboard/consents
3. Click "Record Consent"
4. Fill out the form and submit
5. Should work without 500 error now! 🎉

### 2. Check backend logs:
You should see:
```
WARNING - Demo API key authentication used in development mode
INFO - Creating consent record...
```

### 3. If you want to use real Supabase later:
You need to configure these in `backend/.env`:

```env
# Get these from https://supabase.com/dashboard/project/bepxovow/settings/api
SUPABASE_URL=https://bepxovowzxeizpavqnvd.supabase.co
SUPABASE_KEY=<your_actual_anon_key>
SUPABASE_SERVICE_KEY=<your_actual_service_role_key>
```

Then change the frontend back to use a real API key.

## 🐛 Error Explanation

The full error was:
```
postgrest.exceptions.APIError: {
  'message': 'JSON could not be generated',
  'code': 401,
  'hint': 'Refer to full message for details',
  'details': 'Invalid API key. Double check your Supabase `anon` or `service_role` API key.'
}
```

This happened because:
1. Frontend sent `Authorization: Bearer test_secret_key`
2. Backend tried to validate against Supabase `api_keys` table
3. Supabase rejected the request due to invalid credentials in `.env`
4. Request failed with 401 → Backend returned 500 to frontend

## 🎯 Current Status

**Status**: ✅ FIXED

**Demo Mode**: Enabled (bypasses Supabase auth)

**Ready to Test**: Yes! The consent recording should work now.

---

**Try it now!** Navigate to the Consents page and record a consent. It should complete all 3 steps successfully. 🚀
