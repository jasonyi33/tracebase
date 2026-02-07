# CCPA Compliance

Provide dedicated endpoints for CCPA Right to Delete and Right to Know. Store "Do Not Sell" preference in consent metadata.

## CCPA Endpoints

### Right to Delete

```python
POST /api/v1/ccpa/delete-request
```

Revoke all consents for a user (account deletion):

```json
// Request
{
  "user_id": "user_12345",
  "reason": "User requested data deletion under CCPA"
}

// Response: 200 OK
{
  "revoked_count": 42,
  "consent_ids": ["uuid1", "uuid2", ...],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Implementation:**

```python
@router.post("/ccpa/delete-request")
async def ccpa_delete_request(
    request: DeleteRequest,
    api_key_data: dict = Depends(get_secret_key)
):
    # Log CCPA request for audit trail
    logger.info(
        f"CCPA deletion request for user {request.user_id} "
        f"by company {api_key_data['company_id']}"
    )

    # Revoke all consents for this user
    result = await consent_service.batch_revoke_user_consents(
        user_id=request.user_id,
        company_id=api_key_data["company_id"],
        reason=request.reason or "CCPA deletion request"
    )

    return {
        "revoked_count": result["revoked_count"],
        "consent_ids": result["consent_ids"],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
```

### Right to Know

```python
GET /api/v1/ccpa/user-data/:user_id
```

Return all data for a user (data access request):

```json
// Response: 200 OK
{
  "user_id": "user_12345",
  "consents": [
    {
      "consent_id": "uuid",
      "policy_id": "uuid",
      "policy_version": "v1.0",
      "purposes": ["ml_training", "analytics"],
      "data_types": ["chat_messages"],
      "created_at": "2024-01-15T10:30:00Z",
      "status": "active",
      "revoked": false
    }
  ],
  "policies": [
    {
      "policy_id": "uuid",
      "version": "v1.0",
      "title": "Training Data Policy",
      "purposes": [...],
      "data_types": [...]
    }
  ],
  "do_not_sell_preference": true,
  "generated_at": "2024-01-15T10:30:00Z"
}
```

**Implementation:**

```python
@router.get("/ccpa/user-data/{user_id}")
async def ccpa_user_data(
    user_id: str,
    api_key_data: dict = Depends(get_secret_key)
):
    logger.info(
        f"CCPA data access request for user {user_id} "
        f"by company {api_key_data['company_id']}"
    )

    # Get all consents for user
    consents = await db.query(ConsentEvent).filter(
        ConsentEvent.user_id == user_id,
        ConsentEvent.company_id == api_key_data["company_id"]
    ).all()

    # Get unique policies
    policy_ids = {c.policy_id for c in consents}
    policies = await db.query(Policy).filter(
        Policy.id.in_(policy_ids)
    ).all()

    # Check Do Not Sell preference
    do_not_sell = any(
        c.metadata.get("do_not_sell", False) for c in consents
    )

    return {
        "user_id": user_id,
        "consents": [serialize_consent(c) for c in consents],
        "policies": [serialize_policy(p) for p in policies],
        "do_not_sell_preference": do_not_sell,
        "generated_at": datetime.now(timezone.utc).isoformat()
    }
```

## Do Not Sell Preference

Store in consent metadata field:

```json
// Consent with Do Not Sell enabled
{
  "user_id": "user_12345",
  "purposes": ["analytics"],  // Marketing excluded
  "data_types": ["usage_data"],
  "metadata": {
    "do_not_sell": true,
    "ip_address": "192.168.1.1"
  }
}
```

**SDK modal integration:**

```javascript
// User toggles "Do Not Sell"
Tracebase.recordConsent({
  userId: 'user_12345',
  purposes: ['analytics'],  // Excludes 'marketing', 'data_sharing'
  dataTypes: ['usage_data'],
  metadata: {
    do_not_sell: userToggledDoNotSell  // true/false
  }
})
```

## Audit Logging

All CCPA requests must be logged:

```python
# Include in application logs
logger.info(
    "CCPA request",
    extra={
        "request_type": "delete" | "access",
        "user_id": user_id,
        "company_id": company_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "api_key_prefix": api_key_data["key_type"]  // Don't log full key
    }
)
```

Retain CCPA request logs for minimum 2 years (regulatory requirement).

## Why Separate Endpoints

**Legal compliance:**
- CCPA explicitly requires "Right to Delete" and "Right to Know" mechanisms
- Separate endpoints make regulatory intent clear
- Easier to demonstrate compliance in audits

**Audit trail:**
- Dedicated endpoints allow separate logging/tracking
- Can generate CCPA-specific reports
- Distinguishes user deletion from consent revocation

## Implementation Checklist

- [ ] POST /api/v1/ccpa/delete-request endpoint
- [ ] GET /api/v1/ccpa/user-data/:user_id endpoint
- [ ] "Do Not Sell" toggle in SDK modal
- [ ] Store do_not_sell in consent metadata
- [ ] Log all CCPA requests for audit
- [ ] Retain logs for 2+ years
- [ ] Test deletion revokes all user consents
- [ ] Test data access returns complete user data
