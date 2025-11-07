# Raw Idea: Fix API Endpoint Naming Inconsistency

## Feature Description

Fix critical API endpoint mismatch causing 404 errors. Frontend is calling `/api/v1/consents` (plural) but backend defines `/api/v1/consent` (singular).

**Priority:** HIGH - This is a blocking issue preventing frontend-backend communication

**Problem:**
- Backend defines: `/api/v1/consent` (singular)
- Frontend expects: `/api/v1/consents` (plural)
- All consent operations are returning 404 errors

**Solution:**
Update backend API paths to use plural form `/api/v1/consents` to match frontend expectations and follow REST API conventions.

**Affected Files:**
- `backend/app/api/v1/endpoints/consent.py` - Endpoint definitions
- `backend/main.py` - Router configuration (line 84)
- `frontend/src/api/client.ts` - Frontend API client (for verification)

**Endpoints to Update:**
Backend current (singular):
- POST /api/v1/consent
- GET /api/v1/consent/{consent_id}
- DELETE /api/v1/consent/{consent_id}
- POST /api/v1/consent/batch-revoke
- GET /api/v1/consent

Frontend expects (plural):
- POST /api/v1/consents
- GET /api/v1/consents/{consentId}
- GET /api/v1/consents/user/{userId}
- GET /api/v1/consents
- POST /api/v1/consents/{consentId}/revoke

**Additional Considerations:**
- Need to check if there's a GET /api/v1/consents/user/{userId} endpoint in backend or if it needs to be added
- Need to verify if DELETE vs POST for revoke is intentional difference
- Must maintain backward compatibility or coordinate with any external API consumers

---
*This is the raw idea as provided by the user. No modifications have been made.*
