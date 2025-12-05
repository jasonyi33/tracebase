# Critical Tasks Implementation Plan

**Date:** November 10, 2025
**Branch:** `main`
**Purpose:** Implement two critical PRD blockers to achieve production readiness

---

## Executive Summary

This document outlines the implementation plan for two critical tasks that are currently blocking production launch:

1. **CCPA Right to Know Endpoint** (Legal Compliance - FR-64)
2. **Rate Limiting** (Security - FR-68)

**Total Estimated Time:** 6-10 hours
**Priority:** Critical (Legal + Security)
**Risk Level:** Low (well-defined requirements, standard implementations)

---

## Task 1: CCPA Right to Know Endpoint

### Overview
Implement the legally required CCPA "Right to Know" endpoint that allows California residents to request a complete export of all their personal data and consent history.

### PRD Requirements (FR-64)
```
FR-64: CCPA Right to Know Support
- Endpoint: GET /api/v1/ccpa/user-data/:user_id
- Returns: Complete JSON export of all consent events and policy versions
- Authentication: Required (API key with proper permissions)
- Format: Standardized JSON structure
- Compliance: Must meet CCPA Section 1798.110 requirements
```

### Endpoint Specification

**Route:** `GET /api/v1/ccpa/user-data/{user_id}`

**Request Headers:**
```
Authorization: Bearer <secret_api_key>
X-Company-ID: <company_id>
```

**Query Parameters:**
- `include_policies`: boolean (default: true) - Include full policy versions
- `format`: string (default: "json") - Response format (json only for now)

**Response Structure:**
```json
{
  "request_date": "2025-11-10T10:30:00Z",
  "user_id": "user_123",
  "user_id_hash": "sha256_hash_here",
  "company_id": "company_456",
  "data_summary": {
    "total_consents": 5,
    "active_consents": 3,
    "revoked_consents": 2,
    "policies_involved": 2
  },
  "consent_events": [
    {
      "consent_id": "consent_789",
      "policy_id": "policy_abc",
      "policy_name": "AI Training Data Consent Policy",
      "policy_version": "1.0.0",
      "regulation_type": "CCPA",
      "purposes": ["ml_training", "analytics"],
      "data_types": ["chat_messages", "usage_data"],
      "retention_period": "1_year",
      "status": "anchored",
      "created_at": "2025-10-15T14:22:00Z",
      "anchored_at": "2025-10-15T14:23:00Z",
      "blockchain_tx_id": "midnight_tx_xyz",
      "proof_hash": "sha256_proof_hash",
      "revoked": false,
      "expires_at": "2026-10-15T14:22:00Z"
    }
  ],
  "policies": [
    {
      "policy_id": "policy_abc",
      "name": "AI Training Data Consent Policy",
      "description": "...",
      "version": "1.0.0",
      "regulation_type": "CCPA",
      "jurisdictions": ["US-CA"],
      "ccpa_metadata": {
        "do_not_sell_link": "https://...",
        "opt_out_link": "https://...",
        "data_sale_disclosure": "...",
        "third_party_categories": ["analytics_providers"],
        "verified_request_process": "..."
      },
      "created_at": "2025-09-01T00:00:00Z"
    }
  ],
  "rights_information": {
    "right_to_delete": "POST /api/v1/ccpa/delete-request",
    "right_to_opt_out": "POST /api/v1/ccpa/do-not-sell",
    "right_to_non_discrimination": "Exercising your rights will not result in discriminatory treatment",
    "verification_process": "Identity verification required via email confirmation",
    "response_timeline": "45 days from verified request",
    "contact_info": "privacy@company.com"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid user_id format
- `401 Unauthorized`: Missing or invalid API key
- `403 Forbidden`: API key doesn't have permission for this user/company
- `404 Not Found`: User has no consent records
- `500 Internal Server Error`: Server error

### Implementation Details

#### 1. Backend Service Layer

**File:** `backend/app/services/ccpa_service.py` (NEW)

```python
# Pseudocode structure
class CCPAService:
    def __init__(self, db):
        self.db = db

    async def get_user_data_export(
        self,
        user_id: str,
        company_id: str,
        include_policies: bool = True
    ) -> dict:
        """
        Get complete CCPA Right to Know data export for a user
        """
        # 1. Query all consent events for user
        # 2. Query associated policies if include_policies=True
        # 3. Build data summary statistics
        # 4. Format response according to spec
        # 5. Return complete export
        pass
