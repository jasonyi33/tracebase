# Tracebase SDK API Reference

This document provides detailed API reference for the Tracebase SDK.

## TracebaseClient

The main client class for interacting with the Tracebase API.

### Constructor

```typescript
constructor(config: ApiConfig)
```

Creates a new TracebaseClient instance.

#### Parameters

- **config**: `ApiConfig` - Configuration object with the following properties:
  - **apiKey**: `string` (required) - Your Tracebase API key
  - **baseUrl**: `string` (optional) - API base URL (default: `"https://api.tracebase.io/v1"`)
  - **offlineQueue**: `boolean` (optional) - Enable offline queue (default: `true`)
  - **retries**: `number` (optional) - Number of retry attempts for failed requests (default: `3`)

#### Example

```typescript
const client = new TracebaseClient({
  apiKey: "your_publishable_api_key",
  baseUrl: "https://api.tracebase.io/v1",
  offlineQueue: true,
  retries: 3,
});
```

### Methods

#### recordConsent

```typescript
recordConsent(request: ConsentRequest): Promise<ConsentRecord>
```

Records a new consent record for a user.

##### Parameters

- **request**: `ConsentRequest` - The consent details with the following properties:
  - **user_id**: `string` (required) - Unique identifier for the user (will be hashed)
  - **policy_id**: `string` (required) - UUID of the consent policy
  - **purposes**: `string[]` (required) - Array of purpose identifiers
  - **data_types**: `string[]` (required) - Array of data type identifiers
  - **retention_period**: `string` (optional) - Retention period identifier

##### Returns

- `Promise<ConsentRecord>` - A promise that resolves to the created consent record

##### Example

```typescript
const consentRecord = await client.recordConsent({
  user_id: "user_123",
  policy_id: "550e8400-e29b-41d4-a716-446655440000",
  purposes: ["ml_training", "analytics"],
  data_types: ["chat_messages", "user_profile"],
  retention_period: "1_year",
});
```

#### getConsent

```typescript
getConsent(consentId: string): Promise<ConsentRecord>
```

Retrieves a specific consent record by ID.

##### Parameters

- **consentId**: `string` (required) - UUID of the consent record to retrieve

##### Returns

- `Promise<ConsentRecord>` - A promise that resolves to the retrieved consent record

##### Example

```typescript
const consent = await client.getConsent("550e8400-e29b-41d4-a716-446655440000");
```

#### getUserConsents

```typescript
getUserConsents(userId: string): Promise<ConsentRecord[]>
```

Retrieves all consent records for a specific user.

##### Parameters

- **userId**: `string` (required) - The user identifier

##### Returns

- `Promise<ConsentRecord[]>` - A promise that resolves to an array of consent records

##### Example

```typescript
const consents = await client.getUserConsents("user_123");
```

#### revokeConsent

```typescript
revokeConsent(consentId: string, reason: string): Promise<ConsentRecord>
```

Revokes a previously granted consent.

##### Parameters

- **consentId**: `string` (required) - UUID of the consent record to revoke
- **reason**: `string` (required) - Reason for revoking the consent (e.g., "user_request")

##### Returns

- `Promise<ConsentRecord>` - A promise that resolves to the updated consent record with revoked status

##### Example

```typescript
const revokedConsent = await client.revokeConsent(
  "550e8400-e29b-41d4-a716-446655440000",
  "user_request"
);
```

#### getPolicy

```typescript
getPolicy(policyId: string): Promise<ConsentPolicy>
```

Retrieves a consent policy by ID.

##### Parameters

- **policyId**: `string` (required) - UUID of the policy to retrieve

##### Returns

- `Promise<ConsentPolicy>` - A promise that resolves to the consent policy

##### Example

```typescript
const policy = await client.getPolicy("550e8400-e29b-41d4-a716-446655440000");
```

#### listPolicies

```typescript
listPolicies(): Promise<ConsentPolicy[]>
```

Lists all active consent policies.

##### Returns

- `Promise<ConsentPolicy[]>` - A promise that resolves to an array of consent policies

##### Example

```typescript
const policies = await client.listPolicies();
```

#### verifyConsent

```typescript
verifyConsent(request: VerificationRequest): Promise<VerificationResponse>
```

Verifies a consent record on the blockchain.

##### Parameters

- **request**: `VerificationRequest` - The verification request with the following properties:
  - **consent_id**: `string` (required) - UUID of the consent record to verify
  - **verification_method**: `string` (optional) - Verification method (default: "merkle_proof")

##### Returns

- `Promise<VerificationResponse>` - A promise that resolves to the verification response

##### Example

```typescript
const verification = await client.verifyConsent({
  consent_id: "550e8400-e29b-41d4-a716-446655440000",
  verification_method: "merkle_proof",
});
```

#### getQueueLength

```typescript
getQueueLength(): Promise<number>
```

Returns the number of consent records in the offline queue.

##### Returns

- `Promise<number>` - A promise that resolves to the queue length

##### Example

```typescript
const queueLength = await client.getQueueLength();
console.log(`${queueLength} records waiting to be synced`);
```

