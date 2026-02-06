# @tracebase/sdk

Headless AI compliance SDK for blockchain-verified consent management on
[Midnight Network](https://midnight.network/).

## Features

- **Headless / server-side** — runs in Node.js, CI pipelines, or backend services
- **Direct blockchain interaction** — anchors consent & dataset proofs to Midnight
- **Batch anchoring** — Merkle-tree batching for efficient on-chain storage
- **Dataset verification** — ZK-proven compliance scoring (GDPR, CCPA, LGPD, PIPEDA)
- **Mock mode** — full unit/integration testing without Docker or chain access
- **Cross-language compatible** — hashing & Merkle trees match the Python backend exactly
- **Browser SDK** — client-side consent modal & geolocation (legacy, `@tracebase/sdk/browser`)

## Quick Start

```bash
npm install @tracebase/sdk
```

### Mock Mode (no infrastructure needed)

```typescript
import { Tracebase } from "@tracebase/sdk";

const tb = await Tracebase.init({
  seed: "any-test-seed",
  network: "testnet",
  mock: true,
});

// Record consent
const consent = await tb.recordConsent({
  userId: "user-123",
  policyId: "policy-456",
  purposes: ["ml_training", "analytics"],
  dataTypes: ["text", "images"],
  retentionPeriod: "2y",
});
console.log(consent.consentId); // UUID
console.log(consent.proofHash); // 0x-prefixed SHA-256
console.log(consent.txId);      // mock-tx-00000001

// Verify dataset compliance
const result = await tb.verifyData(
  {
    datasetHash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    score: 92,
    complianceType: "GDPR",
  },
  70, // threshold
);
console.log(result.status); // 'verified'

// Batch anchoring
const batch = tb.createBatch();
batch.addHash(consent.proofHash);
batch.addHash("0xdeadbeef1234567890abcdef1234567890abcdef1234567890abcdef12345678");
const batchResult = await batch.submit(tb.txContext);
console.log(batchResult.merkleRoot);

await tb.shutdown();
```

### Real Mode (Midnight testnet)

Requires a running proof server (Docker) and a funded Midnight wallet seed.

```typescript
import { Tracebase } from "@tracebase/sdk";

const tb = await Tracebase.init({
  seed: process.env.MIDNIGHT_SEED!, // 32-byte hex
  network: "testnet",
  proofServer: { mode: "docker", port: 6300 },
});

// Same API — transactions go to real blockchain
const consent = await tb.recordConsent({
  userId: "user-123",
  policyId: "policy-456",
  purposes: ["ml_training"],
  dataTypes: ["text"],
});

await tb.shutdown(); // Stops proof server container and closes wallet
```

---

## API Reference

### `Tracebase.init(config): Promise<Tracebase>`

| Config Field       | Type    | Required | Default      | Description                          |
| ------------------ | ------- | -------- | ------------ | ------------------------------------ |
| `seed`             | string  | Yes*     | —            | Wallet seed (hex). *Optional in mock |
| `network`          | string  | Yes      | —            | `'testnet'` or `'mainnet'`           |
| `mock`             | boolean | No       | `false`      | Use mock providers (no Docker/chain) |
| `proofServer`      | object  | No       | docker:6300  | Proof server configuration           |
| `contractAddress`  | string  | No       | —            | Override default contract address    |
| `logLevel`         | string  | No       | `'info'`     | `'debug'│'info'│'warn'│'error'`      |

### Consent Methods

```typescript
// Record a single consent (anchored on-chain)
tb.recordConsent(data: ConsentData): Promise<ConsentResult>

// Revoke by user + purpose
tb.revokeConsent(userId: string, purposeId: string, reason?: string): Promise<RevokeResult>

// Revoke multiple purposes at once
tb.revokeUserConsents(userId: string, purposeIds: string[], reason?: string): Promise<RevokeResult[]>

// Record many consents as a Merkle batch
tb.recordConsentBatch(consents: ConsentData[], batchConfig?: BatchConfig): Promise<{ batchResult: BatchResult; consents: ConsentResult[] }>
```

### Dataset Verification

```typescript
// ZK-proven compliance scoring
tb.verifyData(scanResult: ScanResult, threshold: number): Promise<VerifyResult>
```

- `ScanResult` requires `datasetHash`, `score` (0-100), and `complianceType` (`'GDPR'│'CCPA'│'LGPD'│'PIPEDA'`).
- `threshold` is the minimum passing score.

### Batch Anchoring

```typescript
const batch = tb.createBatch({ maxSize: 500 }); // default 1000
batch.addHash(hash);          // 0x-prefixed or raw hex
batch.addConsent(consentData); // hashes internally
batch.getMerkleRoot();         // 0x-prefixed Merkle root

const result = await batch.submit(tb.txContext);
// result.merkleRoot, result.txId, result.batchSize
```

### Lifecycle

```typescript
await tb.shutdown(); // Close wallet, stop proof server, clean up
```

### Accessor

```typescript
tb.txContext; // { callTx, wallet, provider } — for direct batch/verify usage
```

---

## Exported Utilities

```typescript
import {
  // Core
  Tracebase,
  ConsentBatch,
  ConsentManager,
  verifyData,

  // Crypto
  MerkleTree,
  generateProofHash,
  sha256,
  normalizeHash,

  // Infrastructure
  HeadlessWallet,
  ProofServer,
  DockerManager,

  // Mock
  MockBlockchainProvider,
  MockWallet,
  MockProofServer,

  // Utilities
  Logger,
  retry,
} from "@tracebase/sdk";
```

---

## Architecture

```
Tracebase.init(config)
    │
    ├── ProofServer (docker / binary / remote)
    │       └── localhost:6300
    │
    ├── HeadlessWallet (seed → Midnight wallet)
    │       └── nonce-locked transaction serialization
    │
    ├── ConsentManager
    │       ├── recordConsent()  → anchorConsent circuit
    │       ├── revokeConsent()  → revoke_consent circuit
    │       └── recordConsentBatch() → ConsentBatch → anchorBatch circuit
    │
    └── verifyData() → verifyDataset circuit
```

### ComplianceRegistry Smart Contract (8 circuits)

| Circuit           | Purpose                                |
| ----------------- | -------------------------------------- |
| `record_consent`  | Record consent record (legacy)         |
| `revoke_consent`  | Revoke consent by user+purpose         |
| `update_policy`   | Update consent policy version          |
| `verify_consent`  | Verify a consent proof                 |
| `anchorConsent`   | Anchor single consent hash             |
| `anchorBatch`     | Anchor Merkle root of consent batch    |
| `verifyDataset`   | ZK-verify dataset compliance score     |
| `batch_anchor`    | Legacy batch commitment anchoring      |

---

## Testing

```bash
# All SDK tests
npm test

# Headless tests only (Node.js — fast, no DOM)
npm run test:headless

# Browser tests only (jsdom)
npm run test:browser
```

**92 headless tests** across 6 suites:

| Suite               | Tests | Description                              |
| ------------------- | ----- | ---------------------------------------- |
| Merkle tree         | 24    | Port of Python CustomMerkleTools + cross-language vectors |
| Hash utilities      | 15    | SHA-256 + proof hash + cross-language vectors |
| ConsentBatch        | 14    | Batch lifecycle, Merkle root, submit     |
| verifyData pipeline | 13    | 6-stage pipeline, input validation       |
| ConsentManager      | 14    | Record/revoke/batch consent              |
| Integration (mock)  | 9     | Full lifecycle: init → verify → consent → batch → shutdown |

---

## Browser SDK (legacy)

The original client-side SDK is still available at the `./browser` export path:

```typescript
import { TracebaseClient, ConsentModal, GeolocationDetector } from "@tracebase/sdk/browser";
```

This includes the consent modal UI, geolocation-based regulation detection, and
offline queue. See the browser SDK source at `src/browser.ts` for details.