```

**Database Queries Needed:**
```sql
-- Query 1: Get all consent events for user
SELECT * FROM consent_events
WHERE user_id = $1 AND company_id = $2
ORDER BY created_at DESC;

-- Query 2: Get unique policy IDs from consent events
SELECT DISTINCT policy_id FROM consent_events
WHERE user_id = $1 AND company_id = $2;

-- Query 3: Get policy details with CCPA metadata
SELECT p.*, p.ccpa_metadata
FROM policies p
WHERE p.id = ANY($1) AND p.company_id = $2;
```

#### 2. API Endpoint

**File:** `backend/app/api/v1/endpoints/ccpa.py` (MODIFY)

Currently exists with `/do-not-sell` and `/delete-request` endpoints. Need to add:

```python
@router.get("/user-data/{user_id}", response_model=CCPAUserDataExport)
async def get_user_data(
    user_id: str,
    include_policies: bool = Query(True),
    company_id: str = Depends(get_company_id_from_api_key),
    ccpa_service: CCPAService = Depends(get_ccpa_service)
):
    """
    CCPA Right to Know - Export all user data

    Implements CCPA Section 1798.110 requirement for businesses
    to disclose personal information collected about consumers.
    """
    # Validate user_id format
    # Check API key permissions
    # Call service layer
    # Return formatted export
    pass
```

#### 3. Pydantic Schemas

**File:** `backend/app/schemas/ccpa.py` (NEW or MODIFY)

```python
class ConsentEventExport(BaseModel):
    consent_id: str
    policy_id: str
    policy_name: str
    policy_version: str
    regulation_type: Optional[RegulationType]
    purposes: List[str]
    data_types: List[str]
    retention_period: str
    status: str
    created_at: datetime
    anchored_at: Optional[datetime]
    blockchain_tx_id: Optional[str]
    proof_hash: str
    revoked: bool
    expires_at: Optional[datetime]

class PolicyExport(BaseModel):
    policy_id: str
    name: str
    description: str
    version: str
    regulation_type: Optional[RegulationType]
    jurisdictions: Optional[List[str]]
    ccpa_metadata: Optional[CCPAMetadata]
    created_at: datetime

class DataSummary(BaseModel):
    total_consents: int
    active_consents: int
    revoked_consents: int
    policies_involved: int

class RightsInformation(BaseModel):
    right_to_delete: str
    right_to_opt_out: str
    right_to_non_discrimination: str
    verification_process: str
    response_timeline: str
    contact_info: str

class CCPAUserDataExport(BaseModel):
    request_date: datetime
    user_id: str
    user_id_hash: str
    company_id: str
    data_summary: DataSummary
    consent_events: List[ConsentEventExport]
    policies: List[PolicyExport]
    rights_information: RightsInformation
```

#### 4. Dependency Injection

**File:** `backend/app/api/v1/deps.py` (MODIFY)

Add CCPAService to dependency injection:

```python
def get_ccpa_service(db = Depends(get_supabase)) -> CCPAService:
    return CCPAService(db)
