# API Key Authentication

Use two-tier key system: publishable (client-safe) and secret (server-only).

## Key Types

**Publishable keys** (`tb_live_pk_*`, `tb_test_pk_*`):
- Safe to embed in client-side code (JavaScript, mobile apps)
- Can ONLY record consents (POST /api/v1/consent)
- Rate limit: 100 requests/minute

**Secret keys** (`tb_live_sk_*`, `tb_test_sk_*`):
- Server-side only - NEVER expose in client code
- Full API access (read consents, manage policies, verify datasets)
- Rate limit: 1000 requests/minute

## Usage

```python
# Endpoint requiring secret key
@router.get("/consent/{consent_id}")
async def get_consent(
    consent_id: str,
    api_key_data: dict = Depends(get_secret_key)  # Enforces secret key
):
    ...

# Endpoint accepting either key type
@router.post("/consent")
async def create_consent(
    consent_data: ConsentCreate,
    api_key_data: dict = Depends(get_api_key)  # Accepts pk_ or sk_
):
    ...
```

## Key Validation Pattern

```python
async def get_secret_key(api_key_data: dict = Depends(get_api_key)) -> dict:
    if api_key_data["key_type"] != "secret":
        raise HTTPException(
            status_code=403,
            detail="This endpoint requires a secret API key"
        )
    return api_key_data
```

## Test vs Live Environments

- `tb_test_*` - Sandbox environment, separate data storage, no blockchain anchoring
- `tb_live_*` - Production environment, real blockchain anchoring
- Never mix test/live keys - validate prefix in middleware

## Common Mistakes

**❌ DON'T:** Embed secret keys in frontend
```javascript
// WRONG - exposes full API access
Tracebase.init({ apiKey: 'tb_live_sk_abc123...' })
```

**✅ DO:** Use publishable keys client-side
```javascript
// CORRECT - limited to consent recording
Tracebase.init({ apiKey: 'tb_live_pk_xyz789...' })
```

## Why This Pattern

Tradeoff between security and simplicity:
- Developers can safely embed keys in client code without complex permission management
- Key type automatically determines allowed operations (no role configuration)
- Prevents accidental exposure of sensitive read/delete operations
