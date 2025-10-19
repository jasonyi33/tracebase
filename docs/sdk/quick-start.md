# SDK Quick Start Guide

This guide will help you get started with the Tracebase SDK quickly.

## Installation

```bash
# Using npm
npm install @tracebase/sdk

# Using yarn
yarn add @tracebase/sdk

# Using pnpm
pnpm add @tracebase/sdk
```

## Basic Setup

Import and initialize the SDK:

```javascript
import { TracebaseClient } from '@tracebase/sdk';

// Initialize with your API key
const tracebase = new TracebaseClient({
  apiKey: 'tb_live_pk_YOUR_PUBLISHABLE_KEY',
  // Optional configuration
  domain: 'https://api.tracebase.ai',  // Default API endpoint
  offlineQueue: true,                  // Enable offline queue (default: true)
});
```

## Recording Consent

Record a user's consent:

```javascript
// Define consent parameters
const userId = 'user-123';                           // Your internal user ID
const policyId = '550e8400-e29b-41d4-a716-446655440000'; // Tracebase policy ID
const purposes = ['ml_training', 'analytics'];       // What the data will be used for
const dataTypes = ['chat_messages', 'user_profile']; // Types of data collected
const retentionPeriod = '2_years';                   // How long the data will be stored

try {
  // Record the consent
  const consent = await tracebase.recordConsent({
    userId,
    policyId,
    purposes,
    dataTypes,
    retentionPeriod,
  });
  
  console.log('Consent recorded:', consent.consentId);
  
  // Store the consent ID in your database
  // This ID will be needed for verification
  
} catch (error) {
  console.error('Failed to record consent:', error);
}
```

## Using the Consent Modal

Show the built-in consent modal:

```javascript
// Define modal options
const modalOptions = {
  policyId: '550e8400-e29b-41d4-a716-446655440000',
  userId: 'user-123',
  theme: 'light', // or 'dark', 'system'
  position: 'center', // or 'bottom-right', 'bottom-left'
  logo: 'https://your-company.com/logo.png', // Optional
  companyName: 'YourCompany',
  onConsent: (consent) => {
    console.log('User consented:', consent);
    // Do something with the consent record
  },
  onDismiss: () => {
    console.log('User dismissed the modal');
    // Handle dismissal
  },
};

// Show the modal
tracebase.showConsentModal(modalOptions);
```

## Verifying Consent

Verify if a user has provided consent:

```javascript
try {
  // Verify consent for a user
  const verification = await tracebase.verifyConsent({
    userId: 'user-123',
    consentId: '123e4567-e89b-12d3-a456-426614174000',
    requiredPurposes: ['ml_training'],
    requiredDataTypes: ['chat_messages'],
  });
  
  if (verification.verified) {
    console.log('Consent verified successfully!');
    // Proceed with data collection or processing
  } else {
    console.log('Consent verification failed');
    // Ask for consent again
  }
} catch (error) {
  console.error('Error verifying consent:', error);
}
```

## Error Handling

Handle different types of errors:

```javascript
try {
  // Attempt to record consent
  const consent = await tracebase.recordConsent({
    /* consent parameters */
  });
} catch (error) {
  if (error.code === 'VALIDATION_ERROR') {
    console.error('Invalid consent parameters:', error.message);
  } else if (error.code === 'NETWORK_ERROR') {
    console.error('Network error - consent will be queued for later:', error.message);
    // The SDK will automatically queue the request if offline queue is enabled
  } else if (error.code === 'AUTH_ERROR') {
    console.error('Authentication error - check your API key:', error.message);
  } else {
    console.error('Unknown error:', error);
  }
}
```

## Next Steps

For more advanced usage, check out:
- [Consent Collection](./consent-collection.md) for detailed consent options
- [Offline Support](./offline-support.md) for working with offline users
- [Custom UI Integration](./custom-ui.md) for integrating with your own UI