```

### Testing Strategy

#### Unit Tests
**File:** `backend/tests/test_ccpa_service.py` (NEW)

Test cases:
1. `test_get_user_data_export_success` - Valid user with consents
2. `test_get_user_data_export_no_consents` - User with no data (404)
3. `test_get_user_data_export_include_policies_false` - Without policies
4. `test_get_user_data_export_multiple_policies` - User with multiple policies
5. `test_get_user_data_export_revoked_consents` - Include revoked consents
6. `test_get_user_data_export_expired_consents` - Include expired consents

#### Integration Tests
**File:** `backend/tests/test_api_endpoints.py` (MODIFY)

Test cases:
1. `test_ccpa_user_data_endpoint_auth_required` - 401 without API key
2. `test_ccpa_user_data_endpoint_wrong_company` - 403 cross-company access
3. `test_ccpa_user_data_endpoint_success` - Full happy path
4. `test_ccpa_user_data_endpoint_format_validation` - Response matches schema

#### Manual Testing
```bash
# Test with curl
curl -X GET "http://localhost:8000/api/v1/ccpa/user-data/test_user_123?include_policies=true" \
  -H "Authorization: Bearer sk_test_xxxxx" \
  -H "X-Company-ID: company_123"

# Expected: 200 OK with full JSON export
```

### Files to Create/Modify

**New Files:**
- `backend/app/services/ccpa_service.py` (~150 lines)
- `backend/app/schemas/ccpa.py` (if doesn't exist, ~100 lines)
- `backend/tests/test_ccpa_service.py` (~200 lines)

**Modified Files:**
- `backend/app/api/v1/endpoints/ccpa.py` (+50 lines)
- `backend/app/api/v1/deps.py` (+3 lines)
- `backend/tests/test_api_endpoints.py` (+80 lines)

### Success Criteria

- ✅ Endpoint returns 200 OK for valid authenticated requests
- ✅ Response matches CCPAUserDataExport schema exactly
- ✅ All consent events for user are included
- ✅ Policy details included when `include_policies=true`
- ✅ Data summary statistics are accurate
- ✅ Rights information is complete and accurate
- ✅ Proper authentication and authorization checks
- ✅ Unit tests achieve >90% coverage
- ✅ Integration tests pass
- ✅ Manual testing confirms correct behavior

### Timeline

- Service layer implementation: 1.5 hours
- API endpoint implementation: 1 hour
- Schema definitions: 30 minutes
- Unit tests: 1.5 hours
- Integration tests: 1 hour
- Manual testing & fixes: 30 minutes

**Total: 6 hours**

---

## Task 2: Rate Limiting

### Overview
Implement API rate limiting to protect against abuse, DoS attacks, and ensure fair usage across all customers.

### PRD Requirements (FR-68)
```
FR-68: Rate Limiting
- Publishable keys: 100 requests/minute per key
- Secret keys: 1,000 requests/minute per key
- Response: 429 Too Many Requests with Retry-After header
- Scope: Per API key, not per IP
- Storage: In-memory (Redis recommended for production)
```

### Rate Limit Specifications

| Key Type | Rate Limit | Window | Scope |
|----------|-----------|--------|-------|
| Publishable (`pk_*`) | 100 req/min | 60 seconds | Per API key |
| Secret (`sk_*`) | 1,000 req/min | 60 seconds | Per API key |
| No Auth (public) | 20 req/min | 60 seconds | Per IP address |

**429 Response Format:**
```json
{
  "detail": "Rate limit exceeded. Maximum 100 requests per minute for this API key.",
  "retry_after": 42
}
```

**Response Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1699612345
Retry-After: 42
```

### Implementation Details

#### 1. Library Selection: SlowAPI

**Why SlowAPI:**
- Native FastAPI integration
- Flexible rate limit strategies
- Custom key functions support
- Automatic 429 responses
- Redis backend support
- Well-maintained, 1.8k+ stars

**Installation:**
```bash
cd backend
pip install slowapi redis
```

**Update requirements.txt:**
```
slowapi==0.1.9
redis==5.0.1
```

#### 2. Rate Limiter Configuration

**File:** `backend/app/core/rate_limit.py` (NEW)

