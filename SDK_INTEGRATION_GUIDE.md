# Tracebase SDK Integration Guide 🚀

## 5-Minute Quick Start

### 1. Installation (30 seconds)

```bash
# NPM
npm install @tracebase/sdk

# Yarn
yarn add @tracebase/sdk

# CDN (for quick prototypes)
<script src="https://cdn.tracebase.ai/sdk/v1/tracebase.min.js"></script>
```

### 2. Basic Integration (2 minutes)

```javascript
// Import the SDK
import Tracebase from '@tracebase/sdk';

// Initialize with your API key
Tracebase.init({
  apiKey: 'tb_test_pk_your_api_key_here',  // Get from dashboard.tracebase.ai
  environment: 'test'  // Use 'production' when ready
});

// Show consent modal when needed
async function requestUserConsent() {
  try {
    const consent = await Tracebase.showModal({
      purposes: ['ml_training', 'product_improvement'],
      dataTypes: ['chat_messages', 'usage_data']
    });

    console.log('User consented!', consent);
    // Continue with your AI features

  } catch (error) {
    if (error.code === 'USER_DECLINED') {
      console.log('User declined consent');
      // Handle declined consent
    }
  }
}
```

### 3. React Integration (2 minutes)

```jsx
import React, { useEffect, useState } from 'react';
import Tracebase from '@tracebase/sdk';

function App() {
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    // Initialize SDK once
    Tracebase.init({
      apiKey: process.env.REACT_APP_TRACEBASE_KEY,
      theme: {
        primaryColor: '#6B46C1'
      }
    });

    // Check existing consent
    checkUserConsent();
  }, []);

  async function checkUserConsent() {
    const consent = await Tracebase.getActiveConsent();
    setHasConsent(!!consent);
  }

  async function handleConsentClick() {
    const consent = await Tracebase.showModal({
      purposes: ['ml_training', 'analytics']
    });

    if (consent) {
      setHasConsent(true);
    }
  }

  return (
    <div>
      {!hasConsent && (
        <button onClick={handleConsentClick}>
          Manage Privacy Settings
        </button>
      )}

      {hasConsent && (
        <div>✅ Thank you for your consent!</div>
      )}
    </div>
  );
}
```

## Advanced Features

### Multi-Regulation Support

The SDK automatically detects user location and shows appropriate UI:

```javascript
// No configuration needed - SDK handles everything
await Tracebase.showModal({
  purposes: ['ml_training']
});

// Users in EU see GDPR modal
// Users in California see CCPA modal
// Users in Brazil see LGPD modal (in Portuguese!)
// Users in Canada see PIPEDA modal
```

### Custom Theming

Match your brand perfectly:

```javascript
Tracebase.init({
  apiKey: 'your_key',
  theme: {
    primaryColor: '#FF6B6B',
    fontFamily: '"Inter", sans-serif',
    borderRadius: '12px',
    logo: 'https://yourcompany.com/logo.svg'
  }
});
```

### Offline Support

Works without internet connection:

```javascript
// Consents are queued when offline
const consent = await Tracebase.showModal({
  purposes: ['analytics']
});

// Check queue status
const queueStatus = await Tracebase.getQueueStatus();
console.log(`${queueStatus.pending} consents pending sync`);

// Force sync when online
await Tracebase.syncQueue();
```

### Blockchain Verification

Every consent is cryptographically verifiable:

```javascript
// Get verification proof
const proof = await Tracebase.getVerificationProof(consentId);

// Verify on blockchain
const isValid = await Tracebase.verifyOnChain(proof);

// Generate public verification link
const verifyUrl = Tracebase.getVerificationUrl(consentId);
// https://tracebase.ai/verify/abc123
```

### Consent Management

Full CRUD operations:

```javascript
// Retrieve user's consents
const consents = await Tracebase.getUserConsents();

// Revoke specific consent
await Tracebase.revokeConsent(consentId, 'user_request');

// Update consent preferences
await Tracebase.updateConsent(consentId, {
  purposes: ['ml_training'],  // Remove 'analytics'
  retentionPeriod: '1_year'    // Change from 2_years
});

// Delete all user data (GDPR right to erasure)
await Tracebase.deleteUserData(userId);
```