#### clearQueue

```typescript
clearQueue(): Promise<void>
```

Clears all records in the offline queue.

##### Returns

- `Promise<void>` - A promise that resolves when the queue is cleared

##### Example

```typescript
await client.clearQueue();
```

## ConsentModal

A customizable modal UI component for collecting consent preferences from users.

### Constructor

```typescript
constructor(options?: ConsentModalOptions)
```

Creates a new ConsentModal instance.

#### Parameters

- **options**: `ConsentModalOptions` (optional) - Configuration for the modal with the following properties:
  - **title**: `string` (optional) - Modal title (default: "Data Usage Preferences")
  - **description**: `string` (optional) - Description text (default: "Please select how we can use your data.")
  - **theme**: `'light' | 'dark'` (optional) - Color theme (default: "light")
  - **position**: `'center' | 'top'` (optional) - Modal position (default: "center")
  - **showCloseButton**: `boolean` (optional) - Show close button in header (default: `true`)
  - **animation**: `boolean` (optional) - Enable animations (default: `true`)
  - **containerSelector**: `string` (optional) - DOM selector for modal container (default: "body")
  - **customClass**: `string` (optional) - Custom CSS class
  - **purposes**: `ConsentOption[]` (optional) - Available purposes
  - **dataTypes**: `ConsentOption[]` (optional) - Available data types
  - **retentionPeriods**: `ConsentOption[]` (optional) - Retention period options

#### Example

```typescript
const modal = new ConsentModal({
  title: "AI Training Consent",
  description: "Select how we can use your data to improve our AI.",
  theme: "dark",
  position: "center",
  purposes: [
    {
      id: "ml_training",
      label: "Machine Learning Training",
      description: "Allow us to use your data to train our AI models",
    },
  ],
  dataTypes: [
    {
      id: "chat_messages",
      label: "Chat Messages",
      description: "Your conversation history with our AI",
    },
  ],
  retentionPeriods: [
    {
      id: "1_year",
      label: "1 Year",
      description: "Data will be kept for 1 year",
    },
  ],
});
```

### Methods

#### show

```typescript
show(): Promise<ConsentSelection | null>
```

Shows the consent modal and returns a promise that resolves with the user's selections or null if cancelled.

##### Returns

- `Promise<ConsentSelection | null>` - A promise that resolves to the user's selections or null

##### Example

```typescript
const selection = await modal.show();

if (selection) {
  console.log("Selected purposes:", selection.purposes);
  console.log("Selected data types:", selection.dataTypes);
  console.log("Selected retention period:", selection.retentionPeriod);
} else {
  console.log("User cancelled");
}
```

#### hide

```typescript
hide(): void
```

Hides the modal.

##### Example

```typescript
modal.hide();
```

## Type Definitions

### ApiConfig

```typescript
interface ApiConfig {
  apiKey: string;
  baseUrl?: string;
  offlineQueue?: boolean;
  retries?: number;
}
```

### ConsentRequest

```typescript
interface ConsentRequest {
  user_id: string;
  policy_id: string;
  purposes: string[];
  data_types: string[];
  retention_period?: string;
}
```

### ConsentRecord

```typescript
interface ConsentRecord {
  consent_id: string;
  user_id: string;
  policy_id: string;
  policy_version: string;
  purposes: string[];
  data_types: string[];
  retention_period: string;
  status: "pending_anchor" | "anchored" | "revoked" | "expired";
  proof_hash: string;
  blockchain_tx_id: string | null;
  merkle_path: string[] | null;
  created_at: string;
  anchored_at: string | null;
  revoked: boolean;
  revoked_at: string | null;
  revocation_reason: string | null;
  expires_at: string | null;
}
```

### ConsentPolicy

```typescript
interface ConsentPolicy {
  id: string;
  company_id: string;
  name: string;
  description: string;
  version: string;
  available_purposes: string[];
  available_data_types: string[];
  retention_periods: string[];
  created_at: string;
  updated_at: string;
  is_active: boolean;
}
```

### ConsentOption

```typescript
interface ConsentOption {
  id: string;
  label?: string;
  description?: string;
  required?: boolean;
}
```

### ConsentModalOptions

```typescript
interface ConsentModalOptions {
  title?: string;
  description?: string;
  theme?: "light" | "dark";
  position?: "center" | "top";
  showCloseButton?: boolean;
  animation?: boolean;
  containerSelector?: string;
  customClass?: string;
  purposes?: ConsentOption[];
  dataTypes?: ConsentOption[];
  retentionPeriods?: ConsentOption[];
}
```

### ConsentSelection

```typescript
interface ConsentSelection {
  purposes: string[];
  dataTypes: string[];
  retentionPeriod: string;
}
```

### VerificationRequest

```typescript
interface VerificationRequest {
  consent_id: string;
  verification_method?: string;
}
```

### VerificationResponse

```typescript
interface VerificationResponse {
  consent_id: string;
  verification_result: boolean;
  blockchain_tx_id: string | null;
  verified_at: string;
  verification_method: string;
}
```
