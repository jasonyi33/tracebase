# Specification: Fix API Endpoint Naming Inconsistency

## Goal
Resolve critical 404 errors by standardizing consent API endpoints to use plural resource naming (`/api/v1/consents`) across backend and frontend, following REST conventions and the existing policies API pattern.

## User Stories
- As a developer, I want consistent API endpoint naming so that frontend-backend communication works without 404 errors
- As a developer, I want to follow REST best practices so that the API is predictable and maintainable
- As a developer, I want consistency with existing endpoints (policies) so that the codebase follows a unified pattern

## Core Requirements

### 1. Backend Endpoint Path Updates
Update all consent endpoint paths from singular to plural:
- Change `/api/v1/consent` to `/api/v1/consents` for all 5 endpoints
- Maintain all existing functionality, schemas, and business logic
- Keep all HTTP methods unchanged except for revoke operation

### 2. Frontend API Client Updates
Update frontend client to match standardized backend:
- Change getUserConsents to use query parameter: `GET /api/v1/consents?user_id={userId}`
- Change revokeConsent to use DELETE method: `DELETE /api/v1/consents/{consentId}`
- Verify other methods already use correct plural paths

### 3. Test Updates
Update all consent-related tests to use new endpoint paths:
- Backend integration tests: `/backend/tests/integration/test_consent_lifecycle.py`
- Frontend component tests: Any tests calling consent APIs
- Verify test assertions for HTTP methods (DELETE for revoke)

### 4. Consistency Verification
Ensure all resource endpoints follow plural naming convention:
- Consents: `/api/v1/consents` (will be fixed)
- Policies: `/api/v1/policies` (already correct)
- Document any other endpoints that need similar fixes

## Visual Design
Not applicable - this is a backend API standardization task with no UI changes.

## Reusable Components

### Existing Code to Leverage
**Policies API Pattern** (`/backend/app/api/v1/endpoints/policies.py`):
- Uses plural resource names: `/policies`, `/policies/{policy_id}`
- Uses DELETE method for destructive operations (deactivate)
- Uses query parameters for filtering on list endpoints
- Follows FastAPI best practices with proper error handling
- Implements secret key authentication pattern

**Existing Patterns to Maintain**:
- FastAPI router decorators with path definitions
- Response models and status codes (201, 200, 404, 403, 500)
- API key authentication with Depends (get_api_key, get_secret_key)
- Service layer separation (ConsentService)
- Error handling with HTTPException
- Company ID verification for multi-tenant security

### New Components Required
None - this is a pure refactoring task. All functionality remains unchanged; only endpoint paths and HTTP methods are being standardized.

## Technical Approach

### REST API Standardization Decisions

**1. Plural Resource Naming**
- Standard: Use `/api/v1/consents` (plural) for all consent operations
- Rationale: Follows REST best practices per `/agent-os/standards/backend/api.md`
- Consistency: Matches existing `/api/v1/policies` pattern

**2. User Filtering Approach**
- Standard: Use query parameters `GET /api/v1/consents?user_id={userId}`
- Not: Path parameters `GET /api/v1/consents/user/{userId}`
- Rationale: More flexible, allows combining multiple filters, follows REST conventions

**3. Revoke Operation Method**
- Standard: Use `DELETE /api/v1/consents/{consent_id}` with reason in request body
- Not: `POST /api/v1/consents/{consent_id}/revoke`
- Rationale: DELETE is semantically correct for revocation, matches policies API deactivate pattern

**4. Batch Operations**
- Standard: Keep `POST /api/v1/consents/batch-revoke` with action suffix
- Rationale: Acceptable for non-CRUD batch operations

### Implementation Strategy
- Direct fix with no backward compatibility (endpoints already broken)
- No API versioning needed (staying in v1)
- No database schema changes required
- No service layer logic changes required

## Files to Modify

### Backend Files