```python
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request, HTTPException
from typing import Optional
import re

def get_api_key_from_request(request: Request) -> str:
    """
    Extract rate limit key from request:
    - Use API key if present
    - Fall back to IP address for unauthenticated requests
    """
    # Check Authorization header
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        api_key = auth_header[7:]
        return f"key:{api_key}"

    # Check X-API-Key header (alternative)
    api_key = request.headers.get("X-API-Key")
    if api_key:
        return f"key:{api_key}"

    # Fall back to IP address
    return f"ip:{get_remote_address(request)}"

def get_rate_limit_for_key(api_key: str) -> str:
    """
    Determine rate limit based on API key type:
    - pk_* (publishable): 100/minute
    - sk_* (secret): 1000/minute
    - No key (IP): 20/minute
    """
    if api_key.startswith("key:pk_"):
        return "100/minute"
    elif api_key.startswith("key:sk_"):
        return "1000/minute"
    else:
        return "20/minute"

# Initialize limiter
limiter = Limiter(
    key_func=get_api_key_from_request,
    default_limits=["1000/minute"],  # Default for internal use
    storage_uri="memory://",  # Use Redis in production: "redis://localhost:6379"
    strategy="fixed-window"
)
```

#### 3. FastAPI Integration

**File:** `backend/main.py` (MODIFY)

```python
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.rate_limit import limiter

app = FastAPI(title="TraceBase API")

# Add rate limiter to app state
app.state.limiter = limiter

# Add rate limit exceeded handler
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Apply rate limiting to all routes (can be overridden per endpoint)
@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    """Apply rate limiting to all requests"""
    response = await call_next(request)
    return response
```

#### 4. Per-Endpoint Rate Limiting

**Example Usage in Endpoints:**

```python
from app.core.rate_limit import limiter, get_rate_limit_for_key
from fastapi import Request

@router.post("/consents")
@limiter.limit(get_rate_limit_for_key)
async def create_consent(
    request: Request,
    consent_data: CreateConsentRequest
):
    """Rate limited consent creation"""
    pass

# For sensitive endpoints, apply stricter limits
@router.delete("/consents/{consent_id}")
@limiter.limit("10/minute")  # Fixed strict limit
async def revoke_consent(
    request: Request,
    consent_id: str
):
    """Strictly rate limited revocation"""
    pass
```

#### 5. Custom 429 Response Handler

**File:** `backend/app/core/rate_limit.py` (ADD TO FILE)

```python
from fastapi import Request, Response
from fastapi.responses import JSONResponse
import time

async def custom_rate_limit_handler(request: Request, exc: RateLimitExceeded):
    """
    Custom handler for rate limit exceeded errors.
    Returns standardized 429 response with retry information.
    """
    # Calculate retry_after from rate limit reset time
    retry_after = int(exc.retry_after) if hasattr(exc, 'retry_after') else 60

    response = JSONResponse(
        status_code=429,
        content={
            "detail": f"Rate limit exceeded. {exc.detail}",
            "retry_after": retry_after
        },
        headers={
            "Retry-After": str(retry_after),
            "X-RateLimit-Limit": str(exc.limit),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": str(int(time.time()) + retry_after)
        }
    )
    return response
```

#### 6. Redis Configuration (Production)

**File:** `backend/app/core/config.py` (MODIFY)

```python
class Settings(BaseSettings):
    # Existing settings...

    # Rate limiting
    REDIS_URL: str = "redis://localhost:6379/0"
    RATE_LIMIT_ENABLED: bool = True

    class Config:
        env_file = ".env"
```

**File:** `backend/.env` (ADD)

```env
REDIS_URL=redis://localhost:6379/0
RATE_LIMIT_ENABLED=true
```

**Update rate_limit.py to use Redis:**

```python
from app.core.config import settings

# Initialize limiter with Redis in production
storage_uri = settings.REDIS_URL if settings.RATE_LIMIT_ENABLED else "memory://"

limiter = Limiter(
    key_func=get_api_key_from_request,
    default_limits=["1000/minute"],
    storage_uri=storage_uri,
    strategy="fixed-window"
)
```

### Testing Strategy