## TypeScript Support

Full type safety out of the box:

```typescript
import Tracebase, {
  ConsentRecord,
  Purpose,
  DataType,
  Regulation,
  ConsentStatus
} from '@tracebase/sdk';

interface UserConsentRequest {
  userId: string;
  purposes: Purpose[];
  dataTypes: DataType[];
  regulation?: Regulation;
}

async function recordConsent(request: UserConsentRequest): Promise<ConsentRecord> {
  const consent = await Tracebase.recordConsent({
    userId: request.userId,
    purposes: request.purposes,
    dataTypes: request.dataTypes,
    retentionPeriod: '2_years'
  });

  // TypeScript knows all the properties
  console.log(consent.id);           // string
  console.log(consent.purposes);     // Purpose[]
  console.log(consent.status);       // ConsentStatus
  console.log(consent.merkleProof);  // string | null

  return consent;
}
```

## Framework Examples

### Next.js

```typescript
// pages/_app.tsx
import { useEffect } from 'react';
import Tracebase from '@tracebase/sdk';

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    Tracebase.init({
      apiKey: process.env.NEXT_PUBLIC_TRACEBASE_KEY
    });
  }, []);

  return <Component {...pageProps} />;
}

// pages/api/ai-chat.ts
import Tracebase from '@tracebase/sdk';

export default async function handler(req, res) {
  // Verify user has consent
  const hasConsent = await Tracebase.verifyConsent(
    req.body.userId,
    ['ml_training']
  );

  if (!hasConsent) {
    return res.status(403).json({
      error: 'Consent required for AI features'
    });
  }

  // Process AI request...
}
```

### Vue.js

```javascript
// main.js
import { createApp } from 'vue';
import Tracebase from '@tracebase/sdk';

Tracebase.init({
  apiKey: import.meta.env.VITE_TRACEBASE_KEY
});

const app = createApp(App);
app.config.globalProperties.$tracebase = Tracebase;
app.mount('#app');

// Component.vue
<template>
  <button @click="requestConsent">
    Privacy Settings
  </button>
</template>

<script>
export default {
  methods: {
    async requestConsent() {
      const consent = await this.$tracebase.showModal({
        purposes: ['analytics', 'ml_training']
      });
    }
  }
}
</script>
```

### Angular

```typescript
// app.module.ts
import { Injectable } from '@angular/core';
import Tracebase from '@tracebase/sdk';

@Injectable({
  providedIn: 'root'
})
export class TracebaseService {
  constructor() {
    Tracebase.init({
      apiKey: environment.tracebaseKey
    });
  }

  async showConsentModal(purposes: string[]) {
    return Tracebase.showModal({ purposes });
  }
}

// component.ts
export class AppComponent {
  constructor(private tracebase: TracebaseService) {}

  async onPrivacyClick() {
    await this.tracebase.showConsentModal(['ml_training']);
  }
}
```

## API Reference

### Initialization

```javascript
Tracebase.init({
  apiKey: string,              // Required: Your API key
  environment?: 'test' | 'production',
  theme?: {
    primaryColor?: string,
    fontFamily?: string,
    borderRadius?: string,
    logo?: string
  },
  offline?: {
    enabled?: boolean,         // Default: true
    maxQueueSize?: number,     // Default: 100
    syncInterval?: number      // Default: 30000 (30s)
  }
});
```

### Core Methods

```javascript
// Show consent modal
Tracebase.showModal(options: ModalOptions): Promise<ConsentRecord>

// Record consent programmatically
Tracebase.recordConsent(consent: ConsentRequest): Promise<ConsentRecord>

// Get user's consents
Tracebase.getUserConsents(userId?: string): Promise<ConsentRecord[]>

// Revoke consent
Tracebase.revokeConsent(consentId: string, reason: string): Promise<void>

// Verify consent
Tracebase.verifyConsent(userId: string, purposes: string[]): Promise<boolean>

// Get blockchain proof
Tracebase.getVerificationProof(consentId: string): Promise<VerificationProof>

// Offline queue management
Tracebase.getQueueStatus(): Promise<QueueStatus>
Tracebase.syncQueue(): Promise<void>
Tracebase.clearQueue(): Promise<void>
```

