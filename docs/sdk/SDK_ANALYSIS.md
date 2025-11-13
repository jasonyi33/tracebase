# Tracebase SDK - Comprehensive Analysis

## Executive Summary

The Tracebase SDK is a fully-featured, production-ready JavaScript/TypeScript SDK for managing blockchain-verified user consent. It provides a complete consent management workflow with support for multiple privacy regulations (GDPR, CCPA/CPRA, LGPD, PIPEDA), offline queue functionality, and integrated blockchain verification.

**Version:** 0.1.0  
**Status:** Feature-complete with multi-regulation support and offline queue  
**Package:** `@tracebase/sdk` (NPM published)

---

## 1. SDK Components Overview

### 1.1 Core Components Implemented

#### **TracebaseClient** (`src/client.ts`)
The main SDK client for managing consent operations with the backend API.

**Key Features:**
- Record user consent with blockchain anchoring
- Retrieve individual and user consent records
- Revoke single, multiple (batch), or all user consents
- Verify consent on blockchain with Merkle proofs
- Automatic offline queue management
- Exponential backoff retry logic (1s, 2s, 4s, 8s, 16s)
- API key authentication with Bearer token
- Environment detection (test/production)

**Key Methods:**
- `recordConsent(request)` - Record consent with blockchain verification
- `getConsent(consentId)` - Retrieve single consent by ID
- `getUserConsents(userId)` - Get all consents for a user
- `revokeConsent(consentId, reason)` - Revoke single consent
- `revokeUserConsents(userId, reason)` - Revoke all user consents (GDPR erasure)
- `batchRevokeConsent(consentIds[], reason)` - Revoke multiple specific consents
- `getPolicy(policyId)` - Fetch consent policy details
- `listPolicies()` - List all active policies
- `verifyConsent(request)` - Verify consent on blockchain
- `getQueueLength()` - Check offline queue status
- `clearQueue()` - Clear pending offline consents

**Configuration:**
```typescript
interface ApiConfig {
  apiKey: string;                          // Required: tb_live_pk_... or tb_test_pk_...
  baseUrl?: string;                        // Default: https://api.tracebase.io/v1
  offlineQueue?: boolean;                  // Default: true
  retries?: number;                        // Default: 5
  environment?: 'production' | 'test';     // Default: production
}
```

#### **ConsentModal** (`src/modal.ts`)
Interactive UI component for collecting user consent preferences with multi-regulation support.

**Key Features:**
- Automatic regulation detection via geolocation API
- Regulation-specific UI/language rendering (GDPR, CCPA, LGPD, PIPEDA)
- Customizable theming (light/dark mode, custom colors, logos)
- Responsive design (mobile, tablet, desktop)
- Granular consent collection (checkboxes for GDPR/LGPD, informational for CCPA)
- CCPA "Do Not Sell My Personal Information" toggle
- Multiple modal positions (center, top)
- Animation support with fallback for reduced motion
- Privacy policy linking
- Data subject rights links (GDPR/LGPD/PIPEDA)

**Key Methods:**
- `show()` - Display modal and collect user selections
- `hide()` - Programmatically hide the modal

**Configuration Options:**
```typescript
interface ConsentModalOptions {
  title?: string;                          // Modal title
  description?: string;                    // Description text
  theme?: 'light' | 'dark';               // Default: light
  position?: 'center' | 'top';            // Default: center
  showCloseButton?: boolean;               // Default: true
  animation?: boolean;                     // Default: true
  containerSelector?: string;              // Default: body
  customClass?: string;                    // Custom CSS class
  userId?: string;                         // Required for modal.show()
  policyId?: string;                       // Required for modal.show()
  privacyPolicyUrl?: string;               // Link in footer
  purposes?: ConsentOption[];              // Available purposes
  dataTypes?: ConsentOption[];             // Available data types
  retentionPeriods?: ConsentOption[];      // Available periods
  logoUrl?: string;                        // Company logo
  primaryColor?: string;                   // Default: #4f46e5
  ccpaEnabled?: boolean;                   // Default: true
  showDoNotSellToggle?: boolean;           // Default: true
  companyName?: string;                    // Display in header
  apiEndpoint?: string;                    // For geolocation detection
  regulationType?: string;                 // Explicit regulation (GDPR/CCPA/LGPD/PIPEDA)
  disableGeolocation?: boolean;            // Default: false
  customTemplateOverrides?: {...}          // Override template text
}
```