#### Unit Tests
**File:** `backend/tests/test_rate_limiting.py` (NEW)

Test cases:
1. `test_rate_limit_key_extraction_with_bearer_token` - Extract from Authorization header
2. `test_rate_limit_key_extraction_with_x_api_key` - Extract from X-API-Key header
3. `test_rate_limit_key_extraction_fallback_to_ip` - Use IP when no key
4. `test_get_rate_limit_for_publishable_key` - pk_* gets 100/min
5. `test_get_rate_limit_for_secret_key` - sk_* gets 1000/min
6. `test_get_rate_limit_for_ip` - IP gets 20/min
7. `test_rate_limit_exceeded_response_format` - Proper 429 response
8. `test_rate_limit_headers` - X-RateLimit-* headers present

#### Integration Tests
**File:** `backend/tests/test_rate_limiting_integration.py` (NEW)

Test cases:
1. `test_rate_limit_enforced_on_endpoint` - 429 after exceeding limit
2. `test_rate_limit_resets_after_window` - New window allows requests
3. `test_rate_limit_different_keys_independent` - Separate counters per key
4. `test_rate_limit_retry_after_header` - Retry-After header correct
5. `test_publishable_key_100_per_minute` - Enforce 100/min for pk_*
6. `test_secret_key_1000_per_minute` - Enforce 1000/min for sk_*
7. `test_rate_limit_bypass_for_internal` - Internal endpoints not limited

#### Load Testing
**File:** `backend/tests/load_test_rate_limiting.py` (NEW)

```python
# Use locust or similar to simulate burst traffic
import asyncio
import httpx

async def test_burst_traffic():
    """Send 150 requests in rapid succession"""
    async with httpx.AsyncClient() as client:
        tasks = []
        for i in range(150):
            task = client.post(
                "http://localhost:8000/api/v1/consents",
                headers={"Authorization": "Bearer pk_test_12345"},
                json={...}
            )
            tasks.append(task)

        responses = await asyncio.gather(*tasks, return_exceptions=True)

        # First 100 should succeed
        # Next 50 should return 429
        success_count = sum(1 for r in responses if r.status_code == 200)
        rate_limited_count = sum(1 for r in responses if r.status_code == 429)

        assert success_count == 100
        assert rate_limited_count == 50
```

#### Manual Testing

```bash
# Test publishable key rate limit (100/min)
for i in {1..110}; do
  curl -X POST "http://localhost:8000/api/v1/consents" \
    -H "Authorization: Bearer pk_test_12345" \
    -H "Content-Type: application/json" \
    -d '{"user_id":"test","policy_id":"policy1","purposes":["analytics"]}'
  sleep 0.5
done
# Expected: First 100 succeed (200), last 10 fail (429)

# Test secret key rate limit (1000/min)
for i in {1..1010}; do
  curl -X GET "http://localhost:8000/api/v1/consents/test_consent" \
    -H "Authorization: Bearer sk_test_12345"
done
# Expected: First 1000 succeed (200), last 10 fail (429)

# Check rate limit headers
curl -i "http://localhost:8000/api/v1/consents" \
  -H "Authorization: Bearer pk_test_12345"
# Expected headers:
# X-RateLimit-Limit: 100
# X-RateLimit-Remaining: 99
# X-RateLimit-Reset: 1699612345
```

### Files to Create/Modify

**New Files:**
- `backend/app/core/rate_limit.py` (~150 lines)
- `backend/tests/test_rate_limiting.py` (~200 lines)
- `backend/tests/test_rate_limiting_integration.py` (~150 lines)
- `backend/tests/load_test_rate_limiting.py` (~100 lines)

**Modified Files:**
- `backend/main.py` (+15 lines)
- `backend/app/core/config.py` (+5 lines)
- `backend/requirements.txt` (+2 lines)
- `backend/.env` (+2 lines)
- Selected endpoint files to add `@limiter.limit()` decorator (~20 files, +2 lines each)

### Success Criteria