## Error Handling

```javascript
try {
  const consent = await Tracebase.showModal({
    purposes: ['ml_training']
  });
} catch (error) {
  switch(error.code) {
    case 'USER_DECLINED':
      // User closed modal or declined
      break;

    case 'INVALID_API_KEY':
      // Check your API key
      break;

    case 'NETWORK_ERROR':
      // Consent was queued offline
      console.log('Queued for later:', error.queuedConsent);
      break;

    case 'QUOTA_EXCEEDED':
      // Offline queue is full
      break;

    default:
      // Unexpected error
      console.error('Consent error:', error);
  }
}
```

## Testing

```javascript
// Use test environment
Tracebase.init({
  apiKey: 'tb_test_pk_...',
  environment: 'test'
});

// Mock for unit tests
import { mockTracebase } from '@tracebase/sdk/testing';

const mock = mockTracebase();
mock.showModal.mockResolvedValue({
  id: 'test_consent_123',
  purposes: ['ml_training'],
  status: 'recorded'
});
```

## Best Practices

### 1. Initialize Early
```javascript
// Initialize in your app's entry point
// _app.js, main.js, index.js, etc.
Tracebase.init({ apiKey: '...' });
```

### 2. Check Existing Consent
```javascript
// Don't show modal if user already consented
const existing = await Tracebase.getActiveConsent();
if (!existing) {
  await Tracebase.showModal({ ... });
}
```

### 3. Handle Offline Gracefully
```javascript
// Inform users about offline mode
Tracebase.on('offline', () => {
  showNotification('Consent will be recorded when online');
});
```

### 4. Verify Before Processing
```javascript
// Always verify consent before using data
async function processUserData(userId, data) {
  const hasConsent = await Tracebase.verifyConsent(
    userId,
    ['ml_training']
  );

  if (!hasConsent) {
    throw new Error('Consent required');
  }

  // Safe to process data
}
```

### 5. Provide Easy Access
```javascript
// Add privacy settings link in your UI
<button onClick={() => Tracebase.showModal()}>
  Privacy Settings
</button>
```

## Troubleshooting

### Modal not appearing?
- Check API key is valid
- Ensure SDK is initialized
- Check browser console for errors
- Verify Content Security Policy allows SDK

### Consents not syncing?
- Check network connection
- Verify API key has write permissions
- Check queue status: `Tracebase.getQueueStatus()`
- Force sync: `Tracebase.syncQueue()`

### TypeScript errors?
- Update to latest SDK version
- Check tsconfig.json includes proper settings
- Import types explicitly if needed

### Offline not working?
- IndexedDB must be supported
- Check browser storage permissions
- Verify offline mode is enabled in config

## Getting Help

- 📚 Documentation: [docs.tracebase.ai](https://docs.tracebase.ai)
- 💬 Discord: [discord.gg/tracebase](https://discord.gg/tracebase)
- 📧 Email: support@tracebase.ai
- 🐛 Issues: [github.com/tracebase/sdk/issues](https://github.com/tracebase/sdk/issues)

## Migration from Other Solutions

### From Custom Solution
```javascript
// Before: Custom consent management
function getConsent() {
  return localStorage.getItem('user_consent') === 'true';
}

// After: Tracebase SDK
const consent = await Tracebase.getActiveConsent();
const hasConsent = consent && consent.purposes.includes('ml_training');
```

### From Google Consent Mode
```javascript
// Before: Google Consent
gtag('consent', 'update', {
  'analytics_storage': 'granted'
});

// After: Tracebase SDK
await Tracebase.recordConsent({
  purposes: ['analytics'],
  dataTypes: ['usage_statistics']
});
```

---

**Ready to get started?** Get your API key at [dashboard.tracebase.ai](https://dashboard.tracebase.ai) and integrate in minutes!