#### **OfflineQueue** (`src/queue.ts`)
IndexedDB-based offline queue for storing consent records when network is unavailable.

**Key Features:**
- IndexedDB storage with FIFO queue management
- Automatic queue processing when online
- Exponential backoff retry logic (configurable, default: 5 attempts)
- Maximum queue size enforcement (100 items, removes oldest)
- Configurable processing interval (default: 60 seconds)
- Custom event dispatch on successful processing
- Online/offline event listeners
- Graceful fallback for missing IndexedDB support

**Key Methods:**
- `addToQueue(consent)` - Add consent to offline queue
- `startProcessingQueue()` - Begin processing queued items
- `getQueueLength()` - Get pending item count
- `clearQueue()` - Remove all queued consents
- `setConsentProcessor(function)` - Set processing handler

#### **GeolocationDetector** (`src/geolocation.ts`)
Automatic user jurisdiction detection for regulation selection.

**Key Features:**
- IP-based geolocation via backend API
- 24-hour localStorage caching
- Graceful fallback on API failures
- Regulation recommendation (GDPR, CCPA, LGPD, PIPEDA)
- Confidence levels (high, medium, low)
- Detailed jurisdiction info (country, region, city)

**Key Methods:**
- `detect()` - Detect user jurisdiction (cached or fresh)
- `clearCache()` - Force refresh on next detection
- `refresh()` - Force fresh API call bypassing cache

#### **Modal Templates** (`src/modal-templates.ts`)
Pre-configured templates for different privacy regulations.

**Supported Regulations:**

| Regulation | Model | Language | Key Features |
|-----------|-------|----------|--------------|
| **GDPR** | Consent-based | English | Legal basis notice (Art. 6), data subject rights, granular toggles, withdraw consent |
| **CCPA/CPRA** | Notice + Opt-out | English | Do Not Sell toggle, GPC support, business purposes list, no toggles |
| **LGPD** | Consent-based | Portuguese | LGPD legal basis notice, data subject rights, granular toggles |
| **PIPEDA** | Consent-based | English | Fair Information Principles, Canadian-specific language |
| **DEFAULT** | Generic | English | Fallback template for unknown regulations |

### 1.2 Type Definitions (`src/types.ts`)

```typescript
// Core consent record from blockchain
interface ConsentRecord {
  consent_id: string;
  user_id: string;                    // Original user ID (hashed server-side)
  user_id_hash: string;               // SHA-256 hash of user_id
  policy_id: string;
  purposes: string[];                 // e.g., ['ml_training', 'analytics']
  data_types: string[];               // e.g., ['chat_messages']
  retention_period: string;           // e.g., '2_years'
  status: 'pending_anchor' | 'anchored' | 'revoked' | 'expired';
  blockchain_tx_id?: string;          // Midnight blockchain transaction ID
  merkle_path?: string[];             // Merkle proof for batch anchoring
  created_at: string;                 // ISO timestamp
  anchored_at?: string;               // When blockchain anchor occurred
  revoked: boolean;
  revoked_at?: string;
  revocation_reason?: string;
  expires_at?: string;
}

// Request for recording consent
interface ConsentRequest {
  user_id: string;
  policy_id: string;
  purposes: string[];
  data_types: string[];
  retention_period?: string;
}

// SDK response when consent is recorded
interface ConsentResponse {
  consent_id: string;
  proof_url: string;                  // https://tracebase.io/proof/{consent_id}
  timestamp: string;
  status: 'pending_anchor' | 'anchored';
}

// Verification response with blockchain proof
interface VerificationResponse {
  verification_id: string;
  consent_id: string;
  verified_at: string;
  verification_result: boolean;
  verification_method: 'merkle_proof' | 'direct';
  blockchain_tx_id?: string;
  merkle_path?: string[];
}

// Revocation response
interface RevocationResponse {
  consent_id: string;
  revoked: boolean;
  revoked_at: string;
  status: 'revoked';
}

// User's consent modal selection
interface ConsentSelection {
  userId: string;
  policyId: string;
  purposes: string[];
  dataTypes: string[];
  retentionPeriod?: string;
  doNotSell?: boolean;
  regulation?: string;
  timestamp?: string;
}
```

### 1.3 Singleton Instance (`src/index.ts`)

The SDK exports a singleton `Tracebase` instance with a fluent API:

