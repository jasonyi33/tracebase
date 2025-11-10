# tracebase api documentation# Tracebase API Documentation



comprehensive api reference for tracebase consent management platformThis document provides comprehensive documentation for the Tracebase API.



## base url## Base URL



``````

development: http://localhost:8000https://api.tracebase.app/v1

production: https://api.tracebase.io```

```

## Authentication

## authentication

All API requests require authentication with an API key, which should be included in the `Authorization` header:

all endpoints except verification require api key authentication via bearer token.

```

### request headersAuthorization: Bearer tb_live_sk_12345abcdef

```

```http

Authorization: Bearer {api_key}API keys come in two types:

Content-Type: application/json

```- **Secret API Keys** (`tb_live_sk_*` or `tb_test_sk_*`): Required for most write operations

- **Publishable API Keys** (`tb_live_pk_*` or `tb_test_pk_*`): Used for read operations and SDK initialization

### api key types

## API Endpoints

- **publishable key** (`tb_test_pk_*` or `tb_live_pk_*`): client-side operations

- **secret key** (`tb_test_sk_*` or `tb_live_sk_*`): server-side operations (required for most endpoints)### Consent Management



### test api key#### Record Consent



``````http

tb_test_sk_12345POST /consent

``````



---Records a user's consent for specific data collection purposes.



## consent management**Request Body:**



### create consent record```json

{

record user consent for data collection purposes.  "user_id": "user-123",

  "policy_id": "550e8400-e29b-41d4-a716-446655440000",

**endpoint:** `POST /api/v1/consent`    "purposes": ["ml_training", "analytics", "product_improvement"],

**auth:** secret key required  "data_types": ["chat_messages", "user_profile"],

  "retention_period": "2_years",

#### request body  "metadata": {

    "do_not_sell": false,

```json    "platform": "web",

{    "version": "1.0.0"

  "user_id": "user_12345",  }

  "policy_id": "550e8400-e29b-41d4-a716-446655440000",}

  "purposes": ["ml_training", "analytics"],```

  "data_types": ["chat_messages", "user_profile"],

  "retention_period": "2_years"**Response (201 Created):**

}

``````json

{

#### response (201 created)  "consent_id": "123e4567-e89b-12d3-a456-426614174000",

  "status": "pending_anchor",

```json  "created_at": "2023-10-15T14:30:00.000Z",

{  "proof_url": "https://verify.tracebase.app/proof/123e4567-e89b-12d3-a456-426614174000"

  "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",}

  "user_id": "user_12345",```

  "user_id_hash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",

  "company_id": "12345678-1234-1234-1234-123456789012",#### Get Consent

  "policy_id": "550e8400-e29b-41d4-a716-446655440000",

  "policy_version": "1.0",```http

  "purposes": ["ml_training", "analytics"],GET /consent/{consent_id}

  "data_types": ["chat_messages", "user_profile"],```

  "retention_period": "2_years",

  "status": "pending_anchor",Retrieves details for a specific consent record.

  "proof_hash": "0x1234...",

  "blockchain_tx_id": null,**Parameters:**

  "merkle_path": null,

  "created_at": "2025-11-06T10:30:00Z",- `consent_id`: The UUID of the consent record

  "anchored_at": null,

  "revoked": false**Response (200 OK):**

}

``````json

{

### get consent by id  "consent_id": "123e4567-e89b-12d3-a456-426614174000",

  "user_id": "user-123",

retrieve specific consent record.  "user_id_hash": "5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5",

  "policy_id": "550e8400-e29b-41d4-a716-446655440000",

**endpoint:** `GET /api/v1/consent/{consent_id}`    "policy_version": "v1.0",

**auth:** secret key required  "purposes": ["ml_training", "analytics", "product_improvement"],

  "data_types": ["chat_messages", "user_profile"],

#### response (200 ok)  "retention_period": "2_years",

  "status": "anchored",

```json  "proof_hash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",

{  "blockchain_tx_id": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",

  "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",  "merkle_path": ["0x1234...", "0x5678..."],

  "status": "anchored",  "created_at": "2023-10-15T14:30:00.000Z",

  "blockchain_tx_id": "midnight_tx_abc123",  "anchored_at": "2023-10-15T14:45:00.000Z",

  "proof_hash": "0x1234...",  "revoked": false,

  "merkle_path": ["0xabc123", "0xdef456"],  "revoked_at": null,

  "created_at": "2025-11-06T10:30:00Z",  "revocation_reason": null,

  "anchored_at": "2025-11-06T10:31:00Z"  "expires_at": "2025-10-15T14:30:00.000Z"

}}

``````



### list consents#### List Consents



get all consent records for company.```http

GET /consent

**endpoint:** `GET /api/v1/consent`  ```

**auth:** secret key required

Lists all consent records for the authenticated company with pagination.

#### query parameters

**Query Parameters:**

- `user_id` (optional): filter by user id

- `policy_id` (optional): filter by policy id- `limit`: Number of records per page (default: 50, max: 100)

- `status` (optional): filter by status (pending_anchor, anchored, revoked)- `cursor`: Pagination cursor from previous response

- `limit` (optional): max results (default: 100)- `status`: Filter by status ("pending_anchor", "anchored", "revoked")

- `offset` (optional): pagination offset (default: 0)- `user_id`: Filter by user ID

- `policy_id`: Filter by policy ID

#### response (200 ok)

**Response (200 OK):**

```json

[```json

  {{

    "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",  "data": [

    "user_id": "user_12345",    {

    "status": "anchored",      "consent_id": "123e4567-e89b-12d3-a456-426614174000",

    "created_at": "2025-11-06T10:30:00Z"      "user_id": "user-123",

  }      "policy_id": "550e8400-e29b-41d4-a716-446655440000",

]      "purposes": ["ml_training", "analytics"],

```      "status": "anchored",

      "created_at": "2023-10-15T14:30:00.000Z"

### batch revoke consents    }

    // More consent records...

revoke multiple consent records at once.  ],

  "cursor": "eyJpZCI6IjEyM2U0NTY3LWU4OWItMTJkMy1hNDU2LTQyNjYxNDE3NDAwMCJ9",

**endpoint:** `POST /api/v1/consent/batch-revoke`    "has_more": true

**auth:** secret key required}

