# Tenant Isolation

Always filter by `company_id` in database queries. Return 404 (not 403) for cross-tenant access to prevent resource enumeration.

## Filter Every Query

ALL queries that touch user data MUST filter by `company_id`:

```python
# Get consent - MUST filter by company_id
@router.get("/consent/{consent_id}")
async def get_consent(
    consent_id: str,
    api_key_data: dict = Depends(get_secret_key)
):
    consent = await db.query(ConsentEvent).filter(
        ConsentEvent.consent_id == consent_id,
        ConsentEvent.company_id == api_key_data["company_id"]  # REQUIRED
    ).first()

    if not consent:
        raise HTTPException(404, detail="Consent record not found")

    return consent
```

**❌ DON'T:** Query by ID without company_id filter
```python
# BAD - allows cross-tenant access
consent = await db.query(ConsentEvent).filter(
    ConsentEvent.consent_id == consent_id
).first()

if consent.company_id != api_key_data["company_id"]:
    raise HTTPException(403, detail="Access denied")  # Leaks existence!
```

**✅ DO:** Include company_id in WHERE clause
```python
# GOOD - database-level isolation
consent = await db.query(ConsentEvent).filter(
    ConsentEvent.consent_id == consent_id,
    ConsentEvent.company_id == api_key_data["company_id"]
).first()

if not consent:
    raise HTTPException(404, detail="Consent record not found")
```

## Return 404 for Cross-Tenant Access

Never distinguish between "doesn't exist" and "exists but forbidden":

```python
# Single response for both cases
if not consent:
    raise HTTPException(404, detail="Consent record not found")
    # Could mean:
    # 1. Consent ID doesn't exist at all
    # 2. Consent exists but belongs to different company
    # Attacker can't tell which!
```

**Why 404 instead of 403:**
- **403 "Forbidden"** tells attacker: "This resource exists, you can't access it"
- **404 "Not Found"** tells attacker: "I have no idea what you're talking about"
- Prevents enumeration attacks (testing valid IDs)

## List Queries

Always include company_id filter:

```python
# List consents
@router.get("/consent")
async def list_consents(
    user_id: Optional[str] = None,
    api_key_data: dict = Depends(get_secret_key)
):
    query = db.query(ConsentEvent).filter(
        ConsentEvent.company_id == api_key_data["company_id"]  # REQUIRED
    )

    if user_id:
        query = query.filter(ConsentEvent.user_id == user_id)

    return query.all()
```

## Policies and Other Resources

Same pattern for policies, API keys, all company data:

```python
# Get policy
policy = await db.query(Policy).filter(
    Policy.id == policy_id,
    Policy.company_id == api_key_data["company_id"]  # REQUIRED
).first()

# List API keys
api_keys = await db.query(ApiKey).filter(
    ApiKey.company_id == api_key_data["company_id"]  # REQUIRED
).all()
```

## Public Endpoints - No Filtering

Public verification endpoints don't filter by company:

```python
# Public consent verification - no auth, no filtering
@router.get("/verify/{consent_id}")
async def verify_consent(consent_id: str):
    consent = await db.query(ConsentEvent).filter(
        ConsentEvent.consent_id == consent_id
        # NO company_id filter - intentionally public
    ).first()

    if not consent:
        return {"valid": False}

    # Return public data only (no user PII)
    return {
        "valid": True,
        "user_id_hash": consent.user_id_hash,  # Hashed, not raw user_id
        "purposes": consent.purposes,
        "blockchain_tx_id": consent.blockchain_tx_id
    }
```

## Database Indexes

Index company_id for fast filtering:

```sql
CREATE INDEX idx_consents_company_id ON consent_events(company_id);
CREATE INDEX idx_policies_company_id ON policies(company_id);
CREATE INDEX idx_api_keys_company_id ON api_keys(company_id);

-- Composite indexes for common queries
CREATE INDEX idx_consents_company_user
  ON consent_events(company_id, user_id);
CREATE INDEX idx_consents_company_status
  ON consent_events(company_id, status);
```

## Testing Tenant Isolation

Test cross-tenant access attempts:

```python
def test_tenant_isolation():
    # Company A creates consent
    consent_a = create_consent(company_id="company-a", user_id="user1")

    # Company B tries to access Company A's consent
    response = client.get(
        f"/api/v1/consent/{consent_a.consent_id}",
        headers={"Authorization": f"Bearer {company_b_secret_key}"}
    )

    # Should get 404, not 403 or 200
    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()
```

## Why Query-Level Filtering

Manual filtering in queries (not RLS) because:
- **Explicit:** Every query shows isolation intent in code
- **Debuggable:** Can see filters in logs/query traces
- **Portable:** Works with any database, not Postgres-specific
- **Simple:** No session variables or RLS policy complexity

## Common Mistakes

**❌ Filtering after query:**
```python
# BAD - fetches all companies' data, filters in Python
all_consents = await db.query(ConsentEvent).all()
my_consents = [c for c in all_consents if c.company_id == my_company_id]
```

**❌ Using 403 for cross-tenant:**
```python
# BAD - leaks existence
if consent.company_id != api_key_data["company_id"]:
    raise HTTPException(403)  # Attacker knows it exists!
```

**❌ Forgetting company_id filter:**
```python
# BAD - no isolation
consent = await db.query(ConsentEvent).filter(
    ConsentEvent.user_id == user_id  # Missing company_id!
).first()
```
