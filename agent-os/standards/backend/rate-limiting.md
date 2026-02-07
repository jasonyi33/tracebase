# Rate Limiting

Apply different rate limits based on API key type. Use per-key limits for authenticated requests, per-IP for public endpoints.

## Rate Limits by Key Type

- **Publishable keys** (`pk_*`): **100 requests/minute**
- **Secret keys** (`sk_*`): **1000 requests/minute**
- **IP address** (unauthenticated): **20 requests/minute**

## Implementation

Use SlowAPI with dynamic limit function:

```python
from slowapi import Limiter
from fastapi import Request

def dynamic_rate_limit(request: Request) -> str:
    """Return rate limit string based on request authentication"""
    auth_header = request.headers.get("Authorization", "")

    if auth_header.startswith("Bearer "):
        api_key = auth_header[7:]

        if api_key.startswith("tb_live_pk_") or api_key.startswith("tb_test_pk_"):
            return "100/minute"  # Publishable key
        elif api_key.startswith("tb_live_sk_") or api_key.startswith("tb_test_sk_"):
            return "1000/minute"  # Secret key

    # No auth or invalid key
    return "20/minute"  # IP-based limit

limiter = Limiter(
    key_func=get_api_key_from_request,
    default_limits=["1000/minute"],
    storage_uri="memory://",  # Use Redis in production
    headers_enabled=True  # Add X-RateLimit-* headers
)

# Apply to endpoint
@router.post("/consent")
@limiter.limit(dynamic_rate_limit)
async def create_consent(
    request: Request,  # Required for rate limiting
    consent_data: ConsentCreate,
    api_key_data: dict = Depends(get_api_key)
):
    ...
```

## Rate Limit Headers

Include these headers in ALL responses (success and error):

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 73
X-RateLimit-Reset: 1640000000  # Unix timestamp
```

## 429 Response Format

When limit exceeded:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 42
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1640000042

{
  "detail": "Rate limit exceeded. Maximum 100 requests per minute for publishable API keys.",
  "retry_after": 42,
  "limit": 100,
  "window": "60 seconds"
}
```

## Client Retry Logic

SDK should handle 429 responses:

```typescript
async function requestWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options)

    if (response.status === 429) {
      const retryAfter = parseInt(response.headers.get('Retry-After') || '60')
      await sleep(retryAfter * 1000)
      continue  // Retry after waiting
    }

    return response
  }

  throw new Error('Max retries exceeded')
}
```

## Why Different Limits

**Security:**
- Publishable keys are embedded in client code (easily extracted)
- Lower limits reduce abuse if key is leaked (100 req/min = max 144k/day)

**Usage patterns:**
- Secret keys perform bulk operations (batch queries, dataset verification)
- Server-side apps need higher throughput (1000 req/min = 1.44M/day)

## Scope: Per-Key vs Per-IP

- **Authenticated requests:** Limit per API key (each customer isolated)
- **Public endpoints:** Limit per IP address (no auth required)
  - Example: `GET /api/v1/verify/:consent_id` uses IP-based limiting

## Storage Backend

- **Development:** In-memory storage (`memory://`)
- **Production:** Redis (`redis://...`) for distributed rate limiting
  - Multiple backend instances share rate limit counters
  - Prevents limit bypassing via load balancer
