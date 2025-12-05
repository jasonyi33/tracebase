# Tracebase SDK - Architecture & Integration Diagrams

## 1. SDK Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    TRACEBASE SDK (0.1.0)                        │
│                   @tracebase/sdk (NPM Package)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Public Singleton API (index.ts)             │  │
│  │  - Tracebase.init(config)                               │  │
│  │  - Tracebase.showModal(options)                         │  │
│  │  - Tracebase.recordConsent(request)                     │  │
│  │  - Tracebase.revokeConsent(consentId, reason)           │  │
│  │  - Tracebase.revokeUserConsents(userId, reason)         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            ↓                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Core Components                            │  │
│  │                                                          │  │
│  │  ┌─────────────────┐  ┌──────────────┐  ┌────────────┐ │  │
│  │  │ TracebaseClient │  │ ConsentModal │  │ OfflineQ   │ │  │
│  │  │                 │  │              │  │            │ │  │
│  │  │ - recordConsent │  │ - show()     │  │ - queue()  │ │  │
│  │  │ - getConsent    │  │ - hide()     │  │ - process()│ │  │
│  │  │ - getUserConsent│ │ - theme()    │  │ - retry()  │ │  │
│  │  │ - revokeConsent │  │ - animate()  │  │            │ │  │
│  │  │ - verifyConsent │  │ - validate() │  │            │ │  │
│  │  │ - listPolicies  │  │              │  │            │ │  │
│  │  └─────────────────┘  └──────────────┘  └────────────┘ │  │
│  │                                                          │  │
│  │  ┌──────────────────────┐  ┌─────────────────────────┐ │  │
│  │  │ GeolocationDetector  │  │ Modal Templates         │ │  │
│  │  │                      │  │                         │ │  │
│  │  │ - detect()           │  │ - GDPR template         │ │  │
│  │  │ - cache (24hr)       │  │ - CCPA template         │ │  │
│  │  │ - clearCache()       │  │ - LGPD template         │ │  │
│  │  │                      │  │ - PIPEDA template       │ │  │
│  │  └──────────────────────┘  │ - Custom overrides      │ │  │
│  │                             └─────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            ↓                                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Utilities & Infrastructure                    │  │
│  │                                                          │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐   │  │
│  │  │  Types       │  │  Logger      │  │  Modal CSS  │   │  │
│  │  │              │  │              │  │             │   │  │
│  │  │ ConsentRecord│  │ log()        │  │ - themes    │   │  │
│  │  │ ConsentReq   │  │ warn()       │  │ - animations│   │  │
│  │  │ ApiConfig    │  │ error()      │  │ - responsive│   │  │
│  │  │ QueuedConsent│  │ debug()      │  │             │   │  │
│  │  └──────────────┘  └──────────────┘  └─────────────┘   │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                   External Dependencies                         │
│  - axios (HTTP requests)                                       │
│  - idb (IndexedDB wrapper)                                     │
│  - uuid (ID generation)                                        │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Data Flow: Recording Consent

