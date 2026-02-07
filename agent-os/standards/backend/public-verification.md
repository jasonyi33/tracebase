# Public Verification

Provide unauthenticated consent verification endpoint. Return only non-PII data (hashed user ID, purposes, blockchain proof).

## Public Endpoint

```python
GET /api/v1/verify/:consent_id
```

**No authentication required** - anyone can verify any consent.

## Response Format

```json
{
  "valid": true,
  "consent_id": "uuid",
  "user_id_hash": "sha256-hash-of-user-id",
  "policy_version": "v1.0",
  "purposes": ["ml_training", "analytics"],
  "data_types": ["chat_messages"],
  "timestamp": "2024-01-15T10:30:00Z",
  "blockchain_proof": {
    "tx_id": "midnight-tx-abc123",
    "block_number": 123456,
    "merkle_proof": ["0xhash1", "0xhash2", ...]
  },
  "revoked": false,
  "revoked_at": null
}
```

If consent doesn't exist:

```json
{
  "valid": false
}
```

## Implementation

```python
@router.get("/verify/{consent_id}")
@limiter.limit("20/minute")  # IP-based rate limit
async def verify_consent(request: Request, consent_id: str):
    """
    Public consent verification - no authentication required.
    Anyone can verify blockchain proofs for transparency.
    """
    consent = await db.query(ConsentEvent).filter(
        ConsentEvent.consent_id == consent_id
        # NO company_id filter - intentionally public
    ).first()

    if not consent:
        return {"valid": False}

    # Return only public, non-PII data
    return {
        "valid": True,
        "consent_id": consent.consent_id,
        "user_id_hash": consent.user_id_hash,  # Hashed, not raw
        "policy_version": consent.policy_version,
        "purposes": consent.purposes,
        "data_types": consent.data_types,
        "timestamp": consent.created_at.isoformat(),
        "blockchain_proof": {
            "tx_id": consent.blockchain_tx_id,
            "block_number": consent.block_number,
            "merkle_proof": consent.merkle_proof
        } if consent.status == "anchored" else None,
        "revoked": consent.revoked,
        "revoked_at": consent.revoked_at.isoformat() if consent.revoked_at else None
    }
```

## What to Include vs Exclude

**✅ Include (public data):**
- `user_id_hash` - SHA-256 hash of user_id (not reversible)
- `purposes` - What data is used for
- `data_types` - What kind of data
- `blockchain_proof` - Tx ID, block number, Merkle proof
- `revoked` status and timestamp

**❌ Exclude (PII/sensitive):**
- `user_id` - Raw user identifier (use hash instead)
- `company_id` - Which company created this
- `metadata` - May contain IP addresses or custom PII
- Any fields added to metadata by customer

## Public Proof Page

Server-side render proof page at:

```
https://tracebase.io/proof/{consent_id}
```

HTML page showing:
- ✅ "Verified" badge (or ❌ "Invalid")
- User ID hash (first 12 chars + "...")
- Consent timestamp
- Purposes and data types
- Blockchain transaction link
- QR code of proof URL

**Implementation:**

```python
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates

templates = Jinja2Templates(directory="templates")

@router.get("/proof/{consent_id}", response_class=HTMLResponse)
async def proof_page(request: Request, consent_id: str):
    # Fetch consent data (same as verify endpoint)
    verification = await verify_consent(request, consent_id)

    # Render HTML template
    return templates.TemplateResponse(
        "proof.html",
        {
            "request": request,
            "consent_id": consent_id,
            "verification": verification,
            "proof_url": f"https://tracebase.io/proof/{consent_id}"
        }
    )
```

## Rate Limiting

Public endpoint uses IP-based rate limiting:

```python
@limiter.limit("20/minute")  # Per IP address
async def verify_consent(request: Request, consent_id: str):
    ...
```

Lower limit (20/min) than authenticated endpoints (100-1000/min).

## Why Public Verification

**Transparency:**
- Core value proposition: consent is **verifiable** by anyone
- Blockchain proofs are meaningless if only creator can verify
- Public verification builds trust in the system

**Marketplace use case:**
- Data marketplace buyers can verify datasets before purchase
- Don't need seller's API key to check consent coverage
- Can independently validate claims ("98% consent coverage")

## Security Considerations

**No PII exposure:**
- User IDs are hashed (SHA-256, not reversible)
- No names, emails, or identifiable information
- Company identity is hidden

**Rate limiting:**
- IP-based limits prevent scraping all consents
- Can't enumerate consent IDs via public endpoint
- 20 req/min allows verification but prevents bulk access

**Revocation visibility:**
- Show revoked status transparently
- If consent was revoked, verification shows this
- Prevents using revoked consents as proof

## Testing

Test public access:

```python
def test_public_verification():
    # Create consent
    consent = create_consent(user_id="user123")

    # Verify WITHOUT authentication
    response = client.get(f"/api/v1/verify/{consent.consent_id}")
    # No Authorization header

    assert response.status_code == 200
    data = response.json()
    assert data["valid"] == True
    assert data["user_id_hash"] != "user123"  # Must be hashed
    assert "user_id" not in data  # Raw ID must not be present
```