- ✅ Rate limits enforced per API key type (100/min pk_*, 1000/min sk_*)
- ✅ 429 responses include Retry-After header
- ✅ X-RateLimit-* headers present in all responses
- ✅ Rate limit counters reset after window expires
- ✅ Different API keys have independent rate limit counters
- ✅ IP-based rate limiting works for unauthenticated requests (20/min)
- ✅ Unit tests achieve >90% coverage
- ✅ Integration tests pass
- ✅ Load tests confirm limits under burst traffic
- ✅ Redis integration works (for production deployment)

### Timeline

- Library setup & configuration: 1 hour
- Core rate limiter implementation: 1.5 hours
- FastAPI integration: 1 hour
- Endpoint decorators application: 1 hour
- Unit tests: 1.5 hours
- Integration tests: 1.5 hours
- Load testing: 1 hour
- Documentation & cleanup: 30 minutes

**Total: 9 hours**

---

## Implementation Order

### Phase 1: CCPA Right to Know Endpoint (Days 1-2)
1. Create service layer (`ccpa_service.py`)
2. Add schemas (`ccpa.py`)
3. Implement endpoint in `ccpa.py`
4. Write unit tests
5. Write integration tests
6. Manual testing & validation
7. Documentation updates

### Phase 2: Rate Limiting (Days 2-3)
1. Install dependencies (`slowapi`, `redis`)
2. Create rate limiter configuration (`rate_limit.py`)
3. Integrate into FastAPI (`main.py`)
4. Apply to all endpoints with decorators
5. Implement custom 429 handler
6. Write unit tests
7. Write integration tests
8. Load testing
9. Redis production setup
10. Documentation updates

### Phase 3: Testing & Validation (Day 3)
1. Run full test suite (`pytest`)
2. Manual end-to-end testing
3. Load testing both features
4. Update API documentation
5. Create deployment notes

---

## Risk Assessment

### Risks for CCPA Endpoint

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Performance with large consent histories | Medium | Medium | Add pagination support if needed |
| Data exposure to wrong company | Low | High | Strict authorization checks in place |
| Schema changes break response | Low | Medium | Comprehensive Pydantic validation |
| Missing consent metadata | Low | Low | Use Optional fields, handle None |

### Risks for Rate Limiting

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Memory leak in rate limit storage | Low | Medium | Use Redis in production |
| False positives block legitimate traffic | Low | High | Thorough testing, monitoring |
| Rate limits too strict/lenient | Medium | Medium | Make configurable via env vars |
| Performance overhead | Low | Low | SlowAPI is highly optimized |

---

## Success Metrics

### CCPA Endpoint Metrics
- Response time: < 500ms for typical user (50 consents)
- Response time: < 2s for power user (500 consents)
- Test coverage: > 90%
- Zero authorization bypass vulnerabilities

### Rate Limiting Metrics
- Response time overhead: < 5ms per request
- False positive rate: < 0.1%
- True positive rate: 100% (all exceeding limits blocked)
- Test coverage: > 90%

---

## Post-Implementation Checklist

### CCPA Endpoint
- [ ] Endpoint accessible at `/api/v1/ccpa/user-data/{user_id}`
- [ ] Response matches schema exactly
- [ ] Authentication required and working
- [ ] Authorization checks prevent cross-company access
- [ ] All consent events returned
- [ ] Policy details included when requested
- [ ] Data summary accurate
- [ ] Rights information complete
- [ ] Unit tests pass (>90% coverage)
- [ ] Integration tests pass
- [ ] Manual testing completed
- [ ] API documentation updated
- [ ] Deployment notes created

### Rate Limiting
- [ ] SlowAPI installed and configured
- [ ] Rate limits enforced per key type
- [ ] 429 responses working correctly
- [ ] Retry-After header present
- [ ] X-RateLimit-* headers present
- [ ] Rate counters reset after window
- [ ] Independent counters per key
- [ ] IP-based limiting for unauthenticated
- [ ] Redis integration working
- [ ] Unit tests pass (>90% coverage)
- [ ] Integration tests pass
- [ ] Load tests pass
- [ ] All endpoints decorated
- [ ] Configuration via environment variables
- [ ] API documentation updated
- [ ] Monitoring/alerting configured

