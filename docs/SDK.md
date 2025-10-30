# Tracebase JavaScript SDK Documentation

## Installation

### NPM/Yarn

```bash
# Using npm
npm install @tracebase/sdk

# Using yarn
yarn add @tracebase/sdk
```

### CDN

```html
<script src="https://cdn.tracebase.io/v1/tracebase.min.js"></script>
```

## Quick Start

### Initialize SDK

```javascript
// Initialize with your publishable API key
Tracebase.init({
  apiKey: "tb_live_pk_12345abcdef", // or use tb_test_pk_* for testing
  environment: "live", // or 'test'
});
```

### Record Consent

```javascript
// Basic usage
const consentResult = await Tracebase.recordConsent({
  userId: "user-123",
  policyId: "550e8400-e29b-41d4-a716-446655440000",
  purposes: ["ml_training", "analytics"],
  dataTypes: ["chat_messages", "user_profile"],
  retentionPeriod: "2_years",
});

console.log("Consent recorded:", consentResult.consentId);
console.log("Proof URL:", consentResult.proofUrl);
```

### Show Consent Modal

```javascript
// Show pre-built consent modal UI
const consentResult = await Tracebase.showConsentModal({
  policyId: "550e8400-e29b-41d4-a716-446655440000",
  userId: "user-123",
  companyName: "AI Assistant Inc.",
  companyLogo: "https://your-company.com/logo.png",
  theme: "light", // or 'dark'
  primaryColor: "#4F46E5", // custom brand color
});

// User accepted consent
if (consentResult) {
  console.log("Consent recorded:", consentResult.consentId);
  console.log("Selected purposes:", consentResult.purposes);
}
// User declined consent
else {
  console.log("User declined consent");
}
```

### Revoke Consent

```javascript
await Tracebase.revokeConsent("123e4567-e89b-12d3-a456-426614174000");
console.log("Consent revoked successfully");
```

## API Reference

### `Tracebase.init(config)`

Initializes the SDK with your configuration.

**Parameters:**

- `config` (Object):
  - `apiKey` (string, required): Your Tracebase publishable API key
  - `environment` (string, optional): `'live'` or `'test'` (defaults to `'live'`)
  - `apiUrl` (string, optional): Custom API URL for self-hosted deployments

**Returns:** void

**Example:**

```javascript
Tracebase.init({
  apiKey: "tb_live_pk_12345abcdef",
  environment: "live",
});
```

### `Tracebase.recordConsent(data)`

Records a user consent event.

**Parameters:**

- `data` (Object):
  - `userId` (string, required): Unique identifier for the user
  - `policyId` (string, required): UUID of the consent policy
  - `purposes` (array, required): Array of consent purposes (e.g., `['ml_training', 'analytics']`)
  - `dataTypes` (array, required): Array of data types (e.g., `['chat_messages', 'user_profile']`)
  - `retentionPeriod` (string, optional): How long data will be stored (e.g., `'2_years'`)
  - `metadata` (object, optional): Additional metadata about the consent

**Returns:** Promise<Object>

- `consentId` (string): UUID of the recorded consent
- `status` (string): `'pending_anchor'` or `'anchored'`
- `proofUrl` (string): URL to verify the consent
- `createdAt` (string): ISO timestamp of when the consent was created

**Example:**

```javascript
const result = await Tracebase.recordConsent({
  userId: "user-123",
  policyId: "550e8400-e29b-41d4-a716-446655440000",
  purposes: ["ml_training", "analytics"],
  dataTypes: ["chat_messages"],
  retentionPeriod: "2_years",
  metadata: {
    platform: "web",
    appVersion: "1.2.3",
  },
});
```

### `Tracebase.revokeConsent(consentId, reason)`

Revokes a previously recorded consent.

**Parameters:**

- `consentId` (string, required): UUID of the consent to revoke
- `reason` (string, optional): Reason for revocation (e.g., `'user_request'`, `'ccpa_request'`)

**Returns:** Promise<Object>

- `success` (boolean): Whether revocation was successful
- `revokedAt` (string): ISO timestamp of when the consent was revoked

**Example:**

```javascript
const result = await Tracebase.revokeConsent(
  "123e4567-e89b-12d3-a456-426614174000",
  "user_request"
);
```

### `Tracebase.showConsentModal(options)`

Shows a pre-built consent modal UI to collect user consent.

**Parameters:**

- `options` (Object):
  - `policyId` (string, required): UUID of the consent policy
  - `userId` (string, required): Unique identifier for the user
  - `companyName` (string, required): Your company name to display
  - `companyLogo` (string, optional): URL to your company logo
  - `theme` (string, optional): `'light'` or `'dark'` (defaults to `'light'`)
  - `primaryColor` (string, optional): Custom brand color (CSS color string)
  - `privacyPolicyUrl` (string, optional): Link to your privacy policy
  - `onBeforeShow` (function, optional): Callback before modal is shown
  - `onClose` (function, optional): Callback when modal is closed

**Returns:** Promise<Object | null>

- Returns consent object if user accepts, `null` if user declines

**Example:**

```javascript
const result = await Tracebase.showConsentModal({
  policyId: "550e8400-e29b-41d4-a716-446655440000",
  userId: "user-123",
  companyName: "AI Assistant Inc.",
  companyLogo: "https://your-company.com/logo.png",
  theme: "dark",
  primaryColor: "#4F46E5",
  privacyPolicyUrl: "https://your-company.com/privacy",
});

if (result) {
  // User accepted consent
  console.log("Consent ID:", result.consentId);
} else {
  // User declined consent
}
```