**1. `/backend/app/api/v1/endpoints/consent.py`** (5 decorator changes)
```
Line 11:  @router.post("/consent"              → @router.post("/consents"
Line 39:  @router.get("/consent/{consent_id}"  → @router.get("/consents/{consent_id}"
Line 73:  @router.delete("/consent/{consent_id}" → @router.delete("/consents/{consent_id}"
Line 110: @router.post("/consent/batch-revoke" → @router.post("/consents/batch-revoke"
Line 140: @router.get("/consent"               → @router.get("/consents"
```

**2. `/backend/main.py`** (NO CHANGES NEEDED)
- Line 79: Router registration already uses correct prefix `/api/v1`
- The path changes in consent.py will automatically apply

### Frontend Files

**3. `/frontend/src/api/client.ts`** (2 method changes)

**Line 102-105: getUserConsents method**
```typescript
// BEFORE:
public async getUserConsents(userId: string): Promise<ConsentRecord[]> {
  const response = await this.client.get(`/api/v1/consents/user/${userId}`);
  return response.data;
}

// AFTER:
public async getUserConsents(userId: string): Promise<ConsentRecord[]> {
  const response = await this.client.get('/api/v1/consents', {
    params: { user_id: userId }
  });
  return response.data;
}
```

**Line 118-121: revokeConsent method**
```typescript
// BEFORE:
public async revokeConsent(consentId: string, data: RevokeConsentRequest = {}): Promise<ConsentRecord> {
  const response = await this.client.post(`/api/v1/consents/${consentId}/revoke`, data);
  return response.data;
}

// AFTER:
public async revokeConsent(consentId: string, data: RevokeConsentRequest = {}): Promise<ConsentRecord> {
  const response = await this.client.delete(`/api/v1/consents/${consentId}`, { data });
  return response.data;
}
```

### Test Files

**4. `/backend/tests/integration/test_consent_lifecycle.py`** (4 endpoint reference changes)
```
Line 39:  POST /api/v1/consent     → POST /api/v1/consents
Line 52:  GET /api/v1/consent      → GET /api/v1/consents
Line 70:  GET /api/v1/consent/{id} → GET /api/v1/consents/{id}
Line 86:  DELETE /api/v1/consent/{id} → DELETE /api/v1/consents/{id}
```

**5. Additional Test Files** (if they exist)
- Search for and update any other test files referencing `/api/v1/consent`
- Update assertions expecting POST for revoke to expect DELETE

## API Contract Changes

### Request/Response Formats
**NO CHANGES** - All request bodies, response bodies, schemas, and status codes remain identical.

### Endpoint Mapping

| Operation | OLD Endpoint | NEW Endpoint | Method | Auth |
|-----------|-------------|--------------|--------|------|
| Create consent | `/api/v1/consent` | `/api/v1/consents` | POST | Any key |
| Get consent | `/api/v1/consent/{id}` | `/api/v1/consents/{id}` | GET | Secret key |
| List consents | `/api/v1/consent?filters` | `/api/v1/consents?filters` | GET | Secret key |
| Revoke consent | `/api/v1/consent/{id}` | `/api/v1/consents/{id}` | DELETE | Secret key |
| Batch revoke | `/api/v1/consent/batch-revoke` | `/api/v1/consents/batch-revoke` | POST | Secret key |

### Frontend Method Changes

| Method | OLD Call | NEW Call | Change Type |
|--------|----------|----------|-------------|
| getUserConsents | `GET /consents/user/{userId}` | `GET /consents?user_id={userId}` | Path → Query param |
| revokeConsent | `POST /consents/{id}/revoke` | `DELETE /consents/{id}` | Method + Path |

## Testing Requirements

### Backend Tests to Update
1. **Integration test**: `/backend/tests/integration/test_consent_lifecycle.py`
   - Update all 4 endpoint URLs to use `/consents`
   - Verify DELETE method assertion for revoke operation
   - Run full lifecycle test to ensure all operations work

2. **Search for additional tests**:
   - Search codebase for references to `/api/v1/consent` (singular)
   - Update any unit tests for consent endpoints
   - Update any API documentation examples

