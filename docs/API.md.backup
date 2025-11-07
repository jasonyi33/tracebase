# Tracebase API Documentation

This document provides comprehensive documentation for the Tracebase API.

## Base URL

```
https://api.tracebase.app/v1
```

## Authentication

All API requests require authentication with an API key, which should be included in the `Authorization` header:

```
Authorization: Bearer tb_live_sk_12345abcdef
```

API keys come in two types:

- **Secret API Keys** (`tb_live_sk_*` or `tb_test_sk_*`): Required for most write operations
- **Publishable API Keys** (`tb_live_pk_*` or `tb_test_pk_*`): Used for read operations and SDK initialization

## API Endpoints

### Consent Management

#### Record Consent

```http
POST /consent
```

Records a user's consent for specific data collection purposes.

**Request Body:**

```json
{
  "user_id": "user-123",
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "purposes": ["ml_training", "analytics", "product_improvement"],
  "data_types": ["chat_messages", "user_profile"],
  "retention_period": "2_years",
  "metadata": {
    "do_not_sell": false,
    "platform": "web",
    "version": "1.0.0"
  }
}
```

**Response (201 Created):**

```json
{
  "consent_id": "123e4567-e89b-12d3-a456-426614174000",
  "status": "pending_anchor",
  "created_at": "2023-10-15T14:30:00.000Z",
  "proof_url": "https://verify.tracebase.app/proof/123e4567-e89b-12d3-a456-426614174000"
}
```

#### Get Consent

```http
GET /consent/{consent_id}
```

Retrieves details for a specific consent record.

**Parameters:**

- `consent_id`: The UUID of the consent record

**Response (200 OK):**

```json
{
  "consent_id": "123e4567-e89b-12d3-a456-426614174000",
  "user_id": "user-123",
  "user_id_hash": "5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5",
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "policy_version": "v1.0",
  "purposes": ["ml_training", "analytics", "product_improvement"],
  "data_types": ["chat_messages", "user_profile"],
  "retention_period": "2_years",
  "status": "anchored",
  "proof_hash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  "blockchain_tx_id": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
  "merkle_path": ["0x1234...", "0x5678..."],
  "created_at": "2023-10-15T14:30:00.000Z",
  "anchored_at": "2023-10-15T14:45:00.000Z",
  "revoked": false,
  "revoked_at": null,
  "revocation_reason": null,
  "expires_at": "2025-10-15T14:30:00.000Z"
}
```

#### List Consents

```http
GET /consent
```

Lists all consent records for the authenticated company with pagination.

**Query Parameters:**

- `limit`: Number of records per page (default: 50, max: 100)
- `cursor`: Pagination cursor from previous response
- `status`: Filter by status ("pending_anchor", "anchored", "revoked")
- `user_id`: Filter by user ID
- `policy_id`: Filter by policy ID

**Response (200 OK):**

```json
{
  "data": [
    {
      "consent_id": "123e4567-e89b-12d3-a456-426614174000",
      "user_id": "user-123",
      "policy_id": "550e8400-e29b-41d4-a716-446655440000",
      "purposes": ["ml_training", "analytics"],
      "status": "anchored",
      "created_at": "2023-10-15T14:30:00.000Z"
    }
    // More consent records...
  ],
  "cursor": "eyJpZCI6IjEyM2U0NTY3LWU4OWItMTJkMy1hNDU2LTQyNjYxNDE3NDAwMCJ9",
  "has_more": true
}
```

#### Revoke Consent

```http
DELETE /consent/{consent_id}
```

Revokes a specific consent record.

**Parameters:**

- `consent_id`: The UUID of the consent record

**Request Body:**

```json
{
  "revocation_reason": "user_request"
}
```

**Response (200 OK):**

```json
{
  "consent_id": "123e4567-e89b-12d3-a456-426614174000",
  "status": "revoked",
  "revoked": true,
  "revoked_at": "2023-10-16T10:15:00.000Z",
  "revocation_reason": "user_request"
}
```

### Policy Management

#### Create Policy

```http
POST /policies
```

Creates a new consent policy.

**Request Body:**

```json
{
  "name": "Data Collection Policy",
  "description": "Policy for collecting user data for AI training",
  "available_purposes": ["ml_training", "analytics", "product_improvement"],
  "available_data_types": ["chat_messages", "user_profile"],
  "retention_periods": ["30_days", "90_days", "1_year", "2_years"]
}
```

**Response (201 Created):**

