# Spec Requirements: Fix API Endpoint Naming Inconsistency

## Initial Description

Fix critical API endpoint mismatch causing 404 errors. Frontend is calling `/api/v1/consents` (plural) but backend defines `/api/v1/consent` (singular).

**Priority:** HIGH - This is a blocking issue preventing frontend-backend communication

**Problem:**
- Backend defines: `/api/v1/consent` (singular)
- Frontend expects: `/api/v1/consents` (plural)
- All consent operations are returning 404 errors

**Solution:**
Update backend API paths to use plural form `/api/v1/consents` to match frontend expectations and follow REST API conventions.

## Requirements Discussion

### First Round Questions

**Q1: Backward Compatibility - Do we need to support both old (singular) and new (plural) endpoints temporarily?**
**Answer:** Fix it directly - NO backward compatibility needed

**Q2: Missing User Endpoint - The frontend calls `GET /api/v1/consents/user/{userId}` but the backend only has `GET /api/v1/consent?user_id={userId}`. Should we add the missing endpoint or update the frontend?**
**Answer:** Update all - add the missing endpoint if needed OR update frontend to match backend

**Q3: Revoke Method - The backend uses DELETE method but frontend expects POST with /revoke suffix. Which approach should we standardize on?**
**Answer:** Standardize - pick one approach and update all code to match

**Q4: Test Updates - Should we update all tests to reflect the new endpoint naming?**
**Answer:** Yes - update all tests

**Q5: External Dependencies - Are there any external systems, documentation, or API consumers that depend on the current endpoint naming?**
**Answer:** Update all related code

**Q6: API Versioning - Since this is already broken, should we just fix it directly, or do we need to consider API versioning (e.g., v2)?**
**Answer:** Fix directly - no versioning needed since it's already broken

**Q7: Consistency Check - Should we verify all other resource endpoints (policies, verification, etc.) follow the same plural naming convention?**
**Answer:** Yes - verify and fix all endpoint naming

**Q8: Are there any features we should explicitly exclude from this fix?**
**Answer:** No exclusions - this is a focused fix on endpoint naming consistency

### Existing Code to Reference

**Similar Features Identified:**
- Feature: Policies API - Path: `/Users/jasonyi/tracebase-1/backend/app/api/v1/endpoints/policies.py`
  - Already follows plural convention: `/policies`, `/policies/{policy_id}`
  - Uses DELETE method for deactivation (not a separate /deactivate endpoint)
  - Provides a clear pattern to follow for consistency

**Backend patterns observed:**
- Policies API correctly uses plural resource names
- DELETE method is used for destructive operations (deactivate_policy)
- Query parameters used for filtering on list endpoints

### Follow-up Questions

None - all requirements are clear from the initial answers and code analysis.

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
Not applicable - this is a backend API standardization task.

## Requirements Summary

### Functional Requirements

**1. Update Backend Endpoint Paths (Primary Task)**
Change all singular `/api/v1/consent` paths to plural `/api/v1/consents`:
- `POST /api/v1/consent` → `POST /api/v1/consents`
- `GET /api/v1/consent/{consent_id}` → `GET /api/v1/consents/{consent_id}`
- `DELETE /api/v1/consent/{consent_id}` → `DELETE /api/v1/consents/{consent_id}`
- `POST /api/v1/consent/batch-revoke` → `POST /api/v1/consents/batch-revoke`
- `GET /api/v1/consent` → `GET /api/v1/consents`

**2. Resolve Missing Endpoint Discrepancy**
Frontend calls `GET /api/v1/consents/user/{userId}` which doesn't exist in backend.

**Recommendation:** Update frontend to use query parameter approach (consistency with existing backend pattern)
- Change frontend from: `GET /api/v1/consents/user/{userId}`
- To use backend's existing: `GET /api/v1/consents?user_id={userId}`
- Rationale: Backend already supports filtering by user_id via query parameter, which is more flexible and follows REST conventions for filtering

**3. Standardize Revoke Method**
Frontend expects `POST /api/v1/consents/{consentId}/revoke` but backend uses `DELETE /api/v1/consent/{consent_id}`.

**Recommendation:** Keep DELETE method, update frontend (consistency with policies API)
- Backend: Keep `DELETE /api/v1/consents/{consent_id}` with reason in request body
- Frontend: Change from `POST /api/v1/consents/{consentId}/revoke` to `DELETE /api/v1/consents/{consentId}`
- Rationale:
  - Policies API uses DELETE for deactivation (similar destructive operation)
  - DELETE is more RESTful for resource removal/revocation
  - Maintains consistency across the codebase
  - The ConsentRevoke schema already supports passing reason in the body

**4. Update Frontend API Client**
Update `/Users/jasonyi/tracebase-1/frontend/src/api/client.ts` to match standardized backend:
- Line 93: `POST /api/v1/consents` (already correct)
- Line 98: `GET /api/v1/consents/${consentId}` (already correct)
- Line 103: Change to `GET /api/v1/consents?user_id=${userId}` (use query param)
- Line 114: `GET /api/v1/consents` (already correct)
- Line 119: Change to `DELETE /api/v1/consents/${consentId}` with data in body