### Frontend Tests to Update
1. **API client tests** (if they exist):
   - Update getUserConsents test to verify query parameter usage
   - Update revokeConsent test to verify DELETE method
   - Mock responses should use new endpoint paths

2. **Component tests**:
   - Review `/frontend/src/pages/__tests__/` for consent-related tests
   - Update any API call mocks to use new endpoints

### Manual Testing Checklist
- Create a new consent record
- Retrieve consent by ID
- List consents with user_id filter
- Revoke a consent with reason
- Batch revoke user consents
- Verify all operations return expected status codes
- Verify authentication still works correctly

## Implementation Steps

**Step 1: Update Backend Endpoints**
1. Open `/backend/app/api/v1/endpoints/consent.py`
2. Update line 11: `/consent` → `/consents`
3. Update line 39: `/consent/{consent_id}` → `/consents/{consent_id}`
4. Update line 73: `/consent/{consent_id}` → `/consents/{consent_id}`
5. Update line 110: `/consent/batch-revoke` → `/consents/batch-revoke`
6. Update line 140: `/consent` → `/consents`
7. Save file

**Step 2: Update Frontend API Client**
1. Open `/frontend/src/api/client.ts`
2. Update getUserConsents method (lines 102-105):
   - Change from path parameter to query parameter approach
   - Use: `get('/api/v1/consents', { params: { user_id: userId } })`
3. Update revokeConsent method (lines 118-121):
   - Change POST to DELETE
   - Change from `/consents/${consentId}/revoke` to `/consents/${consentId}`
   - Pass data in config: `delete(url, { data })`
4. Save file

**Step 3: Update Backend Tests**
1. Open `/backend/tests/integration/test_consent_lifecycle.py`
2. Update line 39: `/api/v1/consent` → `/api/v1/consents`
3. Update line 52: `/api/v1/consent` → `/api/v1/consents`
4. Update line 70: `/api/v1/consent/{id}` → `/api/v1/consents/{id}`
5. Update line 86: `/api/v1/consent/{id}` → `/api/v1/consents/{id}`
6. Save file

**Step 4: Search and Update Additional References**
1. Search backend for `/api/v1/consent` (singular) references
2. Search frontend for consent API references
3. Update any additional test files or documentation

**Step 5: Run Tests**
1. Backend: `pytest backend/tests/integration/test_consent_lifecycle.py -v`
2. Backend: `pytest backend/tests/ -v` (full test suite)
3. Frontend: Run frontend tests if they exist
4. Fix any test failures

**Step 6: Manual Verification**
1. Start backend server: `python -m uvicorn main:app --reload --port 8088`
2. Start frontend server: `npm run dev`
3. Test each operation through the UI or API client
4. Verify no 404 errors occur
5. Check browser console for any API errors

## Verification

### Success Criteria
- All consent API endpoints respond with 2xx status codes (no 404s)
- Frontend can successfully create, retrieve, list, and revoke consents
- All integration tests pass without modification to business logic
- API follows plural resource naming convention consistently
- DELETE method is used for revoke operation (matches policies pattern)

### Verification Commands

**Check for old endpoint references:**
```bash
# Backend
grep -r "/api/v1/consent[^s]" /Users/jasonyi/tracebase-1/backend/

# Frontend
grep -r "/api/v1/consent[^s]" /Users/jasonyi/tracebase-1/frontend/src/
```

**Run backend tests:**
```bash
cd /Users/jasonyi/tracebase-1/backend
pytest tests/integration/test_consent_lifecycle.py -v
pytest tests/ -v
```