```
┌─────────────┐
│   Browser   │
│  (User App) │
└──────┬──────┘
       │
       ↓
┌──────────────────────────────────┐
│    Tracebase SDK                 │
│                                  │
│  1. User clicks "Manage Consent" │
│                                  │
│  2. ConsentModal.show()          │
│     ├─ GeolocationDetector       │
│     │  └─ Fetch /geolocation/    │
│     │     Detect jurisdiction    │
│     │                            │
│     └─ Render UI                 │
│        (GDPR/CCPA/LGPD/PIPEDA)   │
│                                  │
│  3. User selects preferences     │
│                                  │
│  4. Form validation              │
│                                  │
│  5. TracebaseClient.recordConsent│
└──────────────┬───────────────────┘
               │
               ├─ Online?
               │
     ┌─────────┴──────────┐
     ↓                    ↓
   YES                   NO
     │                    │
     ↓                    ↓
  ┌──────────────┐   ┌──────────────────┐
  │ POST /consents│   │ Add to OfflineQ  │
  │ (HTTP)        │   │ (IndexedDB)      │
  │               │   │                  │
  │ + API Key     │   │ Wait for online  │
  │ + Consent     │   │ Auto-retry       │
  │   data        │   │ Exponential      │
  │               │   │ backoff          │
  └──────┬────────┘   └────────┬─────────┘
         │                     │
         ↓                     ↓
  ┌────────────────────────────────────┐
  │  Tracebase Backend API             │
  │  /v1/consents (POST)               │
  │                                    │
  │  ├─ Validate request               │
  │  ├─ Hash user_id (privacy)         │
  │  ├─ Create consent record          │
  │  ├─ Store in database              │
  │  └─ Queue for blockchain anchor    │
  └──────┬─────────────────────────────┘
         │
         ↓
  ┌────────────────────────────────────┐
  │  Response                          │
  │  {                                 │
  │    consent_id: "uuid",             │
  │    status: "pending_anchor",       │
  │    created_at: "ISO timestamp",    │
  │    proof_url: "/proof/{id}"        │
  │  }                                 │
  └──────┬─────────────────────────────┘
         │
         ↓
  ┌────────────────────────────────────┐
  │  Blockchain Batch Processing       │
  │  (Background job, ~1 min)          │
  │                                    │
  │  ├─ Collect pending consents       │
  │  ├─ Build Merkle tree              │
  │  ├─ Anchor root to Midnight        │
  │  ├─ Store Merkle proofs            │
  │  └─ Update status → "anchored"     │
  └──────┬─────────────────────────────┘
         │
         ↓
  ┌────────────────────────────────────┐
  │  Public Verification Available     │
  │  https://tracebase.io/proof/       │
  │    {consent_id}                    │
  │                                    │
  │  Shows:                            │
  │  - User ID Hash                    │
  │  - Purposes                        │
  │  - Data Types                      │
  │  - Blockchain TX                   │
  │  - Merkle Proof                    │
  └────────────────────────────────────┘
```