```

#### request body

#### Revoke Consent

```json

{```http

  "consent_ids": [DELETE /consent/{consent_id}

    "40f45d1b-0d83-49b0-9d07-6f985965e378",```

    "7a8b9c0d-1e2f-3a4b-5c6d-7e8f9a0b1c2d"

  ],Revokes a specific consent record.

  "reason": "user_request"

}**Parameters:**

```

- `consent_id`: The UUID of the consent record

#### response (200 ok)

**Request Body:**

```json

{```json

  "revoked_count": 2,{

  "consents": [  "revocation_reason": "user_request"

    {}

      "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",```

      "revoked": true,

      "revoked_at": "2025-11-06T11:00:00Z"**Response (200 OK):**

    }

  ]```json

}{

```  "consent_id": "123e4567-e89b-12d3-a456-426614174000",

  "status": "revoked",

---  "revoked": true,

  "revoked_at": "2023-10-16T10:15:00.000Z",

## policy management  "revocation_reason": "user_request"

}

### create policy```



create new consent policy.### Policy Management



**endpoint:** `POST /api/v1/policies`  #### Create Policy

**auth:** secret key required

```http

#### request bodyPOST /policies

```

```json

{Creates a new consent policy.

  "name": "ai training consent policy",

  "description": "user consent for ai model training",**Request Body:**

  "version": "1.0",

  "available_purposes": ["ml_training", "product_improvement"],```json

  "available_data_types": ["chat_messages"],{

  "retention_periods": ["1_year", "2_years"],  "name": "Data Collection Policy",

  "regulation": "GDPR",  "description": "Policy for collecting user data for AI training",

  "legal_basis": "consent"  "available_purposes": ["ml_training", "analytics", "product_improvement"],

}  "available_data_types": ["chat_messages", "user_profile"],

```  "retention_periods": ["30_days", "90_days", "1_year", "2_years"]

}

#### response (201 created)```



```json**Response (201 Created):**

{

  "id": "550e8400-e29b-41d4-a716-446655440000",```json

  "company_id": "12345678-1234-1234-1234-123456789012",{

  "name": "ai training consent policy",  "policy_id": "550e8400-e29b-41d4-a716-446655440000",

  "version": "1.0",  "name": "Data Collection Policy",

  "is_active": true,  "description": "Policy for collecting user data for AI training",

  "created_at": "2025-11-06T10:00:00Z"  "version": "v1.0",

}  "available_purposes": ["ml_training", "analytics", "product_improvement"],

```  "available_data_types": ["chat_messages", "user_profile"],

  "retention_periods": ["30_days", "90_days", "1_year", "2_years"],

### list policies  "created_at": "2023-10-15T13:00:00.000Z",

  "updated_at": "2023-10-15T13:00:00.000Z",

get all policies for company.  "is_active": true

}

**endpoint:** `GET /api/v1/policies`  ```

**auth:** secret key required

#### Get Policy

#### query parameters

```http

- `active_only` (optional): filter active policies only (default: false)GET /policies/{policy_id}

- `regulation` (optional): filter by regulation (GDPR, CCPA, LGPD, PIPEDA)```



#### response (200 ok)Retrieves details for a specific policy.



```json**Parameters:**

{

  "policies": [- `policy_id`: The UUID of the policy

    {

      "id": "550e8400-e29b-41d4-a716-446655440000",**Response (200 OK):**

      "name": "ai training consent policy",

      "version": "1.0",```json

      "is_active": true,{

      "regulation": "GDPR"  "policy_id": "550e8400-e29b-41d4-a716-446655440000",

    }  "name": "Data Collection Policy",

  ]  "description": "Policy for collecting user data for AI training",

}  "version": "v1.0",

