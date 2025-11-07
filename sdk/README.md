# Tracebase JavaScript SDK

This is the JavaScript SDK for the Tracebase consent management platform. It provides a client-side library for managing user consent, policy enforcement, and blockchain verification.

## Features

- Record user consent for data collection and processing
- Automatic regulation detection based on user location (GDPR, CCPA/CPRA, LGPD, PIPEDA)
- Regulation-aware consent modal with jurisdiction-specific UI adaptation
- Offline queue for consent recording when network is unavailable
- Consent verification against blockchain records
- Modal UI component for collecting consent preferences
- Geolocation-based jurisdiction detection with 24-hour caching
- TypeScript support with full type definitions

## Installation

```bash
npm install @tracebase/sdk
```

Or with yarn:

```bash
yarn add @tracebase/sdk
```

## Usage

### Basic Setup

```typescript
import { TracebaseClient } from "@tracebase/sdk";

const client = new TracebaseClient({
  apiKey: "your_publishable_api_key",
  offlineQueue: true, // Enable offline queue (default: true)
});
```

### Recording Consent

```typescript
// Record user consent
const consent = await client.recordConsent({
  user_id: "user_123",
  policy_id: "policy_456",
  purposes: ["ml_training", "analytics"],
  data_types: ["chat_messages", "user_profile"],
  retention_period: "1_year",
});

console.log(`Consent recorded with ID: ${consent.consent_id}`);
```

### Retrieving Consent Records

```typescript
// Get a specific consent record
const consent = await client.getConsent("consent_id_123");

// Get all consents for a user
const userConsents = await client.getUserConsents("user_123");

// Check if consent exists for specific purposes
const hasMLConsent = userConsents.some(
  (consent) => consent.purposes.includes("ml_training") && !consent.revoked
);
```

### Revoking Consent

```typescript
// Revoke consent
const revokedConsent = await client.revokeConsent(
  "consent_id_123",
  "user_request"
);

console.log(`Consent revoked at: ${revokedConsent.revoked_at}`);
```

### Consent Modal UI

The SDK provides a customizable consent modal that automatically adapts to applicable privacy regulations.

#### Basic Usage

```typescript
import { ConsentModal } from "@tracebase/sdk";

// Create a modal with options
const modal = new ConsentModal({
  title: "Data Usage Preferences",
  description: "Please select how we can use your data.",
  theme: "light", // or 'dark'
  purposes: [
    {
      id: "ml_training",
      label: "Machine Learning Training",
      description: "Allow us to use your data to improve our AI models.",
    },
    {
      id: "analytics",
      label: "Analytics",
      description: "Allow us to analyze usage patterns to improve our service.",
    },
  ],
  dataTypes: [
    {
      id: "chat_messages",
      label: "Chat Messages",
      description: "The content of your conversations with our AI.",
    },
    {
      id: "user_profile",
      label: "User Profile",
      description: "Your account information and preferences.",
    },
  ],
  retentionPeriods: [
    {
      id: "30_days",
      label: "30 Days",
      description: "Data will be deleted after 30 days.",
    },
    {
      id: "1_year",
      label: "1 Year",
      description: "Data will be kept for 1 year.",
    },
    {
      id: "2_years",
      label: "2 Years",
      description: "Data will be kept for 2 years.",
    },
  ],
});

// Show the modal and wait for user selection
const userSelection = await modal.show();

if (userSelection) {
  // User made selections and clicked Save
  const consent = await client.recordConsent({
    user_id: "user_123",
    policy_id: "policy_456",
    purposes: userSelection.purposes,
    data_types: userSelection.dataTypes,
    retention_period: userSelection.retentionPeriod,
  });
} else {
  // User cancelled or closed the modal
  console.log("User declined to provide consent preferences");
}
```

#### Automatic Regulation Detection

Enable automatic jurisdiction detection and regulation-specific UI adaptation:

```typescript
import { ConsentModal } from "@tracebase/sdk";

const modal = new ConsentModal({
  userId: "user_123",
  policyId: "policy_456",
  purposes: [
    { id: "ml_training", label: "AI Training" },
    { id: "analytics", label: "Analytics" },
  ],
  dataTypes: [{ id: "chat_messages", label: "Chat Messages" }],
  // enable automatic regulation detection
  autoDetectRegulation: true,
  apiUrl: "https://api.tracebase.io",
});

// modal automatically detects user's location and adapts UI
const selection = await modal.show();

// selection includes detected regulation and jurisdiction
console.log("Detected regulation:", selection.regulation); // "GDPR", "CCPA", "LGPD", or "PIPEDA"
console.log("Jurisdiction:", selection.jurisdiction); // "EU", "US", "BR", "CA"
```

#### Manual Regulation Selection

Explicitly specify the regulation to use:

```typescript
// GDPR modal (explicit consent required)
const gdprModal = new ConsentModal({
  regulation: "GDPR",
  title: "Cookie & Data Consent (GDPR)",
  description:
    "We respect your privacy. Please select which data processing purposes you consent to.",
  // GDPR-specific configuration automatically applied
  // - No "Do Not Sell" toggle
  // - Emphasis on explicit consent
  // - Granular purpose selection
});

// CCPA modal (opt-out model)
const ccpaModal = new ConsentModal({
  regulation: "CCPA",
  title: "Your Privacy Rights (CCPA)",
  description:
    "California residents have the right to opt out of the sale of personal information.",
  showDoNotSellToggle: true,
  // CCPA-specific configuration automatically applied
});

// LGPD modal (Brazilian privacy law)
const lgpdModal = new ConsentModal({
  regulation: "LGPD",
  title: "Consentimento de Dados (LGPD)",
  description: "Respeitamos sua privacidade sob a LGPD.",
});

// PIPEDA modal (Canadian privacy law)
const pipedaModal = new ConsentModal({
  regulation: "PIPEDA",
  title: "Privacy Consent (PIPEDA)",
  description:
    "We are committed to protecting your personal information under PIPEDA.",
});
```

### Geolocation Detection

The SDK includes automatic geolocation detection to identify user jurisdiction and recommend applicable regulations.

#### Basic Geolocation Detection

```typescript
import { GeolocationDetector } from "@tracebase/sdk";

const detector = new GeolocationDetector("https://api.tracebase.io");

// detect user's location and recommended regulation
const location = await detector.detect();

console.log("Country:", location.country);
console.log("Jurisdiction:", location.jurisdiction);
console.log("Recommended regulation:", location.regulation_recommended); // "GDPR", "CCPA", etc.
console.log("Confidence:", location.confidence); // "high", "medium", "low"
```

#### Caching and Performance

Geolocation results are automatically cached for 24 hours to minimize API calls:

```typescript
const detector = new GeolocationDetector("https://api.tracebase.io");

// first call - fetches from API
const location1 = await detector.detect();

// subsequent calls - uses cached result
const location2 = await detector.detect(); // returns instantly from cache

// manually clear cache
detector.clearCache();

// force fresh detection bypassing cache
const freshLocation = await detector.refresh();
```

#### Using Geolocation with Consent Recording

```typescript
import { TracebaseClient, GeolocationDetector } from "@tracebase/sdk";

const client = new TracebaseClient({ apiKey: "your_api_key" });
const detector = new GeolocationDetector("https://api.tracebase.io");

// detect user's regulation
const location = await detector.detect();

// record consent with jurisdiction metadata
const consent = await client.recordConsent({
  user_id: "user_123",
  policy_id: "policy_456",
  purposes: ["ml_training"],
  data_types: ["chat_messages"],
  regulation: location.regulation_recommended,
  jurisdiction: location.jurisdiction,
});

console.log(
  `Consent recorded for ${location.regulation_recommended} compliance`
);
```

### Supported Regulations

The SDK supports the following privacy regulations:

- **GDPR (General Data Protection Regulation)**: European Union
  - Requires explicit consent
  - Granular purpose selection
  - Right to withdraw consent
  - DPO contact requirements