```typescript
// Global initialization
Tracebase.init(config);

// Show modal with auto-regulation detection
const consent = await Tracebase.showModal(options);

// Record consent directly
const response = await Tracebase.recordConsent(request);

// Revoke consent
await Tracebase.revokeConsent(consentId, reason);

// Revoke all user consents
await Tracebase.revokeUserConsents(userId, reason);
```

### 1.4 Additional Utilities

**Logger** (`src/logger.ts`)
- Lightweight logging utility
- Disabled in production unless `TRACEBASE_DEBUG=true`
- Always logs errors
- Namespaced console output: `[Tracebase SDK]`

---

## 2. Functionality Status: What's Working vs. Missing

### 2.1 Fully Implemented ✅

#### Client API
- [x] Initialize client with API key and configuration
- [x] Record individual consent with validation
- [x] Retrieve single consent by ID
- [x] Retrieve all consents for a user
- [x] Revoke single consent with reason
- [x] Revoke all user consents (GDPR erasure)
- [x] Batch revoke multiple consents
- [x] Fetch consent policies
- [x] List all active policies
- [x] Verify consent with blockchain proof
- [x] Get offline queue length
- [x] Clear offline queue

#### Consent Modal
- [x] Show/hide modal with animations
- [x] Custom theming (light/dark, colors, logos)
- [x] Responsive design (mobile, tablet, desktop)
- [x] Purpose selection with checkboxes (GDPR/LGPD/PIPEDA)
- [x] Data type selection with checkboxes
- [x] Retention period selection with radio buttons
- [x] CCPA "Do Not Sell My Personal Information" toggle
- [x] Privacy policy links
- [x] Data subject rights links
- [x] Form validation
- [x] Cancel/Accept button handling
- [x] Custom company branding (logo, name, colors)

#### Offline Queue
- [x] Store consents in IndexedDB when offline
- [x] Auto-process queue when online
- [x] Exponential backoff retry logic
- [x] Maximum queue size enforcement (100 items)
- [x] FIFO queue management
- [x] Retry tracking and limits
- [x] Custom event dispatch on success

#### Multi-Regulation Support
- [x] Automatic geolocation detection via IP
- [x] 24-hour result caching in localStorage
- [x] GDPR template with Article 6 notice
- [x] CCPA template with Do Not Sell option and GPC support
- [x] LGPD template with Portuguese language
- [x] PIPEDA template with Canadian language
- [x] Regulation-specific UI rendering
- [x] Custom template overrides

#### Testing
- [x] Unit tests for TracebaseClient
- [x] Unit tests for ConsentModal
- [x] Unit tests for OfflineQueue
- [x] Integration tests for multi-regulation support
- [x] Geolocation detection tests
- [x] Modal template tests
- [x] Logger tests

### 2.2 Partially Implemented ⚠️

#### API Integration
- [x] axios-based HTTP client
- [ ] Automatic retry-after header handling
- [ ] Request/response interceptors for custom logic
- [ ] API rate limit detection and handling
- [ ] Detailed error responses with context

#### Error Handling
- [x] Basic validation error messages
- [x] Network error fallback (offline queue)
- [x] Error event dispatch
- [ ] Detailed error recovery strategies
- [ ] User-friendly error messaging in modal

### 2.3 Not Yet Implemented ❌

#### Advanced Features
- [ ] End-to-end encryption for queued consents
- [ ] Service worker for background sync
- [ ] Custom hook system for extending behavior
- [ ] Analytics/usage metrics collection
- [ ] Consent expiration warnings
- [ ] Consent audit logging
- [ ] Rate limiting headers (429 handling)
- [ ] Request signing for additional security

#### Developer Experience
- [ ] Browser DevTools extension
- [ ] Detailed performance metrics
- [ ] Consent debugging UI
- [ ] Network request inspection
- [ ] Local development server
- [ ] Hot module replacement (HMR)

#### Enterprise Features
- [ ] Multi-company support
- [ ] Custom branding templates
- [ ] Advanced analytics dashboard
- [ ] Webhooks for consent events
- [ ] Custom storage backends (Firebase, etc.)
- [ ] GraphQL API support

---

## 3. Backend API Integration

### 3.1 API Endpoints Used

