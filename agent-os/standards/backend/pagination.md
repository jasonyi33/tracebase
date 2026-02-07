# Pagination

Use cursor-based pagination for list endpoints. Never use offset/limit pagination.

## Response Format

All list endpoints return:

```json
{
  "consents": [...],        // or "policies", "data", etc.
  "next_cursor": "string",  // null if no more pages
  "total": 1234             // total count (optional)
}
```

## Query Parameters

```
GET /api/v1/consent?limit=50&cursor=2024-01-15T10:30:00Z
```

- `limit` - Items per page (default: 50, max: 100)
- `cursor` - Pagination cursor (timestamp from previous response)

## Implementation

Use `created_at` timestamp as cursor:

```python
@router.get("/consent")
async def list_consents(
    cursor: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
    api_key_data: dict = Depends(get_secret_key)
):
    query = db.query(ConsentEvent).filter(
        ConsentEvent.company_id == api_key_data["company_id"]
    )

    # Apply cursor filter
    if cursor:
        cursor_time = datetime.fromisoformat(cursor)
        query = query.filter(ConsentEvent.created_at < cursor_time)

    # Order by created_at DESC (newest first)
    query = query.order_by(ConsentEvent.created_at.desc())

    # Fetch limit + 1 to check if more pages exist
    consents = query.limit(limit + 1).all()

    # Determine next cursor
    has_more = len(consents) > limit
    if has_more:
        consents = consents[:limit]
        next_cursor = consents[-1].created_at.isoformat()
    else:
        next_cursor = None

    return {
        "consents": consents,
        "next_cursor": next_cursor,
        "total": query.count()  # Optional - can be expensive
    }
```

## Client Usage

```typescript
let cursor = null
let allConsents = []

do {
  const response = await fetch(
    `/api/v1/consent?limit=50${cursor ? '&cursor=' + cursor : ''}`
  )
  const data = await response.json()

  allConsents.push(...data.consents)
  cursor = data.next_cursor
} while (cursor !== null)
```

## Filtering + Pagination

Filters combine with cursor:

```python
GET /api/v1/consent?user_id=user_123&status=active&cursor=...

# Implementation
query = query.filter(ConsentEvent.user_id == user_id)
query = query.filter(ConsentEvent.status == status)
if cursor:
    query = query.filter(ConsentEvent.created_at < cursor)
query = query.order_by(ConsentEvent.created_at.desc())
```

## Why Cursor-Based

**Performance:**
- Offset pagination: `OFFSET 10000 LIMIT 50` scans 10,050 rows
- Cursor pagination: `WHERE created_at < X LIMIT 50` uses index, scans 50 rows
- Performance stays constant regardless of page depth

**Consistency:**
- Offset pagination: If item deleted on page 1, user sees duplicate on page 2
- Cursor pagination: Always shows consistent snapshot, no duplicates/skips

## Trade-offs

**Advantages:**
- Fast at any page depth
- No duplicate/missing items during pagination
- Efficient with proper index on `created_at`

**Disadvantages:**
- Can't jump to arbitrary page (no "go to page 5")
- Can't show total page count (only "Load More")
- Acceptable for API use, dashboard uses infinite scroll