- **CCPA/CPRA (California Consumer Privacy Act)**: California, USA
  - Opt-out model for data sales
  - "Do Not Sell My Personal Information" toggle
  - Verified request process
  - Notice at collection

- **LGPD (Lei Geral de Proteção de Dados)**: Brazil
  - Similar to GDPR with Brazilian context
  - DPO designation required
  - Lawful basis tracking
  - Data subject rights

- **PIPEDA (Personal Information Protection and Electronic Documents Act)**: Canada
  - Privacy officer designation
  - Express/implied consent types
  - Meaningful consent requirements
  - Right to access personal information

````

### Verifying Consent

```typescript
// Verify a consent record on the blockchain
const verification = await client.verifyConsent({
  consent_id: "consent_id_123",
  verification_method: "merkle_proof",
});

if (verification.verification_result) {
  console.log("Consent verified on blockchain!");
  console.log(`Transaction ID: ${verification.blockchain_tx_id}`);
} else {
  console.error("Consent verification failed");
}
````

## API Reference

### TracebaseClient

#### Constructor Options

```typescript
interface ApiConfig {
  apiKey: string; // Your Tracebase API key
  baseUrl?: string; // Optional API base URL override
  offlineQueue?: boolean; // Enable offline queue (default: true)
  retries?: number; // Number of retries for failed requests
}
```

#### Methods

- **recordConsent(consentRequest: ConsentRequest): Promise<ConsentRecord>**  
  Record a new consent for a user.

- **getConsent(consentId: string): Promise<ConsentRecord>**  
  Retrieve a specific consent record by ID.

- **getUserConsents(userId: string): Promise<ConsentRecord[]>**  
  Get all consent records for a specific user.

- **revokeConsent(consentId: string, reason: string): Promise<ConsentRecord>**  
  Revoke a previously granted consent.

- **getPolicy(policyId: string): Promise<ConsentPolicy>**  
  Retrieve a consent policy by ID.

- **listPolicies(): Promise<ConsentPolicy[]>**  
  List all active consent policies.

- **verifyConsent(request: VerificationRequest): Promise<VerificationResponse>**  
  Verify a consent record on the blockchain.

- **getQueueLength(): Promise<number>**  
  Get the number of consent records in the offline queue.

- **clearQueue(): Promise<void>**  
  Clear all records in the offline queue.

### ConsentModal

#### Constructor Options

```typescript
interface ConsentModalOptions {
  title?: string; // Modal title
  description?: string; // Description text
  theme?: "light" | "dark"; // Color theme
  position?: "center" | "top"; // Modal position
  showCloseButton?: boolean; // Show close button in header
  animation?: boolean; // Enable animations
  containerSelector?: string; // DOM selector for modal container
  customClass?: string; // Custom CSS class
  purposes?: ConsentOption[]; // Available purposes
  dataTypes?: ConsentOption[]; // Available data types
  retentionPeriods?: ConsentOption[]; // Retention period options
}

interface ConsentOption {
  id: string; // Unique identifier
  label?: string; // Display label
  description?: string; // Description text
  required?: boolean; // If option is required
}
```

#### Methods

- **show(): Promise<ConsentSelection | null>**  
  Show the modal and return a promise that resolves with the user's selections or null if cancelled.

- **hide(): void**  
  Hide the modal.

## Examples

Check out the examples directory for implementation samples:

- `basic-example.html` - Simple initialization and consent recording
- `advanced-example.html` - More complex usage with multiple features
- `react-example.jsx` - Integration with React applications
- `verification-example.html` - Complete example of consent verification workflow

## Browser Support

The SDK supports all modern browsers:

- Chrome, Firefox, Safari, Edge (latest 2 versions)
- IE11 with appropriate polyfills

## Development

To build the SDK locally:

```bash
git clone https://github.com/yourusername/tracebase-sdk.git
cd tracebase-sdk
npm install
npm run build
```

To run tests:

```bash
npm test
```

## License

MIT