### `Tracebase.getConsentProof(consentId)`

Retrieves blockchain verification proof for a consent.

**Parameters:**

- `consentId` (string, required): UUID of the consent

**Returns:** Promise<Object>

- `valid` (boolean): Whether the consent is valid
- `status` (string): `'pending_anchor'`, `'anchored'`, or `'revoked'`
- `blockchainProof` (object): Blockchain verification details

**Example:**

```javascript
const proof = await Tracebase.getConsentProof(
  "123e4567-e89b-12d3-a456-426614174000"
);
console.log("Valid:", proof.valid);
console.log("Blockchain TX:", proof.blockchainProof.txId);
```

## Advanced Usage

### Offline Support

The SDK automatically queues consent operations when offline:

```javascript
// This works even when offline
try {
  await Tracebase.recordConsent({
    userId: "user-123",
    policyId: "550e8400-e29b-41d4-a716-446655440000",
    purposes: ["ml_training"],
    dataTypes: ["chat_messages"],
  });

  console.log("Consent recorded or queued for later");
} catch (error) {
  console.error("Failed to record consent:", error);
}
```

Queued operations are automatically retried when connectivity is restored.

### Custom Modal Styling

```javascript
// Set custom styling for consent modal
Tracebase.setModalStyles({
  fontFamily: "Inter, sans-serif",
  borderRadius: "8px",
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  buttonStyle: {
    borderRadius: "4px",
    fontWeight: "600",
  },
});
```

### Customizing Consent Storage

```javascript
// Configure custom storage options
Tracebase.configure({
  storage: {
    maxQueueSize: 50, // Maximum offline queue size
    persistenceStrategy: "indexedDB", // 'localStorage' or 'indexedDB'
    encryptionKey: "custom-encryption-key", // Optional encryption key
  },
});
```

### Handling CCPA "Do Not Sell" Requests

```javascript
// Record consent with CCPA "Do Not Sell" flag
const consentResult = await Tracebase.recordConsent({
  userId: "user-123",
  policyId: "550e8400-e29b-41d4-a716-446655440000",
  purposes: ["ml_training"],
  dataTypes: ["chat_messages"],
  metadata: {
    do_not_sell: true, // CCPA "Do Not Sell My Personal Information"
  },
});
```

## Error Handling

The SDK throws standardized error objects:

```javascript
try {
  await Tracebase.recordConsent({
    userId: "user-123",
    policyId: "invalid-policy-id",
    purposes: ["ml_training"],
    dataTypes: ["chat_messages"],
  });
} catch (error) {
  if (error.code === "validation_error") {
    console.error("Validation error:", error.message);
  } else if (error.code === "network_error") {
    console.error("Network error:", error.message);
  } else if (error.code === "auth_error") {
    console.error("Authentication error:", error.message);
  } else {
    console.error("Unknown error:", error);
  }
}
```

## Browser Compatibility

The SDK supports all modern browsers:

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+
- Opera 47+
- iOS Safari 11+
- Android Browser 76+

Internet Explorer is not supported.

## TypeScript Support

The SDK includes TypeScript definitions:

```typescript
import { Tracebase, ConsentData, ConsentResponse } from "@tracebase/sdk";

Tracebase.init({
  apiKey: "tb_live_pk_12345abcdef",
  environment: "live",
});

const consentData: ConsentData = {
  userId: "user-123",
  policyId: "550e8400-e29b-41d4-a716-446655440000",
  purposes: ["ml_training"],
  dataTypes: ["chat_messages"],
};

async function recordUserConsent(): Promise<ConsentResponse> {
  return await Tracebase.recordConsent(consentData);
}
```

## Security Considerations

- The SDK only works with publishable API keys (`pk_*`)
- User IDs are hashed before transmission to protect privacy
- All API requests use HTTPS
- The SDK does not store consent data locally (except for offline queue)

## Troubleshooting

### Common Issues

1. **API Key Invalid**

   - Ensure you're using a publishable API key (starts with `tb_live_pk_` or `tb_test_pk_`)
   - Verify the key is active in your dashboard

2. **Offline Queue Full**

   - The default queue size is 100 items
   - Configure a larger queue with `Tracebase.configure({ storage: { maxQueueSize: 500 } })`

3. **Modal Not Showing**
   - Ensure you're not calling `showConsentModal()` in a non-user-initiated context
   - Check browser console for error messages

### Debugging

Enable debug mode for verbose logging:

```javascript
Tracebase.debug(true);
```

## Best Practices

1. **User ID Management**

   - Use consistent user IDs across systems
   - Consider using anonymized IDs if possible

2. **Purpose Specificity**

   - Be specific about purposes to ensure compliance
   - Only request necessary purposes for each use case

3. **Testing**

   - Use test environment (`tb_test_pk_*`) for development
   - Verify consent records in dashboard before going live

4. **CCPA Compliance**
   - Always include a "Do Not Sell" option in modals
   - Honor revocation requests promptly

## SDK Size

- Minified: ~25KB
- Gzipped: ~8KB

## Further Resources

- [API Documentation](/docs/API.md)
- [GitHub Repository](https://github.com/tracebase/sdk)
- [Integration Examples](https://github.com/tracebase/examples)
- [Live Demo](https://demo.tracebase.io)