---

## Dependencies & Prerequisites

### System Requirements
- Python 3.11+
- PostgreSQL 14+ (Supabase)
- Redis 7+ (for production rate limiting)
- Node.js 18+ (for frontend if needed)

### Python Packages
```txt
# New dependencies
slowapi==0.1.9
redis==5.0.1

# Existing dependencies (verify versions)
fastapi>=0.104.0
supabase>=2.0.0
pydantic>=2.0.0
pytest>=7.4.0
httpx>=0.25.0
```

### Environment Variables
```env
# Existing
SUPABASE_URL=...
SUPABASE_KEY=...
MOCK_MODE=true

# New for rate limiting
REDIS_URL=redis://localhost:6379/0
RATE_LIMIT_ENABLED=true
```

---

## Rollback Plan

### If CCPA Endpoint Issues
1. Remove endpoint from `ccpa.py`
2. Remove service from `ccpa_service.py`
3. Remove schemas from `ccpa.py` (if not used elsewhere)
4. Revert changes to `deps.py`
5. Remove tests
6. Redeploy previous version

### If Rate Limiting Issues
1. Set `RATE_LIMIT_ENABLED=false` in `.env`
2. Remove rate limit middleware from `main.py`
3. Remove `@limiter.limit()` decorators from endpoints
4. Comment out limiter initialization in `rate_limit.py`
5. Redeploy without rate limiting
6. Investigate issues and fix
7. Re-enable with fix

---

## Documentation Updates

### Files to Update
1. `README.md` - Add rate limiting information
2. `API_DOCUMENTATION.md` - Document CCPA endpoint
3. `DEPLOYMENT_GUIDE.md` - Add Redis setup instructions
4. `TESTING_GUIDE.md` - Add new test instructions
5. `CHANGELOG.md` - Document both features

### Example Changelog Entry
```markdown
## [Unreleased]

### Added
- CCPA Right to Know endpoint (`GET /api/v1/ccpa/user-data/{user_id}`) for complete data export
- Rate limiting on all API endpoints (100 req/min publishable keys, 1000 req/min secret keys)
- Redis support for production rate limiting
- Comprehensive test suite for both features (>90% coverage)

### Changed
- API responses now include `X-RateLimit-*` headers
- 429 status code returned when rate limits exceeded

### Security
- DoS protection via rate limiting
- Proper authentication/authorization checks on CCPA endpoint
```

---

## Estimated Completion Timeline

**Total Time:** 15 hours (2 work days)

### Day 1 (8 hours)
- Morning (4h): CCPA endpoint implementation + basic tests
- Afternoon (4h): CCPA comprehensive testing + documentation

### Day 2 (7 hours)
- Morning (4h): Rate limiting implementation + basic tests
- Afternoon (3h): Rate limiting comprehensive testing + load tests

**Buffer:** 3 hours for unexpected issues, code review feedback, documentation

---

## Conclusion

Both critical tasks are well-defined, have clear requirements from the PRD, and use standard industry approaches:

1. **CCPA Right to Know Endpoint**: Standard REST endpoint returning JSON data export
2. **Rate Limiting**: SlowAPI with Redis backend, industry-standard approach

**Total Effort:** 15 hours
**Risk Level:** Low (standard implementations, well-tested patterns)
**Impact:** Critical (legal compliance + security)
**Priority:** Implement immediately before production launch

After completing these two tasks, the platform will be:
- ✅ **Legally compliant** with CCPA Right to Know requirements
- ✅ **Secure** against abuse and DoS attacks
- ✅ **Production-ready** for California market launch

The only remaining major blocker would be activating the Midnight blockchain integration, but the mock blockchain service provides a functional alternative for initial launch.