**Test API endpoints manually:**
```bash
# Create consent
curl -X POST http://localhost:8088/api/v1/consents \
  -H "Authorization: Bearer tb_test_sk_12345" \
  -H "Content-Type: application/json" \
  -d '{"user_id":"test-user","policy_id":"550e8400-e29b-41d4-a716-446655440000","purposes":["ml_training"],"data_types":["chat_messages"],"retention_period":"2_years"}'

# Get consent (use ID from above)
curl -X GET http://localhost:8088/api/v1/consents/{consent_id} \
  -H "Authorization: Bearer tb_test_sk_12345"

# List consents with user filter
curl -X GET "http://localhost:8088/api/v1/consents?user_id=test-user" \
  -H "Authorization: Bearer tb_test_sk_12345"

# Revoke consent (DELETE method)
curl -X DELETE http://localhost:8088/api/v1/consents/{consent_id} \
  -H "Authorization: Bearer tb_test_sk_12345" \
  -H "Content-Type: application/json" \
  -d '{"reason":"user_request"}'
```

**Frontend verification:**
- Open browser console and watch Network tab
- Perform consent operations through UI
- Verify all requests use `/api/v1/consents` (plural)
- Verify revoke uses DELETE method
- Verify no 404 errors

## Out of Scope
- API versioning (v2) - using direct fix to v1
- Backward compatibility layer - breaking change accepted since endpoints already broken
- Database schema or model changes - no data structure changes
- Service layer logic changes - business logic remains unchanged
- Authentication mechanism changes - same API key security
- Response data structure changes - same schemas
- External API documentation updates - will be handled separately
- Changes to other resource endpoints (policies, verification, CCPA) - unless inconsistencies discovered
- Adding new features or functionality - pure refactoring only

## Risks and Mitigation

### Risk 1: Missing Endpoint References
**Risk:** Some code may reference old endpoint paths that we miss during search
**Impact:** Those features will return 404 errors
**Mitigation:**
- Comprehensive search using grep for `/api/v1/consent[^s]` pattern
- Run full test suite to catch runtime references
- Manual testing of all consent operations
- Check browser console during UI testing

### Risk 2: Test Failures
**Risk:** Tests may fail due to endpoint changes
**Impact:** CI/CD pipeline may block deployment
**Mitigation:**
- Update all known test files before running tests
- Run tests incrementally (integration tests first, then full suite)
- Review test failures carefully to identify additional references
- Keep test changes minimal (only update URLs/methods)

### Risk 3: Frontend-Backend Sync Issues
**Risk:** Frontend and backend changes may get out of sync during deployment
**Impact:** Temporary 404 errors if only one side is deployed
**Mitigation:**
- Deploy both frontend and backend changes together
- Test in staging environment before production
- This is already broken, so no additional risk vs current state

### Risk 4: Breaking Third-Party Integrations
**Risk:** External systems may be calling these endpoints
**Impact:** Third-party integrations could break
**Mitigation:**
- Requirements confirmed no external API consumers
- This is an internal application only
- No additional risk identified

### Risk 5: Response Format Changes
**Risk:** Changing from path to query parameters might alter response format
**Impact:** Frontend might receive unexpected data structure
**Mitigation:**
- Backend already supports query parameter filtering (line 142 in consent.py)
- No response format changes - just different way to pass user_id
- Test explicitly to verify response structure unchanged

## Success Criteria Summary

### Technical Success
- All 5 backend endpoint paths updated to use `/consents`
- 2 frontend API client methods updated (getUserConsents, revokeConsent)
- All test files updated to reference new endpoints
- All tests passing without business logic changes
- No remaining references to singular `/api/v1/consent` in codebase

### Functional Success
- Users can create consents via POST /api/v1/consents
- Users can retrieve consent details via GET /api/v1/consents/{id}
- Users can list/filter consents via GET /api/v1/consents?user_id={userId}
- Users can revoke consents via DELETE /api/v1/consents/{id}
- Users can batch revoke via POST /api/v1/consents/batch-revoke
- No 404 errors occur for any consent operations
- Frontend UI successfully calls all consent endpoints

### Standards Compliance Success
- API follows plural resource naming per `/agent-os/standards/backend/api.md`
- Endpoints consistent with existing policies API pattern
- DELETE method used for destructive operations (revoke)
- Query parameters used for filtering (not nested paths)
- Maintains FastAPI best practices and security patterns