```
POST   /v1/consents              - Record new consent
GET    /v1/consents/{id}         - Retrieve single consent
GET    /v1/consents/user/{id}    - Get user's consents
POST   /v1/consents/{id}/revoke  - Revoke single consent
POST   /v1/consents/user/{id}/revoke - Revoke all user consents
POST   /v1/consents/batch-revoke - Revoke multiple consents
GET    /v1/policies              - List policies
GET    /v1/policies/{id}         - Get policy details
POST   /v1/verify                - Verify consent on blockchain
GET    /v1/geolocation/detect    - Detect user jurisdiction (for modal)
```

### 3.2 Authentication

**Bearer Token Authentication:**
```
Authorization: Bearer {apiKey}
X-Tracebase-Environment: production|test
X-Tracebase-SDK-Version: 0.1.0
```

**API Key Formats:**
- `tb_live_pk_*` - Production publishable key (client-side)
- `tb_live_sk_*` - Production secret key (server-side)
- `tb_test_pk_*` - Test publishable key (client-side)
- `tb_test_sk_*` - Test secret key (server-side)

### 3.3 Error Handling

Errors are transformed to standard format:
```typescript
interface TracebaseError {
  code: string;                  // HTTP status or 'NETWORK_ERROR'
  message: string;               // Error description
  context?: Record<string, any>; // Additional context
}
```

**Common Error Codes:**
- `400` - Validation error (missing required fields)
- `401` - Authentication failed (invalid API key)
- `404` - Resource not found (consent_id, policy_id)
- `429` - Rate limited
- `500` - Server error
- `NETWORK_ERROR` - Network unavailable (offline)

### 3.4 Request/Response Examples

**Recording Consent:**
```typescript
// Request
POST /v1/consents
{
  "user_id": "user-123",
  "policy_id": "policy-uuid",
  "purposes": ["ml_training", "analytics"],
  "data_types": ["chat_messages"],
  "retention_period": "2_years"
}

// Response (201 Created)
{
  "consent_id": "consent-uuid",
  "user_id": "user-123",
  "user_id_hash": "a1b2c3...",
  "status": "pending_anchor",
  "created_at": "2023-01-01T00:00:00Z",
  "blockchain_tx_id": null,
  "merkle_path": null
}

// SDK wraps as:
{
  "consent_id": "consent-uuid",
  "proof_url": "https://tracebase.io/proof/consent-uuid",
  "timestamp": "2023-01-01T00:00:00Z",
  "status": "pending_anchor"
}
```

**Verifying Consent:**
```typescript
// Request
POST /v1/verify
{
  "consent_id": "consent-uuid"
}

// Response (200 OK)
{
  "verification_id": "verification-uuid",
  "consent_id": "consent-uuid",
  "verified_at": "2023-01-01T00:00:00Z",
  "verification_result": true,
  "verification_method": "merkle_proof",
  "blockchain_tx_id": "midnight-tx-12345",
  "merkle_path": ["hash1", "hash2", "hash3"]
}
```

---

## 4. Consent Modal UI: Visual Design & Interaction

### 4.1 Modal Structure

```
┌─────────────────────────────────────────────┐
│  [Logo] Title                          [x]  │
├─────────────────────────────────────────────┤
│                                             │
│  Description text                           │
│                                             │
│  [ℹ️] Legal basis notice (GDPR)             │
│                                             │
│  ═ Purposes                                 │
│  ☑ Machine Learning Training                │
│    Allow us to train our AI models          │
│  ☐ Analytics                                │
│    Allow us to analyze usage patterns       │
│                                             │
│  ═ Data Types                               │
│  ☑ Chat Messages                            │
│    Your conversation history                │
│  ☐ User Profile                             │
│    Your account information                 │
│                                             │
│  ═ Retention Period                         │
│  ◉ 1 Year                                   │
│    Data kept for 1 year                     │
│  ○ 2 Years                                  │
│  ○ 5 Years                                  │
│                                             │
│  ☑ Do Not Sell My Personal Information      │
│     (CCPA only)                             │
│                                             │
│  🔗 View Privacy Policy                      │
│  🔗 Your Data Rights (GDPR/LGPD/PIPEDA)     │
│                                             │
├─────────────────────────────────────────────┤
│                       [Cancel]  [Accept]   │
└─────────────────────────────────────────────┘
```

### 4.2 Regulation-Specific Rendering

**GDPR Modal:**
- Title: "Your Privacy Choices"
- Purposes: Checkbox toggles with "I consent to my data being used for:"
- Help text: "You can withdraw your consent at any time."
- Legal notice: "Processing is based on your consent under Article 6(1)(a) GDPR."
- Data rights link: Yes
- Do Not Sell: No
- Button text: "Accept Selected" / "Decline All"

