# Error Response Format

Use structured error objects with error codes for tracking. Hide internal details in 500 errors.

## Standard Format (4xx Errors)

```json
{
  "error": {
    "code": "invalid_request",
    "message": "User ID is required",
    "field": "user_id"
  }
}
```

## HTTP Status Codes

Use standard codes consistently:

- **200 OK** - Successful GET/PUT/DELETE
- **201 Created** - Successful POST (resource created)
- **400 Bad Request** - Invalid input (validation failure)
- **401 Unauthorized** - Missing/invalid API key
- **403 Forbidden** - Valid key but insufficient permissions
- **404 Not Found** - Resource doesn't exist
- **429 Too Many Requests** - Rate limit exceeded
- **500 Internal Server Error** - Server error

## Error Code Examples

```python
# 400 - Validation error
HTTPException(
    status_code=400,
    detail={
        "error": {
            "code": "invalid_request",
            "message": "User ID is required",
            "field": "user_id"
        }
    }
)

# 401 - Missing API key
HTTPException(
    status_code=401,
    detail={
        "error": {
            "code": "missing_api_key",
            "message": "API key is required in Authorization header"
        }
    },
    headers={"WWW-Authenticate": "Bearer"}
)

# 403 - Insufficient permissions
HTTPException(
    status_code=403,
    detail={
        "error": {
            "code": "forbidden",
            "message": "This endpoint requires a secret API key"
        }
    }
)

# 404 - Not found
HTTPException(
    status_code=404,
    detail={
        "error": {
            "code": "not_found",
            "message": "Consent record not found"
        }
    }
)
```

## 500 Errors - Hide Internal Details

For server errors, return generic message (security):

```python
try:
    result = await dangerous_operation()
except Exception as e:
    logger.exception("Internal error")  # Log full stack trace
    raise HTTPException(
        status_code=500,
        detail="Internal server error"  # Generic message to client
    )
```

**Never expose:**
- Stack traces
- Database errors
- File paths
- Internal variable names

## Tenant Isolation Errors

Return 404 (not 403) for cross-tenant access to avoid existence leaks:

```python
# DON'T: Leaks that consent exists
if consent.company_id != api_key_data["company_id"]:
    raise HTTPException(403, detail="Access denied")

# DO: Hides existence from other tenants
if consent.company_id != api_key_data["company_id"]:
    raise HTTPException(404, detail="Consent record not found")
```

## Pydantic Validation Errors

FastAPI auto-formats Pydantic errors:

```json
// Request with missing field
POST /api/v1/consent
{
  "purposes": ["ml_training"]
  // Missing user_id
}

// Response: 422 Unprocessable Entity
{
  "detail": [
    {
      "loc": ["body", "user_id"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

Don't customize Pydantic error format - clients expect standard 422 structure.

## Why Structured Errors

**Debugging:**
- Error codes are searchable in logs (`grep "invalid_request"`)
- Track error frequency by code in monitoring
- Consistent codes across similar errors

**Security:**
- 500 errors hide internal implementation details
- Generic messages prevent information leakage
- Tenant isolation via 404 prevents resource enumeration

## Common Error Codes

- `invalid_request` - General validation failure
- `missing_api_key` - No Authorization header
- `invalid_api_key` - Key not found or revoked
- `forbidden` - Valid auth but insufficient permissions
- `not_found` - Resource doesn't exist (or tenant mismatch)
- `rate_limit_exceeded` - Too many requests
- `blockchain_error` - Blockchain anchoring failed (rare)