**5. Update Backend Router Registration**
Update `/Users/jasonyi/tracebase-1/backend/main.py` line 79:
- Router is already registered with correct prefix `/api/v1`
- No changes needed to router registration
- The endpoint decorators in consent.py will handle the path updates

**6. Update All Tests**
Update all test files that reference consent endpoints:
- Unit tests for consent endpoints
- Integration tests for consent API
- Any E2E tests that make consent API calls

**7. Verify Consistency Across All Resources**
Audit and confirm all resource endpoints follow plural naming:
- Consents: `/api/v1/consents` (will be fixed)
- Policies: `/api/v1/policies` (already correct)
- Verification: Check `/api/v1/verify` or `/api/v1/verifications`
- CCPA: Check endpoint naming
- API Keys: Check endpoint naming

### Reusability Opportunities

**Existing Patterns to Follow:**
- Policies API (`/backend/app/api/v1/endpoints/policies.py`) provides the standard pattern:
  - Plural resource names
  - DELETE for destructive operations
  - Query parameters for filtering
  - Consistent error handling
  - Secret key authentication

**Code Patterns to Maintain:**
- FastAPI router decorators with path definitions
- Response models and status codes
- API key authentication with Depends
- Service layer separation (ConsentService)
- Error handling with HTTPException

### Scope Boundaries

**In Scope:**
1. Update all consent endpoint paths in `backend/app/api/v1/endpoints/consent.py` from singular to plural
2. Update frontend API client methods in `frontend/src/api/client.ts` to match backend standards
3. Change frontend getUserConsents() to use query parameter instead of path parameter
4. Change frontend revokeConsent() to use DELETE method instead of POST
5. Update all test files that reference consent endpoints
6. Verify and document consistency of all resource endpoint naming
7. Update any inline documentation or comments in affected files
8. Ensure all HTTP methods and response models remain unchanged (except for revoke method change)

**Out of Scope:**
1. No API versioning (v2) - direct fix to existing v1 endpoints
2. No backward compatibility layer - breaking change accepted
3. No changes to database schemas or models
4. No changes to service layer logic (ConsentService)
5. No changes to authentication mechanisms
6. No changes to response data structures
7. No updates to external documentation (will be handled separately if needed)
8. No changes to policies, verification, or other resource endpoints (unless inconsistencies found during audit)

### Technical Considerations

**Files to Update:**

**Backend:**
- `/Users/jasonyi/tracebase-1/backend/app/api/v1/endpoints/consent.py`
  - Line 11: `@router.post("/consent"` → `@router.post("/consents"`
  - Line 39: `@router.get("/consent/{consent_id}"` → `@router.get("/consents/{consent_id}"`
  - Line 73: `@router.delete("/consent/{consent_id}"` → `@router.delete("/consents/{consent_id}"`
  - Line 110: `@router.post("/consent/batch-revoke"` → `@router.post("/consents/batch-revoke"`
  - Line 140: `@router.get("/consent"` → `@router.get("/consents"`

**Frontend:**
- `/Users/jasonyi/tracebase-1/frontend/src/api/client.ts`
  - Line 103: Change `get(/api/v1/consents/user/${userId})` to `get(/api/v1/consents, { params: { user_id: userId } })`
  - Line 119: Change `post(/api/v1/consents/${consentId}/revoke, data)` to `delete(/api/v1/consents/${consentId}, { data })`

**Tests:**
- Find and update all test files that reference consent endpoints
- Update expected URLs in test assertions
- Update HTTP method assertions for revoke operation (POST → DELETE)

**Standards Compliance:**
- API Standards (`/agent-os/standards/backend/api.md`):
  - Plural nouns for resources: WILL BE COMPLIANT after fix
  - RESTful design with appropriate HTTP methods: WILL BE COMPLIANT after fix
  - Query parameters for filtering: ALREADY COMPLIANT
- Existing codebase patterns match policies API: WILL BE COMPLIANT after fix

**Integration Points:**
- Frontend API client communicates with backend endpoints
- All consent operations flow through ConsentService
- Authentication uses API key (publishable or secret depending on endpoint)
- No external API consumers identified (internal application only)

**Risk Mitigation:**
- This is a breaking change but accepted since current endpoints are already non-functional
- No external dependencies to coordinate with
- Test updates will catch any missed endpoint references
- Consistency audit will prevent similar issues with other resources

### Design Recommendations

**Final Standardized Approach:**

1. **Plural Resource Naming:** All resources use plural nouns
   - `/api/v1/consents` (not /consent)
   - `/api/v1/policies` (already correct)

2. **User Filtering:** Use query parameters, not nested paths
   - Use: `GET /api/v1/consents?user_id={userId}`
   - Not: `GET /api/v1/consents/user/{userId}`

3. **Revoke Operation:** Use DELETE method, not POST with action suffix
   - Use: `DELETE /api/v1/consents/{consent_id}` with optional reason in body
   - Not: `POST /api/v1/consents/{consent_id}/revoke`

4. **Batch Operations:** Keep action suffix for non-CRUD operations
   - Keep: `POST /api/v1/consents/batch-revoke` (acceptable for batch operations)

This approach:
- Follows REST best practices per `/agent-os/standards/backend/api.md`
- Matches existing policies API pattern
- Provides consistency across the codebase
- Maintains flexibility with query parameter filtering
- Uses semantically correct HTTP methods