```json
{
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Data Collection Policy",
  "description": "Policy for collecting user data for AI training",
  "version": "v1.0",
  "available_purposes": ["ml_training", "analytics", "product_improvement"],
  "available_data_types": ["chat_messages", "user_profile"],
  "retention_periods": ["30_days", "90_days", "1_year", "2_years"],
  "created_at": "2023-10-15T13:00:00.000Z",
  "updated_at": "2023-10-15T13:00:00.000Z",
  "is_active": true
}
```

#### Get Policy

```http
GET /policies/{policy_id}
```

Retrieves details for a specific policy.

**Parameters:**

- `policy_id`: The UUID of the policy

**Response (200 OK):**

```json
{
  "policy_id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Data Collection Policy",
  "description": "Policy for collecting user data for AI training",
  "version": "v1.0",
  "available_purposes": ["ml_training", "analytics", "product_improvement"],
  "available_data_types": ["chat_messages", "user_profile"],
  "retention_periods": ["30_days", "90_days", "1_year", "2_years"],
  "created_at": "2023-10-15T13:00:00.000Z",
  "updated_at": "2023-10-15T13:00:00.000Z",
  "is_active": true
}
```

### Verification API

#### Verify Consent

```http
GET /verify/{consent_id}
```

Verifies a specific consent record. This endpoint is public and does not require authentication.

**Parameters:**

- `consent_id`: The UUID of the consent record

**Response (200 OK):**

```json
{
  "verification_result": {
    "valid": true,
    "consent_id": "123e4567-e89b-12d3-a456-426614174000",
    "user_id_hash": "5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5",
    "purposes": ["ml_training", "analytics"],
    "data_types": ["chat_messages"],
    "created_at": "2023-10-15T14:30:00.000Z",
    "status": "anchored",
    "blockchain_proof": {
      "tx_id": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
      "block_number": 12345678,
      "anchored_at": "2023-10-15T14:45:00.000Z",
      "explorer_url": "https://explorer.midnight.network/tx/0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
    }
  }
}
```

#### Verify Dataset

```http
POST /verify/dataset
```

Verifies consent coverage for a dataset of user IDs. Requires a secret API key.

**Request Body:**

```json
{
  "user_ids": ["user-123", "user-456", "user-789"],
  "required_purposes": ["ml_training"],
  "required_data_types": ["chat_messages"]
}
```

**Response (200 OK):**

```json
{
  "verification_result": {
    "coverage_percentage": 66.7,
    "valid_users": ["user-123", "user-456"],
    "invalid_users": ["user-789"],
    "revoked_users": [],
    "compliance_score": "B",
    "verification_time": "2023-10-15T15:30:00.000Z"
  }
}
```

### CCPA Compliance

#### Delete User Data Request

```http
POST /ccpa/delete-request
```

Initiates a CCPA data deletion request, revoking all consents for a user.

**Request Body:**

```json
{
  "user_id": "user-123",
  "request_reason": "ccpa_request"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "revoked_consents_count": 5,
  "message": "All consents for user-123 have been revoked"
}
```

#### Get User Data

```http
GET /ccpa/user-data/{user_id}
```

Retrieves all data associated with a user ID for CCPA compliance.

**Parameters:**

- `user_id`: The ID of the user

**Response (200 OK):**

```json
{
  "user_id": "user-123",
  "user_id_hash": "5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5",
  "consents": [
    {
      "consent_id": "123e4567-e89b-12d3-a456-426614174000",
      "policy_id": "550e8400-e29b-41d4-a716-446655440000",
      "purposes": ["ml_training", "analytics"],
      "data_types": ["chat_messages"],
      "created_at": "2023-10-15T14:30:00.000Z",
      "status": "anchored"
    }
    // More consent records...
  ]
}
```

## Error Codes

| Code | Description                                                    |
| ---- | -------------------------------------------------------------- |
| 400  | Bad Request - Invalid input parameters                         |
| 401  | Unauthorized - Invalid or missing API key                      |
| 403  | Forbidden - API key doesn't have permission for this operation |
| 404  | Not Found - Resource not found                                 |
| 429  | Too Many Requests - Rate limit exceeded                        |
| 500  | Internal Server Error - Something went wrong on our end        |

## Rate Limits

- **Publishable API Keys:** 100 requests per minute
- **Secret API Keys:** 1000 requests per minute
- **Verification API:** 10 requests per minute for public endpoints

## Webhooks

Tracebase can send webhook events to notify your application of consent events:

- `consent.created` - When a new consent is recorded
- `consent.anchored` - When a consent is anchored to blockchain
- `consent.revoked` - When a consent is revoked

Configure webhooks in your dashboard settings.
