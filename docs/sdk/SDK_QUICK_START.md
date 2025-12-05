# Tracebase SDK - Quick Start Guide

## Overview

The Tracebase SDK is a production-ready JavaScript/TypeScript library for managing blockchain-verified user consent. It provides:

- **Multi-regulation support** (GDPR, CCPA, LGPD, PIPEDA) with automatic geolocation detection
- **Consent modal UI** with customizable theming and animations
- **Offline queue** for network resilience with exponential backoff retry
- **Blockchain verification** with Merkle proof support
- **Simple API** that integrates in under 10 minutes

**Current Version:** 0.1.0  
**Status:** Production-ready with full test coverage

---

## Installation

```bash
npm install @tracebase/sdk
```

Or include via CDN:
```html
<script src="https://cdn.tracebase.io/sdk@0.1.0/index.umd.min.js"></script>
<link rel="stylesheet" href="https://cdn.tracebase.io/sdk@0.1.0/tracebase-sdk.css">
```

---

## 5-Minute Setup

### 1. Initialize SDK

```typescript
import Tracebase from '@tracebase/sdk';

Tracebase.init({
  apiKey: 'tb_live_pk_YOUR_KEY_HERE',
  baseUrl: 'https://api.tracebase.io/v1',  // Optional
  offlineQueue: true                        // Optional (default: true)
});
```

### 2. Show Consent Modal

```typescript
const consent = await Tracebase.showModal({
  userId: 'user-123',                    // Your internal user ID
  policyId: 'policy-uuid',               // Your consent policy ID
  purposes: [                            // Available purposes
    { id: 'ml_training', label: 'AI Training' },
    { id: 'analytics', label: 'Analytics' }
  ],
  dataTypes: [                           // Available data types
    { id: 'chat_messages', label: 'Chat Messages' },
    { id: 'user_profile', label: 'User Profile' }
  ],
  apiEndpoint: 'https://api.tracebase.io'  // For auto-regulation detection
});

if (consent) {
  console.log('User consented!');
  console.log('Proof URL:', consent.proof_url);
  // https://tracebase.io/proof/{consent_id}
} else {
  console.log('User declined');
}
```

That's it! The SDK automatically:
- Detects user's jurisdiction via geolocation
- Renders regulation-specific consent modal (GDPR, CCPA, LGPD, or PIPEDA)
- Collects consent with appropriate granularity
- Anchors to blockchain for immutable verification
- Handles offline scenarios automatically

### 3. Check Consent Before Using Data

```typescript
// Get all consents for a user
const userConsents = await Tracebase.recordConsent.client.getUserConsents('user-123');

// Check if user consented to specific purpose
const mlConsent = userConsents.find(c => 
  c.purposes.includes('ml_training') && !c.revoked
);

if (mlConsent) {
  // Safe to use data for ML training
  // Proof is verifiable: https://tracebase.io/proof/{mlConsent.consent_id}
}
```

### 4. Handle Account Deletion (GDPR/CCPA)

```typescript
// Revoke all user consents when account is deleted
await Tracebase.revokeUserConsents('user-123', 'account_deletion');

// Then delete user data from your systems
```

---

## What Gets Rendered Where?

### GDPR (European Union)
**Modal shows:**
- Title: "Your Privacy Choices"
- Checkboxes for each purpose (granular consent)
- Notice: "Processing is based on your consent under Article 6(1)(a) GDPR"
- Button: "Accept Selected" (not all-or-nothing)
- Data subject rights link

**User interaction:**
- Selects which purposes they consent to
- Can withdraw any time
- Proof anchored to blockchain

### CCPA (California, USA)
**Modal shows:**
- Title: "Notice of Collection"
- Informational list of purposes (NO checkboxes)
- Toggle: "Do Not Sell My Personal Information"
- Notice: "We honor Global Privacy Control (GPC) signals"
- Button: "Acknowledge"

**User interaction:**
- Sees what data is used for (informational)
- Can opt-out of data sale only
- Granular purpose toggles NOT shown (CCPA model)

### LGPD (Brazil)
**Modal shows:**
- Title: "Suas Escolhas de Privacidade" (Portuguese)
- Checkboxes for purposes (like GDPR)
- Notice: "O tratamento é baseado no seu consentimento conforme a LGPD"
- Button: "Aceitar Selecionados"