```  "available_purposes": ["ml_training", "analytics", "product_improvement"],

  "available_data_types": ["chat_messages", "user_profile"],

---  "retention_periods": ["30_days", "90_days", "1_year", "2_years"],

  "created_at": "2023-10-15T13:00:00.000Z",

## verification  "updated_at": "2023-10-15T13:00:00.000Z",

  "is_active": true

### verify consent}

```

publicly verify consent record (no auth required).

### Verification API

**endpoint:** `GET /api/v1/verify/{consent_id}`  

**auth:** none#### Verify Consent



#### response (200 ok)```http

GET /verify/{consent_id}

```json```

{

  "valid": true,Verifies a specific consent record. This endpoint is public and does not require authentication.

  "status": "anchored",

  "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",**Parameters:**

  "created_at": "2025-11-06T10:30:00Z",

  "anchored_at": "2025-11-06T10:31:00Z",- `consent_id`: The UUID of the consent record

  "blockchain_tx_id": "midnight_tx_abc123",

  "proof_hash": "0x1234...",**Response (200 OK):**

  "merkle_path": ["0xabc123", "0xdef456"],

  "revoked": false,```json

  "simulated": false{

}  "verification_result": {

```    "valid": true,

    "consent_id": "123e4567-e89b-12d3-a456-426614174000",

---    "user_id_hash": "5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5",

    "purposes": ["ml_training", "analytics"],

## analytics    "data_types": ["chat_messages"],

    "created_at": "2023-10-15T14:30:00.000Z",

### get analytics dashboard    "status": "anchored",

    "blockchain_proof": {

retrieve analytics summary.      "tx_id": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",

      "block_number": 12345678,

**endpoint:** `GET /api/v1/analytics/dashboard`        "anchored_at": "2023-10-15T14:45:00.000Z",

**auth:** secret key required      "explorer_url": "https://explorer.midnight.network/tx/0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"

    }

#### response (200 ok)  }

}

```json```

{

  "total_consents": 1523,#### Verify Dataset

  "active_consents": 1498,

  "revoked_consents": 25,```http

  "consent_rate": 0.92,POST /verify/dataset

  "regulation_breakdown": {```

    "GDPR": 800,

    "CCPA": 500Verifies consent coverage for a dataset of user IDs. Requires a secret API key.

  }

}**Request Body:**

```

```json

---{

  "user_ids": ["user-123", "user-456", "user-789"],

## error codes  "required_purposes": ["ml_training"],

  "required_data_types": ["chat_messages"]

### http status codes}

```

- `200` - success

- `201` - created**Response (200 OK):**

- `400` - bad request (validation error)

- `401` - unauthorized (missing or invalid api key)```json

- `404` - not found{

- `500` - internal server error  "verification_result": {

    "coverage_percentage": 66.7,

### error response format    "valid_users": ["user-123", "user-456"],

    "invalid_users": ["user-789"],

```json    "revoked_users": [],

{    "compliance_score": "B",

  "error": {    "verification_time": "2023-10-15T15:30:00.000Z"

    "code": "VALIDATION_ERROR",  }

    "message": "user_id is required",}

    "details": {```

      "field": "user_id"

    }### CCPA Compliance

  }

}#### Delete User Data Request

```

```http

---POST /ccpa/delete-request

```

## sdk integration

Initiates a CCPA data deletion request, revoking all consents for a user.

### typescript/javascript sdk

**Request Body:**

```bash

npm install @tracebase/sdk```json

```{

  "user_id": "user-123",

```typescript  "request_reason": "ccpa_request"

import { Tracebase } from '@tracebase/sdk';}

```

const tracebase = new Tracebase({

  apiKey: 'tb_test_sk_12345',**Response (200 OK):**

  environment: 'test'

});```json

{

// record consent  "success": true,

const consent = await tracebase.recordConsent({  "revoked_consents_count": 5,

  userId: 'user_12345',  "message": "All consents for user-123 have been revoked"

  policyId: '550e8400-e29b-41d4-a716-446655440000',}

  purposes: ['ml_training', 'analytics'],```

  dataTypes: ['chat_messages']

});#### Get User Data



// batch revoke consents```http

const revoked = await tracebase.batchRevokeConsent(GET /ccpa/user-data/{user_id}

  ['consent-1', 'consent-2'],```

  'user_request'

);Retrieves all data associated with a user ID for CCPA compliance.



// verify consent**Parameters:**

const verification = await tracebase.verifyConsent(consent.consent_id);

```- `user_id`: The ID of the user



---**Response (200 OK):**



## support```json

{

- **documentation**: https://docs.tracebase.io  "user_id": "user-123",

- **sdk examples**: https://github.com/jasonyi33/tracebase/tree/main/sdk/examples  "user_id_hash": "5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5",

- **issues**: https://github.com/jasonyi33/tracebase/issues  "consents": [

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