## 3. Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Application Layer                        │
│                    (Company's Website/App)                      │
└────────┬────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│                      Tracebase SDK Layer                        │
│                                                                 │
│         ┌────────────────────────────────────────────┐          │
│         │      Singleton (Tracebase Instance)        │          │
│         │  • Global state management                 │          │
│         │  • Client initialization                   │          │
│         │  • Modal coordination                      │          │
│         └──────────────┬─────────────────────────────┘          │
│                        │                                        │
│         ┌──────────────┼──────────────┬─────────────┐           │
│         ↓              ↓              ↓             ↓           │
│    ┌─────────┐ ┌────────────┐ ┌──────────┐ ┌───────────┐       │
│    │ Client  │ │ Modal      │ │ Queue    │ │ Geoloc.   │       │
│    │         │ │            │ │          │ │           │       │
│    │ HTTP    │ │ UI/UX      │ │ IndexedDB│ │ Cache     │       │
│    │ Retry   │ │ Validation │ │ Offline  │ │ Detection │       │
│    │ Error   │ │ Events     │ │ Process  │ │           │       │
│    │ Handling│ │            │ │ Retry    │ │           │       │
│    └────┬────┘ └──────┬─────┘ └────┬─────┘ └─────┬─────┘       │
│         │             │            │             │             │
│         │        ┌────┴────┐       │             │             │
│         │        ↓         ↓       │             │             │
│         │    ┌──────────────────┐  │             │             │
│         │    │ Modal Templates  │  │             │             │
│         │    │ (GDPR/CCPA/...)  │  │             │             │
│         │    └──────────────────┘  │             │             │
│         │                          │             │             │
│         └──────────┬───────────────┴─────────────┘             │
│                    │ Event-driven                              │
│                    │ communication                             │
│         ┌──────────┴──────────────────────────┐                │
│         │   Shared Services                   │                │
│         │ • Logger                            │                │
│         │ • Type definitions                  │                │
│         │ • Validation utilities              │                │
│         └─────────────────────────────────────┘                │
│                                                                 │
└────────┬────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│              Browser APIs & Storage                             │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  IndexedDB   │  │  localStorage│  │  Fetch API  │          │
│  │  (Queuing)   │  │  (Caching)   │  │  (HTTP)     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                 │
└────────┬────────────────────────────────────────────────────────┘
         │
         ↓
┌─────────────────────────────────────────────────────────────────┐
│           Tracebase Backend (API)                               │
│                                                                 │
│  POST /v1/consents            - Record consent                 │
│  GET  /v1/consents/{id}       - Retrieve single consent        │
│  GET  /v1/consents/user/{id}  - Get user's consents           │
│  POST /v1/consents/{id}/revoke - Revoke single consent        │
│  POST /v1/consents/batch-revoke - Batch revoke               │
│  POST /v1/verify              - Verify on blockchain          │
│  GET  /v1/geolocation/detect  - Detect jurisdiction           │
│  GET  /v1/policies            - List policies                 │
│                                                                 │
└────────┬────────────────────────────────────────────────────────┘
         │
         ├─ Database (PostgreSQL)
         ├─ Cache (Redis)
         └─ Blockchain Interface (Midnight)
```

## 4. Modal Rendering Flow

```
User navigates to
consent page
        │
        ↓
────────────────────────────────────
    Tracebase.showModal() called
────────────────────────────────────
        │
        ├─ regulationType specified?
        │  └─ NO: Detect via geolocation
        │     │
        │     ↓
        │  GeolocationDetector.detect()
        │     │
        │     ├─ Check localStorage cache
        │     │  └─ Valid (< 24hr)?
        │     │     ├─ YES → Use cached
        │     │     └─ NO → Fetch from API
        │     │
        │     └─ Return jurisdiction
        │        (GDPR/CCPA/LGPD/PIPEDA)
        │
        ↓
────────────────────────────────────
    getModalTemplate(regulationType)
────────────────────────────────────
        │
        ├─ GDPR?
        │  └─ Consent-based UI
        │     • Legal basis notice
        │     • Granular toggles
        │     • Data rights link
        │     • "Accept Selected" button
        │
        ├─ CCPA?
        │  └─ Notice-based UI
        │     • Do Not Sell toggle
        │     • GPC notice
        │     • No individual toggles
        │     • "Acknowledge" button
        │
        ├─ LGPD?
        │  └─ Portuguese UI
        │     • Consent-based (like GDPR)
        │     • Portuguese language
        │     • LGPD legal basis
        │
        ├─ PIPEDA?
        │  └─ Canadian UI
        │     • PIPEDA principles
        │     • Data subject rights
        │     • "I Consent" button
        │
        └─ DEFAULT?
           └─ Generic UI
              • Standard text
              • Accept/Decline buttons
        │
        ↓
────────────────────────────────────
    ConsentModal.createModal()
────────────────────────────────────
        │
        ├─ Create overlay (dark background)
        ├─ Create modal container (white/dark)
        ├─ Add header
        │  ├─ Logo (if provided)
        │  ├─ Title
        │  └─ Close button
        │
        ├─ Add content
        │  ├─ Description text
        │  ├─ Legal notice (if regulation-specific)
        │  ├─ Privacy policy link
        │  │
        │  ├─ Purposes section
        │  │  ├─ GDPR/LGPD/PIPEDA: Checkboxes (granular)
        │  │  └─ CCPA: Informational list
        │  │
        │  ├─ Data types section
        │  │  └─ Checkboxes
        │  │
        │  ├─ Retention period section
        │  │  └─ Radio buttons
        │  │
        │  ├─ Do Not Sell section (CCPA only)
        │  │  └─ Checkbox
        │  │
        │  └─ GPC notice (CCPA, if enabled)
        │
        ├─ Add footer
        │  ├─ Cancel button
        │  └─ Save/Accept button
        │
        ├─ Insert into DOM
        ├─ Inject CSS styles
        └─ Animate in (if enabled)
        │
        ↓
────────────────────────────────────
    Modal visible, waiting for
    user interaction
────────────────────────────────────
        │
        ├─ User clicks checkbox/radio → Update form
        ├─ User clicks close/cancel → Hide modal, return null
        └─ User clicks save/accept → Form submit
                │
                ↓
────────────────────────────────────
    Form validation
────────────────────────────────────
        │
        ├─ Check required fields
        ├─ Validate selections
        └─ Build ConsentSelection object
        │
        ↓
────────────────────────────────────
    Modal.hide() + Callback
────────────────────────────────────
        │
        ├─ Add closing animation
        ├─ Remove from DOM after animation
        └─ Resolve promise with selection
        │
        ↓
    Return to caller with
    ConsentSelection or null
```

## 5. Offline Queue Processing

```
┌─────────────────────────────────────────────────┐
│  User Records Consent while OFFLINE             │
└────────────┬────────────────────────────────────┘
             │
             ↓
┌──────────────────────────────────┐
│ client.recordConsent() called     │
│ navigator.onLine = false          │
└────────────┬─────────────────────┘
             │
             ↓
┌──────────────────────────────────┐
│ API call attempt fails            │
│ (Network error)                   │
└────────────┬─────────────────────┘
             │
             ↓
┌──────────────────────────────────────────────┐
│ OfflineQueue.addToQueue(consent)             │
│                                              │
│ ├─ Check queue size (max 100)                │
│ ├─ If full: remove oldest item               │
│ ├─ Add to IndexedDB store                    │
│ ├─ Start processing (scheduled)              │
│ └─ Return temporary ConsentResponse          │
└────────────┬─────────────────────────────────┘
             │
             ↓
  ┌──────────────────────────────────┐
  │ Browser comes ONLINE             │
  │ 'online' event triggered         │
  └──────────┬───────────────────────┘
             │
             ↓
  ┌──────────────────────────────────────────┐
  │ OfflineQueue.handleOnline()              │
  │ ├─ Check queue length                    │
  │ ├─ If items > 0: startProcessingQueue()  │
  │ └─ Schedule processing every 60s         │
  └──────────┬───────────────────────────────┘
             │
             ↓
  ┌──────────────────────────────────────────┐
  │ OfflineQueue.processQueue()              │
  │                                          │
  │ For each queued consent (oldest first):  │
  │   ├─ Check retry count                   │
  │   │  └─ Max 5 retries                    │
  │   │                                      │
  │   ├─ Check backoff (exponential)         │
  │   │  └─ 2^retry * 1000ms                 │
  │   │     (1s, 2s, 4s, 8s, 16s)            │
  │   │                                      │
  │   ├─ Call processConsent()               │
  │   │                                      │
  │   ├─ Success?                            │
  │   │  └─ YES: Remove from queue           │
  │   │         Emit 'tracebase:consent:    │
  │   │          processed' event            │
  │   │                                      │
  │   └─ Failure?                            │
  │      ├─ Increment retry count            │
  │      ├─ Update lastRetryTimestamp        │
  │      ├─ Log error                        │
  │      └─ Wait for next interval           │
  └──────────┬───────────────────────────────┘
             │
             ↓
  ┌──────────────────────────────────────────┐
  │ Consent Successfully Synced              │
  │                                          │
  │ ├─ API POST /consents (with queuedId)    │
  │ ├─ Receive consent_id from server        │
  │ ├─ Update local mapping                  │
  │ ├─ Emit success event                    │
  │ └─ Remove from IndexedDB                 │
  └──────────┬───────────────────────────────┘
             │
             ↓
  Consent now anchored to blockchain
  Proof URL available for user
```

## 6. Regulation-Specific UI Comparison

```
┌─────────────────────────────────────────────────────────────────┐
│                    MODAL COMPARISON                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  GDPR (EU)                  CCPA (US-CA)                        │
│  ───────────────────────    ─────────────────────              │
│  ✓ Explicit Consent         ✗ Notice-Based                     │
│  ✓ Granular Purpose Toggle  ✓ Informational List               │
│  ✓ Withdraw Anytime         ✓ Opt-Out (Do Not Sell)           │
│  ✓ Legal Basis Notice       ✓ GPC Support                      │
│  ✓ Data Subject Rights      ✗ No Legal Notice                  │
│  ✓ "Accept Selected" Button ✓ "Acknowledge" Button            │
│                                                                 │
│  LGPD (Brazil)              PIPEDA (Canada)                     │
│  ───────────────────────    ─────────────────────              │
│  ✓ Portuguese Language      ✓ English Language                 │
│  ✓ Consent-Based            ✓ Consent-Based                    │
│  ✓ Granular Toggles         ✓ Fair Info Principles             │
│  ✓ LGPD Legal Basis         ✓ PIPEDA Rights Link               │
│  ✓ Data Subject Rights      ✓ Data Subject Rights              │
│  ✓ "Aceitar/Recusar"        ✓ "I Consent"                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│              PURPOSES RENDERING COMPARISON                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  GDPR/LGPD/PIPEDA (Consent-Based):                             │
│  ════════════════════════════════════════════                  │
│  Purposes (choose which you consent to):                        │
│  ☑ Machine Learning Training                                   │
│    Allow us to train our AI models                             │
│  ☐ Analytics                                                   │
│    Allow us to analyze usage patterns                          │
│  ☑ Product Improvement                                         │
│    Allow us to improve our products                            │
│                                                                 │
│  User ACTIVELY SELECTS what they want to consent to            │
│  Only selected items are recorded in consent                   │
│                                                                 │
│  ───────────────────────────────────────────────────────────  │
│                                                                 │
│  CCPA (Notice-Based):                                          │
│  ═══════════════════                                           │
│  How We Use Your Information:                                  │
│  • Machine Learning Training                                   │
│    We use your data to train our AI models                    │
│  • Analytics                                                   │
│    We analyze usage patterns to improve services              │
│  • Product Improvement                                         │
│    We improve our products based on your data                 │
│                                                                 │
│  User CANNOT TOGGLE individual purposes                        │
│  Just acknowledges the notice                                  │
│  Only "Do Not Sell" can be opted out of                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 7. State Management Flow

```
┌────────────────────────────────────────────────────┐
│  SDK Initialization State                          │
├────────────────────────────────────────────────────┤
│                                                    │
│  Tracebase.init(config)                           │
│  ├─ Store config in closure                       │
│  ├─ Initialize TracebaseClient                    │
│  │  ├─ Set up axios instance                      │
│  │  ├─ Configure headers                          │
│  │  └─ Initialize OfflineQueue                    │
│  │     ├─ Open IndexedDB                          │
│  │     └─ Attach event listeners                  │
│  ├─ Return ready singleton                        │
│  └─ Ready for use                                 │
│                                                    │
│  STATE: Ready                                      │
│         └─ client initialized                     │
│            config stored                          │
│            queue ready                            │
│            listeners attached                     │
│                                                    │
└────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────┐
│  Modal Display State                               │
├────────────────────────────────────────────────────┤
│                                                    │
│  showModal(options)                               │
│  ├─ Detect geolocation (if needed)                │
│  ├─ Select template based on regulation           │
│  ├─ Create modal DOM                              │
│  ├─ Render to page                                │
│  └─ Wait for user interaction                     │
│                                                    │
│  STATE: Modal visible                             │
│         └─ DOM mounted                            │
│            event listeners active                 │
│            waiting for user input                 │
│                                                    │
└────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────┐
│  User Selection State                              │
├────────────────────────────────────────────────────┤
│                                                    │
│  User makes selections:                           │
│  ├─ Toggle purposes (checked state)               │
│  ├─ Toggle data types (checked state)             │
│  ├─ Select retention period (radio checked)       │
│  ├─ Toggle Do Not Sell (if CCPA)                  │
│  └─ Form state accumulates selections             │
│                                                    │
│  STATE: Form incomplete/complete                  │
│         └─ Input state tracking                   │
│            validation state                       │
│                                                    │
└────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────┐
│  Form Submission State                             │
├────────────────────────────────────────────────────┤
│                                                    │
│  Form submit:                                      │
│  ├─ Gather all selected values                    │
│  ├─ Validate (all required fields)                │
│  ├─ Create ConsentSelection object                │
│  └─ Trigger callback                              │
│                                                    │
│  STATE: Modal closing                             │
│         └─ Animation in progress                  │
│            callback scheduled                     │
│                                                    │
└────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────┐
│  Consent Recording State                           │
├────────────────────────────────────────────────────┤
│                                                    │
│  recordConsent(selection)                         │
│  ├─ Online?                                       │
│  │  ├─ YES: POST to API                           │
│  │  │       └─ Await response                     │
│  │  │          Create ConsentResponse             │
│  │  └─ NO: Add to OfflineQueue                    │
│  │         Create temporary response              │
│  └─ Return consent record                         │
│                                                    │
│  STATE: Consent recorded                          │
│         └─ API or queue                           │
│            Temporary consentId assigned           │
│            Proof URL generated                    │
│                                                    │
└────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────┐
│  Blockchain Anchoring State                        │
├────────────────────────────────────────────────────┤
│                                                    │
│  Backend processing (async):                      │
│  ├─ Batch collection job runs                     │
│  ├─ Merkle tree building                          │
│  ├─ Root anchor to Midnight                       │
│  ├─ Merkle proofs stored                          │
│  └─ Status updated to "anchored"                  │
│                                                    │
│  STATE: Anchored                                  │
│         └─ blockchain_tx_id available             │
│            merkle_path stored                     │
│            proof verifiable at public URL         │
│                                                    │
└────────────────────────────────────────────────────┘
```

## 8. Directory Structure

```
sdk/
├── src/
│   ├── index.ts                 # Main entry point (singleton)
│   ├── client.ts                # TracebaseClient class
│   ├── modal.ts                 # ConsentModal class
│   ├── queue.ts                 # OfflineQueue class (IndexedDB)
│   ├── geolocation.ts           # GeolocationDetector class
│   ├── modal-templates.ts       # Regulation-specific templates
│   ├── types.ts                 # TypeScript interfaces
│   ├── logger.ts                # Logging utility
│   ├── modal.css                # Modal styling
│   │
│   ├── client.test.ts           # Unit tests for client
│   ├── modal.test.ts            # Unit tests for modal
│   ├── queue.test.ts            # Unit tests for queue
│   ├── logger.test.ts           # Unit tests for logger
│   │
│   └── __tests__/
│       └── sdk-multi-regulation.test.ts  # Integration tests
│
├── examples/
│   ├── basic-example.html       # Basic usage example
│   ├── advanced-example.html    # Advanced features
│   ├── react-example.jsx        # React integration
│   └── verification-example.html # Consent verification
│
├── dist/                        # Build output
│   ├── index.js                 # CommonJS
│   ├── index.mjs                # ES Module
│   ├── index.umd.js             # UMD (browser global)
│   ├── index.d.ts               # TypeScript definitions
│   └── tracebase-sdk.css        # Compiled CSS
│
├── demo.html                    # Interactive demo
├── demo2.html                   # Secondary demo
├── package.json                 # NPM package metadata
├── tsconfig.json                # TypeScript configuration
├── rollup.config.js             # Bundler configuration
├── jest.config.js               # Test configuration
├── jest.setup.js                # Test setup
├── .eslintrc.js                 # Linter configuration
├── index.d.ts                   # Type definitions export
└── README.md                    # Documentation
```

## 9. Build & Distribution

```
┌──────────────────────────────────┐
│  Source Code                     │
│  (TypeScript + CSS)              │
└────────────┬─────────────────────┘
             │
             ↓
┌──────────────────────────────────────────────────────┐
│  Build Process (Rollup)                              │
│                                                      │
│  ├─ TypeScript compilation                          │
│  ├─ CSS processing & extraction                     │
│  ├─ Multiple output formats:                        │
│  │  ├─ CommonJS (index.js)                          │
│  │  ├─ ES Module (index.mjs, index.min.mjs)        │
│  │  ├─ UMD (index.umd.js, index.umd.min.js)        │
│  │  └─ Type definitions (index.d.ts)                │
│  └─ Optional minification (Terser)                  │
└────────────┬─────────────────────────────────────────┘
             │
             ↓
┌──────────────────────────────────────────────────────┐
│  Distribution Targets                                │
│                                                      │
│  1. NPM Package                                      │
│     npm install @tracebase/sdk                      │
│     └─ Automatic format detection                   │
│        └─ CommonJS for Node.js                      │
│        └─ ES Module for bundlers (Webpack, Vite)    │
│                                                      │
│  2. CDN (unpkg, jsdelivr, etc.)                     │
│     <script src="https://cdn.tracebase.io/...">     │
│     └─ UMD format                                   │
│     └─ Global.TracebaseSDK                          │
│                                                      │
│  3. Direct Script Tag                               │
│     <script src="./tracebase-sdk.min.js"></script>  │
│     └─ UMD format with dependencies bundled         │
│                                                      │
└──────────────────────────────────────────────────────┘
             │
             ↓
┌──────────────────────────────────────────────────────┐
│  End User Integration                                │
│                                                      │
│  ├─ Webpack/Vite project                            │
│  │  └─ import { TracebaseClient } from '@tracebase'│
│  │                                                  │
│  ├─ Node.js backend                                 │
│  │  └─ const { TracebaseClient } = require('...')  │
│  │                                                  │
│  ├─ Plain HTML/JS                                   │
│  │  └─ <script src="tracebase-sdk.umd.min.js"></...│
│  │     <script>Tracebase.init(...)</script>         │
│  │                                                  │
│  └─ TypeScript projects                             │
│     └─ Full type definitions included               │
│                                                      │
└──────────────────────────────────────────────────────┘
```

This comprehensive diagram set provides visual representations of the SDK's architecture, data flows, component interactions, and various operational scenarios.