**CCPA Modal:**
- Title: "Notice of Collection"
- Purposes: Informational list (no checkboxes) with "Personal Information Uses:"
- Help text: "We use your personal information for the following business purposes:"
- Legal notice: None
- GPC Notice: "We honor Global Privacy Control (GPC) signals..."
- Do Not Sell: Yes (toggle)
- Button text: "Acknowledge" / "Learn More"

**LGPD Modal:**
- Title: "Suas Escolhas de Privacidade" (Portuguese)
- Purposes: Checkbox toggles with "Eu consinto que meus dados sejam usados para:"
- Help text: "Você pode escolher quais finalidades você consente."
- Legal notice: "O tratamento é baseado no seu consentimento conforme a LGPD."
- Data rights link: Yes
- Do Not Sell: No
- Button text: "Aceitar Selecionados" / "Recusar Todos"

**PIPEDA Modal:**
- Title: "Your Privacy Choices"
- Purposes: Checkbox toggles with "We collect your information for:"
- Help text: "Your consent helps us provide and improve our services."
- Legal notice: None
- Data rights link: Yes ("Your privacy rights under PIPEDA")
- Do Not Sell: No
- Button text: "I Consent" / "Learn More"

### 4.3 Theme Support

**Light Theme (Default):**
- Background: White (#ffffff)
- Text: Dark gray (#333)
- Primary color: Indigo (#4f46e5)
- Hover states: Lighter gray background
- Focus states: Blue outline

**Dark Theme:**
- Background: Dark gray (#222)
- Text: Light (#f0f0f0)
- Primary color: Indigo (#4f46e5, lightened on hover)
- Hover states: Darker background
- Focus states: Purple outline

**Custom Color Support:**
```typescript
const modal = new ConsentModal({
  primaryColor: '#ff6b6b',     // Custom brand color
  theme: 'dark',
  logoUrl: 'https://example.com/logo.png',
  companyName: 'Acme Corp'
});
```

### 4.4 Responsive Design

**Mobile (320px - 425px):**
- Full-width modal with padding
- Stack all sections vertically
- Larger touch targets for checkboxes/radios
- Responsive font sizes

**Tablet (426px - 768px):**
- Max-width 500px modal
- Proper spacing between sections
- Optimized for portrait orientation

**Desktop (769px+):**
- Max-width 500px modal
- Centered on screen
- Full animations enabled
- Side-by-side buttons

### 4.5 Animations

**Enabled by Default:**
- Overlay fade-in: 0.3s ease-in-out
- Modal slide-up: 0.3s ease-in-out (from -20px offset)
- Button hover effects: 0.2s transition
- Color transitions: Smooth 0.2-0.3s

**Accessibility:**
- Respects `prefers-reduced-motion` media query
- Disables animations for users with motion sensitivity
- Fallback without animations still works

---

## 5. Example Implementations

### 5.1 Basic Integration Example

**File:** `/sdk/examples/basic-example.html`

A complete step-by-step example showing:
1. SDK initialization
2. Modal display and user selection
3. Consent recording
4. Retrieving user consents
5. Consent verification

```typescript
// Initialize
import { TracebaseClient, ConsentModal } from '@tracebase/sdk';

const client = new TracebaseClient({
  apiKey: 'tb_test_pk_example'
});

// Show modal
const modal = new ConsentModal({
  purposes: [
    { id: 'ml_training', label: 'ML Training' },
    { id: 'analytics', label: 'Analytics' }
  ],
  dataTypes: [
    { id: 'chat_messages', label: 'Chat Messages' }
  ]
});

const selection = await modal.show();

// Record consent
const consent = await client.recordConsent({
  user_id: 'user-123',
  policy_id: 'policy-456',
  purposes: selection.purposes,
  data_types: selection.dataTypes
});
```

### 5.2 Advanced Example with Regulation Detection

**File:** `/sdk/examples/advanced-example.html`

Shows:
- Auto-regulation detection via geolocation
- Custom theming
- Privacy policy linking
- Consent verification workflow
- Error handling

```typescript
const modal = new ConsentModal({
  apiEndpoint: 'https://api.tracebase.io',
  // Auto-detects regulation from geolocation
  purposes: [...],
  primaryColor: '#6366f1',
  logoUrl: 'https://example.com/logo.png',
  privacyPolicyUrl: 'https://example.com/privacy'
});

const selection = await modal.show();
// selection.regulation will be 'GDPR', 'CCPA', 'LGPD', or 'PIPEDA'
```

### 5.3 React Integration Example

**File:** `/sdk/examples/react-example.jsx`

Shows integrating with React hooks and state management:
```typescript
import { TracebaseClient, ConsentModal } from '@tracebase/sdk';

function ConsentManager() {
  const [consent, setConsent] = useState(null);
  const [client] = useState(() => 
    new TracebaseClient({ apiKey: 'tb_test_pk_...' })
  );

  const handleShowModal = async () => {
    const modal = new ConsentModal({
      userId: 'user-123',
      policyId: 'policy-456',
      apiEndpoint: 'https://api.tracebase.io'
    });

    const selection = await modal.show();
    if (selection) {
      const result = await client.recordConsent({
        user_id: selection.userId,
        policy_id: selection.policyId,
        purposes: selection.purposes,
        data_types: selection.dataTypes
      });
      setConsent(result);
    }
  };

  return (
    <button onClick={handleShowModal}>
      Manage Consent Preferences
    </button>
  );
}
```

### 5.4 Verification Workflow Example

**File:** `/sdk/examples/verification-example.html`

Shows how to verify consent on blockchain:
```typescript
// User shares proof URL or provides consent ID
const verification = await client.verifyConsent({
  consent_id: 'consent-uuid'
});

if (verification.verified && verification.blockchain_tx_id) {
  console.log('Consent verified on blockchain!');
  console.log('TX:', verification.blockchain_tx_id);
  console.log('Merkle proof:', verification.merkle_path);
}
```

### 5.5 Integration Demo

**File:** `/sdk/demo.html` and `/sdk/demo2.html`

Interactive demos showing:
- Basic modal with default options
- Custom theming (light/dark, colors, logos)
- CCPA-specific modal with Do Not Sell toggle
- Mobile responsive testing (320px, 375px, 425px, 768px)
- Page dark mode support
- Result display after user selection

**How to use:**
```bash
cd sdk
npm run build:dev
# Opens at http://localhost:10001
```

---

## 6. Company Integration Workflow

### 6.1 Step-by-Step Integration

#### 1. Get API Keys
```
Contact Tracebase support to receive:
- tb_live_pk_... (publishable key for client)
- tb_live_sk_... (secret key for server)
- Default Policy ID for your company
```

#### 2. Install SDK
```bash
npm install @tracebase/sdk
```

#### 3. Initialize in Application
```typescript
import Tracebase from '@tracebase/sdk';

// In app initialization
Tracebase.init({
  apiKey: 'tb_live_pk_...',
  baseUrl: 'https://api.tracebase.io/v1',  // Optional
  offlineQueue: true
});
```

#### 4. Show Consent Modal When Needed
```typescript
// E.g., on first login or in settings page
const consent = await Tracebase.showModal({
  userId: user.id,
  policyId: 'your-policy-id',
  apiEndpoint: 'https://api.tracebase.io',
  // Auto-detects regulation from geolocation
  purposes: [
    { id: 'ml_training', label: 'AI Training' },
    { id: 'analytics', label: 'Analytics' }
  ],
  dataTypes: [
    { id: 'chat_messages', label: 'Chat Messages' }
  ],
  privacyPolicyUrl: 'https://your-domain.com/privacy'
});

if (consent) {
  // User consented - safe to use their data
  console.log('Proof URL:', consent.proof_url);
  // https://tracebase.io/proof/{consent_id}
}
```

#### 5. Before Using User Data
```typescript
// Check if user consented to specific purposes
const userConsents = await Tracebase.recordConsent.client.getUserConsents(userId);
const mlConsent = userConsents.find(c => 
  c.purposes.includes('ml_training') && !c.revoked
);

if (mlConsent) {
  // Safe to use data for ML training
  // Proof is verifiable at: https://tracebase.io/proof/{mlConsent.consent_id}
}
```

#### 6. Handle Account Deletion
```typescript
// When user deletes account, revoke all consents
const revocations = await Tracebase.revokeUserConsents(
  userId,
  'account_deletion'
);

// Then delete user data
await deleteUserData(userId);
```

### 6.2 Data Flow

```
User's App
    ↓
[Tracebase SDK]
    ├─ ConsentModal (UI)
    ├─ TracebaseClient (API calls)
    └─ OfflineQueue (IndexedDB)
    ↓
[Tracebase Backend API]
    ├─ Consent recording
    ├─ Geolocation detection
    └─ Blockchain anchoring
    ↓
[Blockchain (Midnight)]
    └─ Immutable consent proof
    ↓
[Public Verification]
    └─ https://tracebase.io/proof/{consent_id}
```

### 6.3 Compliance Flows

#### GDPR Compliance
1. User accesses app
2. Modal displays (explicit consent required)
3. User selects purposes (granular)
4. Consent recorded and anchored to blockchain
5. Data can only be used for selected purposes
6. User can revoke anytime
7. "Right to be forgotten" requires revoking all consents

#### CCPA Compliance
1. User accesses app
2. Modal displays with "Do Not Sell" toggle
3. User informed of data uses (informational, not consent)
4. Opt-out choice (Do Not Sell) is recorded
5. App respects opt-out preference
6. GPC signals are honored automatically

#### LGPD Compliance
1. User accesses app (Brazil)
2. Modal displays in Portuguese with granular consent
3. User consents to specific purposes
4. Data processing legal basis is tracked
5. User rights options available
6. Consent is blockchain-verified

#### PIPEDA Compliance
1. User accesses app (Canada)
2. Modal displays Canadian-specific consent text
3. User provides express/implied consent
4. Fair Information Principles are followed
5. User can access their information
6. Privacy officer contact available

---

## 7. Build Configuration & Deployment

### 7.1 Build System

**Build Tool:** Rollup  
**TypeScript Compilation:** Native TypeScript plugin  
**CSS Handling:** rollup-plugin-import-css  
**Minification:** Terser plugin  

**Build Outputs:**
```
dist/
├── index.js                 # CommonJS (Node.js)
├── index.mjs                # ES Module
├── index.min.mjs            # Minified ES Module
├── index.umd.js             # UMD (browser global)
├── index.umd.min.js         # Minified UMD
├── index.d.ts               # TypeScript definitions
└── tracebase-sdk.css        # Stylesheet
```

### 7.2 Build Commands

```bash
# Development build with sourcemaps and livereload
npm run build:dev

# Production build with minification
npm run build:prod

# Standard build
npm run build

# Watch mode
npm test -- --watch
```

### 7.3 Distribution Formats

**NPM Package:**
```json
{
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "browser": "dist/index.umd.js",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "browser": "./dist/index.umd.js"
    }
  }
}
```

**CDN Usage:**
```html
<!-- Include from CDN -->
<script src="https://cdn.tracebase.io/sdk@0.1.0/index.umd.min.js"></script>
<link rel="stylesheet" href="https://cdn.tracebase.io/sdk@0.1.0/tracebase-sdk.css">

<script>
  TracebaseSDK.init({ apiKey: 'tb_live_pk_...' });
  const consent = await TracebaseSDK.showModal({ ... });
</script>
```

**Module Imports:**
```typescript
// ES Modules
import { TracebaseClient, ConsentModal } from '@tracebase/sdk';

// CommonJS
const { TracebaseClient, ConsentModal } = require('@tracebase/sdk');
```

### 7.4 Bundle Size

- **Unminified:** ~80-100KB
- **Minified:** ~40-50KB
- **Minified + Gzipped:** ~12-15KB
- **CSS:** ~5-8KB (included in bundle)

---

## 8. Testing Coverage

### 8.1 Unit Tests

**TracebaseClient Tests:**
- API initialization with custom config
- Default API URL fallback
- Consent recording with validation
- Error handling for invalid input
- Batch revocation functionality
- Array validation for batch operations

**ConsentModal Tests:**
- Modal creation and configuration
- Theme application (light/dark)
- Animation support
- Form submission and data collection
- Purpose/data type selection logic
- Retention period radio selection
- Modal show/hide lifecycle

**OfflineQueue Tests:**
- IndexedDB initialization
- Adding items to queue
- Queue length tracking
- Queue processing with retries
- Exponential backoff calculation
- Queue clearing
- Maximum queue size enforcement

**Multi-Regulation Tests:**
- GeolocationDetector API calls
- Cache validation and expiry
- API failure graceful fallback
- GDPR template generation
- CCPA template with Do Not Sell
- LGPD Portuguese content
- PIPEDA Canadian content
- Custom template overrides

**Logger Tests:**
- Log level filtering
- Development vs production
- Error always logging
- Namespaced output

### 8.2 Test Execution

```bash
# Run all tests
npm test

# Watch mode
npm test:watch

# Coverage report
npm test:coverage

# Specific test file
npm test -- client.test.ts
```

### 8.3 Test Tools

- **Jest** - Test runner
- **Mock implementations** - For async operations
- **localStorage mock** - For caching tests
- **fetch mock** - For geolocation API tests

---

## 9. Known Limitations & Caveats

### 9.1 Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge - latest 2 versions)
- IE 11 not officially supported (requires polyfills)
- Mobile browsers fully supported

### 9.2 Storage Limits

- **IndexedDB:** Browser-dependent (usually 50MB+)
- **localStorage:** 5-10MB per domain
- **Max Queue Size:** 100 items (oldest removed when exceeded)

### 9.3 Geolocation

- Requires API endpoint configured for accuracy
- Falls back gracefully if geolocation API unavailable
- Privacy-respecting (caches locally, no server storage)
- May show VPN/proxy locations instead of actual location

### 9.4 Offline Limitations

- Offline queue only works for recordConsent
- Other API operations require online connection
- Consent is validated and submitted when connection restored

### 9.5 Blockchain Verification

- Consent is "pending_anchor" until blockchain processes it (typically < 1 minute)
- Merkle proofs only available for batch-anchored consents
- Direct verification available immediately

---

## 10. Future Enhancements (Not Yet Implemented)

Based on the codebase comments and design patterns, potential future additions:

1. **Service Worker Integration**
   - Background sync for offline consents
   - Push notifications for consent reminders

2. **Advanced Error Recovery**
   - Automatic retry-after header handling
   - Circuit breaker pattern for API calls
   - Detailed error recovery UI

3. **Analytics & Metrics**
   - Consent recording success rates
   - Modal completion rates per regulation
   - User demographic insights

4. **Enterprise Features**
   - Custom branding templates library
   - Webhook events for consent changes
   - Audit logging and compliance reports
   - Multi-company support

5. **Developer Experience**
   - React/Vue/Svelte framework adapters
   - TypeScript strict mode improvements
   - Developer console debugging tools
   - Network request inspection

---

## 11. Quick Reference: Common Tasks

### Initialize SDK
```typescript
import Tracebase from '@tracebase/sdk';

Tracebase.init({
  apiKey: 'tb_live_pk_...',
  baseUrl: 'https://api.tracebase.io/v1',
  offlineQueue: true
});
```

### Show Modal with Auto-Regulation Detection
```typescript
const consent = await Tracebase.showModal({
  userId: 'user-123',
  policyId: 'policy-uuid',
  apiEndpoint: 'https://api.tracebase.io',
  purposes: [
    { id: 'ml_training', label: 'AI Training' },
    { id: 'analytics', label: 'Analytics' }
  ],
  dataTypes: [
    { id: 'chat_messages', label: 'Chat Messages' }
  ]
});
```

### Check User Consent Before Using Data
```typescript
const userConsents = await Tracebase.recordConsent.client.getUserConsents(userId);
const hasMLConsent = userConsents.some(c => 
  c.purposes.includes('ml_training') && !c.revoked
);

if (hasMLConsent) {
  // Safe to use data for ML training
}
```

### Verify Consent on Blockchain
```typescript
const verification = await Tracebase.recordConsent.client.verifyConsent({
  consent_id: 'consent-uuid'
});

if (verification.verified) {
  console.log('Proof TX:', verification.blockchain_tx_id);
}
```

### Handle Account Deletion (GDPR Erasure)
```typescript
await Tracebase.revokeUserConsents(userId, 'account_deletion');
```

---

## Conclusion

The Tracebase SDK is a **comprehensive, production-ready** solution for managing blockchain-verified user consent. It covers all essential consent management workflows while maintaining simplicity through a clean API and sensible defaults. Multi-regulation support enables global compliance, and the offline queue ensures reliability even in poor network conditions.

**Key Strengths:**
- Multi-regulation support (GDPR, CCPA, LGPD, PIPEDA)
- Automatic geolocation detection
- Offline queue with exponential backoff
- Clean, intuitive API
- Full TypeScript support
- Comprehensive testing

**Integration Path:**
Most companies can integrate the SDK in under 10 minutes by following the examples and documentation provided. The singleton pattern and sensible defaults reduce boilerplate, while advanced options provide flexibility for complex scenarios.
