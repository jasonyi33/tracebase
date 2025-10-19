# Tracebase SDK Integration Guide

This guide provides instructions for integrating the Tracebase SDK into your web application to manage user consent for data usage.

## Table of Contents

1. [Installation](#installation)
   - [Using NPM/Yarn](#using-npmyarn)
   - [Using CDN](#using-cdn)
   - [Self-hosted](#self-hosted)
2. [Basic Usage](#basic-usage)
   - [Initialization](#initialization)
   - [Recording Consent](#recording-consent)
   - [Retrieving Consent Records](#retrieving-consent-records)
   - [Verifying Consent](#verifying-consent)
3. [Using the Consent Modal](#using-the-consent-modal)
   - [Simple Modal](#simple-modal)
   - [Advanced Customization](#advanced-customization)
4. [Offline Support](#offline-support)
5. [Error Handling](#error-handling)
6. [Examples](#examples)

## Installation

### Using NPM/Yarn

```bash
# Using npm
npm install @tracebase/sdk

# Using yarn
yarn add @tracebase/sdk
```

Then import in your JavaScript or TypeScript file:

```javascript
import { TracebaseClient, ConsentModal } from "@tracebase/sdk";
```

### Using CDN

Add the following script tag to your HTML:

```html
<!-- For production (minified) -->
<script type="module">
  import {
    TracebaseClient,
    ConsentModal,
  } from "https://cdn.tracebase.io/sdk@0.1.0/index.min.mjs";
</script>

<!-- For development (with source maps) -->
<script type="module">
  import {
    TracebaseClient,
    ConsentModal,
  } from "https://cdn.tracebase.io/sdk@0.1.0/index.mjs";
</script>
```

### Self-hosted

Download the latest release from [GitHub Releases](https://github.com/tracebase/sdk/releases) and serve it from your own infrastructure.

```html
<script type="module">
  import {
    TracebaseClient,
    ConsentModal,
  } from "/path/to/tracebase-sdk/index.mjs";
</script>
```

## Basic Usage

### Initialization

Initialize the SDK with your API key:

```javascript
const client = new TracebaseClient({
  apiKey: "your_api_key", // Required
  baseUrl: "https://api.tracebase.io/v1", // Optional, defaults to this value
  offlineQueue: true, // Optional, enables offline queue (default: true)
  retries: 3, // Optional, number of retries for failed requests
});
```

### Recording Consent

Record user consent with the following data:

```javascript
try {
  const consentRecord = await client.recordConsent({
    user_id: "user-123", // Your internal user ID
    policy_id: "policy-456", // Policy ID from Tracebase dashboard
    purposes: ["ml_training", "analytics"], // Array of purpose IDs
    data_types: ["chat_messages", "user_profile"], // Array of data type IDs
    retention_period: "1_year", // Optional retention period
  });

  console.log("Consent recorded with ID:", consentRecord.consent_id);
} catch (error) {
  console.error("Failed to record consent:", error);
}
```

### Retrieving Consent Records

Get all consent records for a user:

```javascript
const consents = await client.getUserConsents("user-123");
```

Get a specific consent record:

```javascript
const consent = await client.getConsent("consent-789");
```

### Verifying Consent

Verify a consent record (useful for proving consent to third parties):

```javascript
const verification = await client.verifyConsent({
  consent_id: "consent-789",
  verification_method: "merkle_proof", // Optional, defaults to 'merkle_proof'
});

if (verification.verification_result) {
  console.log("Consent verified on blockchain!");
}
```

## Using the Consent Modal

### Simple Modal

The SDK provides a pre-built modal for collecting user consent:

```javascript
const modal = new ConsentModal();
const consentSelection = await modal.show();

if (consentSelection) {
  // User submitted consent choices
  const consentRecord = await client.recordConsent({
    user_id: "user-123",
    policy_id: "policy-456",
    purposes: consentSelection.purposes,
    data_types: consentSelection.dataTypes,
    retention_period: consentSelection.retentionPeriod,
  });
} else {
  // User canceled/closed the modal
}
```

### Advanced Customization

Customize the modal with your own content and styling:

```javascript
const modal = new ConsentModal({
  title: "Data Usage Consent",
  description: "Please indicate how we may use your data.",
  theme: "dark", // 'light' or 'dark'
  position: "center", // 'center' or 'top'
  showCloseButton: true,
  animation: true,
  containerSelector: "#modal-container", // CSS selector for modal container
  customClass: "my-custom-modal", // Additional CSS class

  // Define the consent options
  purposes: [
    {
      id: "ml_training",
      label: "Machine Learning Training",
      description: "Allow us to use your data to train our AI models",
      required: false,
    },
    // More purposes...
  ],
  dataTypes: [
    {
      id: "chat_messages",
      label: "Chat Messages",
      description: "Your conversation history with our AI",
    },
    // More data types...
  ],
  retentionPeriods: [
    {
      id: "30_days",
      label: "30 Days",
      description: "Data will be deleted after 30 days",
    },
    // More retention periods...
  ],
});

const consentSelection = await modal.show();
```

## Offline Support

The SDK includes an offline queue that automatically stores consent records when the user is offline and syncs them when the connection is restored:

```javascript
// Check queue status
const queueLength = await client.getQueueLength();
console.log(`${queueLength} consent records waiting to be synced`);

// Clear the queue (if needed)
await client.clearQueue();
```

## Error Handling

All methods return promises that may reject with errors:

```javascript
try {
  const consentRecord = await client.recordConsent({
    // consent details...
  });
} catch (error) {
  console.error(`Error code: ${error.code}`);
  console.error(`Error message: ${error.message}`);

  // Handle specific error codes
  switch (error.code) {
    case "NETWORK_ERROR":
      // Handle network issues
      break;
    case "401":
      // Handle authentication issues
      break;
    case "404":
      // Handle not found issues
      break;
    default:
      // Handle other errors
      break;
  }
}
```

## Examples

See the `/examples` directory for complete integration examples:

- [Basic Example](./basic-example.html) - Simple integration
- [Advanced Example](./advanced-example.html) - Advanced customization
- [React Example](./react-example.jsx) - React integration

## Need Help?

If you need assistance, please contact us at support@tracebase.io or visit our [documentation](https://docs.tracebase.io).
