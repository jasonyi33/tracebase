# Consent API Endpoints

This document describes the API endpoints for creating and managing consent records.

## Create Consent Record

Creates a new consent record for a user.

**Endpoint:** `POST /api/v1/consent`

**Authentication:** Required (API key)

**Request Body:**

```json
{
  "user_id": "user-123",
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "purposes": ["ml_training", "analytics", "product_improvement"],
  "data_types": ["chat_messages", "user_profile"],
  "retention_period": "2_years"
}
```

**Response:**

```json
{
  "consent_id": "123e4567-e89b-12d3-a456-426614174000",
  "status": "pending_anchor",
  "created_at": "2023-11-10T15:30:45.123Z"
}
```

**Status Codes:**
- `201 Created`: Consent record created successfully
- `400 Bad Request`: Invalid request body
- `401 Unauthorized`: Invalid API key
- `404 Not Found`: Policy not found
- `500 Internal Server Error`: Server error

## Get Consent Record

Retrieves a consent record by ID.

**Endpoint:** `GET /api/v1/consent/{consent_id}`

**Authentication:** Required (API key)

**Path Parameters:**
- `consent_id`: The ID of the consent record to retrieve

**Response:**

```json
{
  "consent_id": "123e4567-e89b-12d3-a456-426614174000",
  "user_id": "user-123",
  "user_id_hash": "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "policy_version": "1.0",
  "purposes": ["ml_training", "analytics", "product_improvement"],
  "data_types": ["chat_messages", "user_profile"],
  "retention_period": "2_years",
  "status": "anchored",
  "blockchain_tx_id": "0x123abc...",
  "merkle_path": ["0xabcdef...", "0x123456..."],
  "created_at": "2023-11-10T15:30:45.123Z",
  "anchored_at": "2023-11-10T15:31:12.456Z",
  "expires_at": "2025-11-10T15:30:45.123Z",
  "revoked": false,
  "revoked_at": null,
  "revocation_reason": null
}
```

**Status Codes:**
- `200 OK`: Consent record retrieved successfully
- `401 Unauthorized`: Invalid API key
- `404 Not Found`: Consent record not found
- `500 Internal Server Error`: Server error

## Get User Consents

Retrieves all consent records for a specific user.

**Endpoint:** `GET /api/v1/consent/user/{user_id}`

**Authentication:** Required (API key)

**Path Parameters:**
- `user_id`: The ID of the user

**Query Parameters:**
- `active_only` (optional): If true, only returns active (non-revoked) consents
- `policy_id` (optional): Filter by policy ID

**Response:**

```json
{
  "consents": [
    {
      "consent_id": "123e4567-e89b-12d3-a456-426614174000",
      "policy_id": "550e8400-e29b-41d4-a716-446655440000",
      "policy_version": "1.0",
      "purposes": ["ml_training", "analytics", "product_improvement"],
      "data_types": ["chat_messages", "user_profile"],
      "status": "anchored",
      "created_at": "2023-11-10T15:30:45.123Z",
      "revoked": false
    }
  ]
}
```

**Status Codes:**
- `200 OK`: Consent records retrieved successfully
- `401 Unauthorized`: Invalid API key
- `500 Internal Server Error`: Server error

## Revoke Consent

Revokes a consent record.

**Endpoint:** `POST /api/v1/consent/{consent_id}/revoke`

**Authentication:** Required (API key)

**Path Parameters:**
- `consent_id`: The ID of the consent record to revoke

**Request Body:**

```json
{
  "revocation_reason": "user_request"
}
```

**Response:**

```json
{
  "consent_id": "123e4567-e89b-12d3-a456-426614174000",
  "revoked": true,
  "revoked_at": "2023-11-15T10:20:30.123Z",
  "revocation_reason": "user_request"
}
```

**Status Codes:**
- `200 OK`: Consent record revoked successfully
- `400 Bad Request`: Invalid request body
- `401 Unauthorized`: Invalid API key
- `404 Not Found`: Consent record not found
- `500 Internal Server Error`: Server error