**User interaction:**
- Granular consent like GDPR
- All text in Portuguese
- Same blockchain verification

### PIPEDA (Canada)
**Modal shows:**
- Title: "Your Privacy Choices"
- Checkboxes for purposes
- Notice: Canadian privacy principles
- Button: "I Consent"
- PIPEDA data rights link

**User interaction:**
- Consent-based model like GDPR
- Canadian-specific language
- Fair Information Principles

---

## Common Tasks

### Display Modal with Explicit Regulation

Instead of auto-detection:

```typescript
const consent = await Tracebase.showModal({
  userId: 'user-123',
  policyId: 'policy-uuid',
  regulationType: 'GDPR',  // Force GDPR modal
  purposes: [...],
  dataTypes: [...]
});
```

### Custom Theming

```typescript
const consent = await Tracebase.showModal({
  userId: 'user-123',
  policyId: 'policy-uuid',
  theme: 'dark',                              // or 'light'
  primaryColor: '#ff6b6b',                    // Custom brand color
  logoUrl: 'https://example.com/logo.png',   // Company logo
  companyName: 'Acme Corp',                  // Display name
  position: 'center',                         // or 'top'
  privacyPolicyUrl: 'https://example.com/privacy',
  purposes: [...],
  dataTypes: [...]
});
```

### Verify Consent on Blockchain

```typescript
const verification = await Tracebase.recordConsent.client.verifyConsent({
  consent_id: 'consent-uuid-here'
});

if (verification.verified) {
  console.log('✓ Consent verified on blockchain!');
  console.log('Transaction ID:', verification.blockchain_tx_id);
  console.log('Merkle proof:', verification.merkle_path);
} else {
  console.log('✗ Consent verification failed');
}
```

### Revoke Single Consent

```typescript
const revoked = await Tracebase.revokeConsent(
  'consent-uuid-here',
  'user_request'  // Reason for revocation
);

console.log('Revoked at:', revoked.revoked_at);
```

### Batch Revoke Multiple Consents

```typescript
const revocations = await Tracebase.recordConsent.client.batchRevokeConsent(
  ['consent-1', 'consent-2', 'consent-3'],
  'policy_update'  // Reason
);

console.log(`Revoked ${revocations.length} consents`);
```

### Check Offline Queue Status

```typescript
const queueLength = await Tracebase.recordConsent.client.getQueueLength();

if (queueLength > 0) {
  console.log(`${queueLength} consents waiting to sync`);
}
```

---

## API Key Formats

Get your keys from Tracebase admin dashboard:

| Key Type | Format | Usage |
|----------|--------|-------|
| **Publishable (Client)** | `tb_live_pk_...` or `tb_test_pk_...` | Browser/Frontend |
| **Secret (Server)** | `tb_live_sk_...` or `tb_test_sk_...` | Backend/Server only |

**Important:** Never expose secret keys in frontend code!

---

## Offline Support

The SDK automatically handles offline scenarios:

1. **User records consent while offline**
   - Added to IndexedDB queue
   - Returns temporary consent ID
   - Shows "pending_anchor" status

2. **Network comes back online**
   - Queue processing starts automatically
   - Exponential backoff retry (1s, 2s, 4s, 8s, 16s)
   - Max 5 retry attempts per item
   - Oldest items removed if queue exceeds 100 items

3. **Success**
   - Consent submitted to API
   - Anchored to blockchain
   - Custom event fired: `tracebase:consent:processed`

You don't need to do anything—it's automatic!

---

## Type Definitions

Full TypeScript support with all types exported:

```typescript
import {
  TracebaseClient,
  ConsentModal,
  GeolocationDetector,
  // Types
  ConsentRecord,
  ConsentRequest,
  ConsentResponse,
  VerificationResponse,
  RevocationResponse,
  ApiConfig,
  ConsentSelection
} from '@tracebase/sdk';
```

---

## Error Handling

```typescript
try {
  const consent = await Tracebase.recordConsent({
    user_id: 'user-123',
    policy_id: 'policy-456',
    purposes: ['ml_training'],
    data_types: ['chat_messages']
  });
  
  console.log('Consent recorded:', consent.consent_id);
} catch (error) {
  // TracebaseError
  console.error('Error:', error.code, error.message);
  
  // Common errors:
  // - 'user_id is required'
  // - 'policy_id is required'
  // - 'At least one purpose must be specified'
  // - '401' (unauthorized - check API key)
  // - '404' (not found - check policy_id)
  // - 'NETWORK_ERROR' (offline - will be queued)
}
```

---

## React Integration Example

```typescript
import { useEffect, useState } from 'react';
import Tracebase from '@tracebase/sdk';

export function ConsentManager() {
  const [consent, setConsent] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initialize on mount
    Tracebase.init({
      apiKey: 'tb_live_pk_...'
    });
  }, []);

  const handleShowModal = async () => {
    setLoading(true);
    try {
      const result = await Tracebase.showModal({
        userId: currentUser.id,
        policyId: 'your-policy-id',
        apiEndpoint: 'https://api.tracebase.io',
        purposes: [
          { id: 'ml_training', label: 'AI Training' },
          { id: 'analytics', label: 'Analytics' }
        ],
        dataTypes: [
          { id: 'chat_messages', label: 'Chat Messages' }
        ]
      });

      if (result) {
        setConsent(result);
        // User consented - save proof_url for records
      }
    } catch (error) {
      console.error('Consent error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handleShowModal} disabled={loading}>
        {loading ? 'Loading...' : 'Manage Consent'}
      </button>
      {consent && (
        <div>
          <p>✓ Consent recorded!</p>
          <p>Proof: <a href={consent.proof_url} target="_blank">
            {consent.consent_id}
          </a></p>
        </div>
      )}
    </div>
  );
}
```

---

## Next Steps

1. **Get API Keys**
   - Contact Tracebase support
   - Get `tb_live_pk_*` for frontend
   - Get default Policy ID

2. **Add to Your App**
   - Install: `npm install @tracebase/sdk`
   - Initialize SDK
   - Show modal where needed (settings, onboarding, etc.)

3. **Test**
   - Use test keys: `tb_test_pk_*`
   - Test all regulations (GDPR, CCPA, LGPD, PIPEDA)
   - Test offline mode
   - Test mobile responsiveness

4. **Deploy**
   - Switch to production keys: `tb_live_pk_*`
   - Monitor proof URLs
   - Handle revocation requests
   - Track compliance

---

## Useful Links

- **NPM Package:** https://www.npmjs.com/package/@tracebase/sdk
- **Documentation:** https://docs.tracebase.io
- **API Reference:** https://api.tracebase.io/docs
- **Demo:** https://demo.tracebase.io
- **Support:** support@tracebase.io

---

## Key Features Checklist

✅ **Multi-Regulation Support**
- Automatic GDPR/CCPA/LGPD/PIPEDA detection
- Regulation-specific UI rendering
- Correct legal language for each jurisdiction

✅ **Offline Queue**
- IndexedDB storage for network resilience
- Automatic retry with exponential backoff
- Custom event on successful sync

✅ **Blockchain Verification**
- Immutable consent anchoring to Midnight
- Merkle proof support for batch verification
- Public proof URL sharing

✅ **Developer Experience**
- 5-minute integration
- Full TypeScript support
- Comprehensive documentation
- Example implementations

✅ **User Experience**
- Beautiful, responsive UI
- Custom branding support
- Light/dark theme
- Smooth animations
- Mobile-friendly

✅ **Production Ready**
- Full test coverage
- Error handling
- Security best practices
- Performance optimized

---

## Troubleshooting

**Q: Modal not showing?**
A: Make sure to call `Tracebase.init()` first and CSS is loaded

**Q: API key validation error?**
A: Check your API key format: `tb_live_pk_*` or `tb_test_pk_*`

**Q: Geolocation showing wrong country?**
A: User may be on VPN. Use explicit `regulationType` if needed

**Q: Consent not syncing offline?**
A: Check browser's IndexedDB support. Should auto-sync when online

**Q: How to test CCPA vs GDPR?**
A: Use `regulationType: 'CCPA'` or `'GDPR'` option, or change location via VPN

---

## Support

For issues, questions, or feature requests:
- Email: support@tracebase.io
- Docs: https://docs.tracebase.io
- GitHub: https://github.com/tracebase/sdk
- Demo: https://demo.tracebase.io

Happy consent managing! 🚀
