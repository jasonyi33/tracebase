# Dev1 Implementation Plan: Headless AI Compliance Suite

**Owner:** Dev1 (Smart Contract + SDK Agent)
**Timeline:** 8 weeks
**Last Updated:** 2025-02-06

---

## Table of Contents

1. [Current State Analysis](#current-state-analysis)
2. [Architecture Overview](#architecture-overview)
3. [Task 1: Evolve ComplianceRegistry Smart Contract](#task-1-evolve-complianceregistry-smart-contract-week-1-2)
4. [Task 2: SDK Infrastructure Management](#task-2-sdk-infrastructure-management-week-3-4)
5. [Task 3: Headless Wallet Implementation](#task-3-headless-wallet-implementation-week-4-5)
6. [Task 4: Core Proving Workflow](#task-4-core-proving-workflow-week-5-6)
7. [Task 5: Consent Methods](#task-5-consent-methods-week-6-7)
8. [Task 6: Mock Mode and SDK Testing](#task-6-mock-mode-and-sdk-testing-week-7-8)
9. [Task 7: SDK Documentation and Examples](#task-7-sdk-documentation-and-examples-week-8)
10. [End-to-End Verification](#end-to-end-verification)

---

## Current State Analysis

### What Exists Today

#### Smart Contract (`contracts/ConsentManager.compact`)
- **Language:** Compact v0.17 (pragma language_version 0.17)
- **Deployed to:** `testnet-02` at address `020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9`
- **Ledger state:**
  - `nonce: Counter` -- state-change counter
  - `owner_id: Uint<32>` -- contract owner
  - `consent_records: Map<Uint<32>, Bytes<32>>` -- user ID to consent commitment
  - `policy_versions: Map<Uint<32>, Bytes<32>>` -- policy ID to policy commitment
  - `user_consents: Map<Uint<32>, Map<Uint<32>, Boolean>>` -- user to purpose to status
- **Circuits:**
  - `record_consent(user_id, consent_data_commitment)` -- stores consent commitment
  - `revoke_consent(user_id, purpose_id)` -- revokes consent for a purpose
  - `update_policy(policy_id, policy_data_commitment)` -- stores policy commitment
  - `verify_consent(user_id, purpose_id, consent_proof)` -- asserts consent is active
  - `batch_anchor(batch_commitment)` -- records batch commitment (increments nonce only)
- **Witness functions:** `generate_consent_commitment`, `generate_policy_commitment`, `generate_consent_proof`, `validate_consent_data`
- **Compiled artifacts:** `managed/ConsentManager/` contains `index.cjs`, `contract/index.cjs`, zkir files (`.zkir` + `.bzkir` for each circuit), and prover/verifier keys for all 5 circuits
- **Known limitations:**
  - `batch_anchor` does not store the commitment on-chain (only increments nonce)
  - No `complianceType` or `status` fields on dataset entries
  - No threshold-based dataset verification circuit
  - Owner-only guards commented out (`caller_id()` unavailable in Compact 0.16/0.17)

#### Deployment Infrastructure (`contracts/`)
- `deploy.ts` -- full deployment script using `@midnight-ntwrk/wallet` WalletBuilder v4.0.0+
- `wallet-provider.ts` -- creates `MidnightProvider` from wallet instance (`balanceTx`, `submitTx`, `coinPublicKey`, `address`)
- `.env` -- testnet config: INDEXER_URL, INDEXER_WS_URL, PROOF_SERVER_URL (`http://127.0.0.1:6300`), NODE_URL, WALLET_SEED
- `src/test-all-circuits.mjs`, `src/test-contract.mjs`, `src/test-fixed-contract.mjs` -- existing test scripts
- `dist/` -- compiled JS output from deploy.ts, wallet-provider.ts, get-wallet-address.ts

#### Backend Blockchain Service (`backend/app/services/midnight_blockchain_service.py`)
- Python/requests-based JSON-RPC 2.0 client (EVM-compatible interface)
- **RPC methods:** `eth_getBalance`, `eth_getTransactionCount`, `eth_sendRawTransaction`, `eth_getTransactionReceipt`, `eth_blockNumber`
- **Transaction flow:** encode ABI call -> build tx dict -> sign with eth_account -> send raw -> poll for receipt
- **Retry logic:** exponential backoff with retryable/non-retryable error classification
- **Merkle integration:** builds Merkle tree of hashes, encodes `anchor_batch(bytes32, uint64)` function call
- **Key methods to port:** `anchor_batch()`, `anchor_consent()`, `verify_proof()`, `verify_merkle_proof()`, `generate_proof_hash()`, `_retry_with_backoff()`
- **Note:** This uses an EVM-compatible RPC pattern. The new SDK will use Midnight's native Compact runtime and proof system instead.

#### Merkle Tree Service (`backend/app/services/merkle_tree.py` + `custom_merkle.py`)
- `CustomMerkleTools` -- pure Python SHA-256 Merkle tree implementation
- **Core operations:**
  - `add_leaf(value, do_hash)` -- add leaf (raw hash or hash first)
  - `make_tree()` -- build tree bottom-up, odd leaf gets promoted (not duplicated+hashed)
  - `get_merkle_root()` -- return root hash
  - `get_proof(target)` -- returns `[{position: 'left'|'right', data: hash}]`
  - `validate_proof(proof, target_hash, merkle_root)` -- walks proof path to root
- **Hashing detail:** concatenates hex strings, then SHA-256 of UTF-8 encoded concatenation (NOT raw bytes)
- `MerkleTreeService` wraps `CustomMerkleTools` with `0x`-prefix handling, JSON serialization/deserialization of proofs

#### Existing SDK (`sdk/`)
- **Architecture:** Browser-first SaaS client -- talks to hosted API over HTTP
- `TracebaseClient` -- axios-based REST client with API key auth, offline queue (IndexedDB), retry
- `ConsentModal` -- DOM-based consent modal UI with regulation detection (GDPR/CCPA/LGPD/PIPEDA)
- `GeolocationDetector` -- IP-based jurisdiction detection
- **Types:** `ConsentRecord`, `ConsentRequest`, `ConsentResponse`, `VerificationRequest`, etc.
- **Build:** Rollup (CJS + ESM + UMD), TypeScript, Jest
- **Dependencies:** axios, idb (IndexedDB), uuid
- **What will be kept:** Types (evolved), build system (adapted), package structure
- **What will be replaced:** HTTP client (replaced with direct chain interaction), offline queue, modal UI, geolocation

### What Needs to Change

| Component | Current | Target |
|-----------|---------|--------|
| Smart contract | `ConsentManager.compact` (consent-only) | `ComplianceRegistry.compact` (consent + dataset verification) |
| SDK architecture | HTTP client to hosted API | Direct blockchain interaction via Midnight SDK |
| Proof generation | Backend Python service | TypeScript SDK with embedded proof server |
| Wallet | Python eth_account + RPC | `@midnight-ntwrk/wallet` headless wallet |
| Merkle tree | Python CustomMerkleTools | TypeScript port with identical hash semantics |
| Infrastructure | Hosted backend manages everything | SDK manages local proof server (Docker/binary) |

---

## Architecture Overview

```
Developer's Server / CI Pipeline
+-------------------------------------------------------+
|                                                        |
|   import { Tracebase } from '@tracebase/sdk'           |
|                                                        |
|   const tb = await Tracebase.init({                    |
|     seed: process.env.MIDNIGHT_SEED,                   |
|     network: 'testnet',                                |
|     proofServer: 'docker'  // or 'binary' or 'remote'  |
|   })                                                   |
|                                                        |
|   const result = await tb.verifyData(scanResult)       |
|   const batch = tb.createBatch()                       |
|   batch.addConsent(consentData)                        |
|   await batch.submit()                                 |
|   await tb.shutdown()                                  |
|                                                        |
+------------|---------------------|---------------------+
             |                     |
             v                     v
   +-------------------+   +-------------------+
   | Proof Server       |   | Midnight Testnet  |
   | (Docker/Binary)    |   | (Indexer + Node)  |
   | localhost:6300     |   |                   |
   +-------------------+   +-------------------+
```

### New SDK Module Layout

```
sdk/
  src/
    index.ts                          -- Main entry point, Tracebase class
    types.ts                          -- All TypeScript interfaces
    infrastructure/
      proof-server.ts                 -- Proof server lifecycle (Docker or binary)
      docker-manager.ts               -- Docker container management via dockerode
    wallet/
      headless-wallet.ts              -- Server-side wallet from seed phrase
    core/
      verify.ts                       -- verifyData() proving pipeline
      batch.ts                        -- Batch anchoring (createBatch, addConsent, submit)
    crypto/
      merkle-tree.ts                  -- Merkle tree (ported from Python)
      hash.ts                         -- SHA-256 hashing utilities
    consent/
      consent-manager.ts              -- recordConsent, revokeConsent, revokeUserConsents
    mock/
      mock-provider.ts                -- Mock blockchain provider (no Docker, no chain)
      mock-wallet.ts                  -- Mock wallet for testing
      mock-proof-server.ts            -- Mock proof server
    utils/
      retry.ts                        -- Exponential backoff retry logic
      logger.ts                       -- Logging utility
  tests/
    unit/
      merkle-tree.test.ts
      hash.test.ts
      mock-provider.test.ts
      consent-manager.test.ts
      batch.test.ts
      verify.test.ts
    integration/
      proof-server.test.ts
      wallet.test.ts
      chain-interaction.test.ts
      end-to-end.test.ts
  examples/
    ci-integration/
      github-actions.yml
    express-server/
      server.ts
    standalone/
      compliance-check.ts
  contracts/                          -- Bundled contract artifacts
    ComplianceRegistry/
      index.cjs
      contract/index.cjs
      zkir/
      keys/
```

---

## Task 1: Evolve ComplianceRegistry Smart Contract (Week 1-2)

**Effort:** 8-10 days
**Risk:** Medium (Compact compiler behavior, testnet stability)

### Objective

Extend the existing `ConsentManager.compact` into `ComplianceRegistry.compact` with new ledger state for dataset tracking, a threshold-based verification circuit, and a batch anchoring circuit that actually persists the merkle root on-chain.

### 1.1 Design New Ledger State

**Subtask:** Add dataset registry and batch registry to public state.

```compact
pragma language_version 0.17;

import CompactStandardLibrary;

// ─── Existing State (preserved for backward compatibility) ───
export ledger nonce: Counter;
export ledger owner_id: Uint<32>;
export ledger consent_records: Map<Uint<32>, Bytes<32>>;
export ledger policy_versions: Map<Uint<32>, Bytes<32>>;
export ledger user_consents: Map<Uint<32>, Map<Uint<32>, Boolean>>;

// ─── New State: Dataset Registry ───
// Key: dataset hash (SHA-256), Value: status commitment
// Status encoding: 0 = pending, 1 = verified, 2 = failed, 3 = revoked
export ledger dataset_registry: Map<Bytes<32>, Uint<32>>;

// Stores the compliance type for each dataset
// Encoding: 1 = GDPR, 2 = CCPA, 3 = LGPD, 4 = PIPEDA, 5 = GENERAL
export ledger dataset_compliance_type: Map<Bytes<32>, Uint<32>>;

// Stores the owner of each dataset
export ledger dataset_owners: Map<Bytes<32>, Uint<32>>;

// Stores timestamps (block-relative) for each dataset
export ledger dataset_timestamps: Map<Bytes<32>, Uint<64>>;

// ─── New State: Batch Anchoring ───
// Key: merkle root, Value: batch size
export ledger anchored_batches: Map<Bytes<32>, Uint<32>>;
```

**Files:** `contracts/ComplianceRegistry.compact`
**Verification:** Compiles with `compactc` without errors

### 1.2 Implement verifyDataset Circuit

**Subtask:** Circuit that accepts a scan result hash and threshold, stores the dataset as verified if threshold met.

```compact
// Witness: the off-chain scan produces a score (0-100)
witness get_scan_score(scan_result: Bytes<32>): [Uint<32>];

// Verifies a dataset based on scan results against a threshold
export circuit verifyDataset(
    dataset_hash: Bytes<32>,
    scan_result: Bytes<32>,
    threshold: Uint<32>,
    compliance_type: Uint<32>,
    owner: Uint<32>
): [] {
    // Get the scan score from the witness (off-chain computation)
    const score = get_scan_score(disclose(scan_result));

    // Assert score meets threshold
    assert(score >= disclose(threshold), "Scan score below threshold");

    // Store dataset as verified (status = 1)
    dataset_registry.insert(disclose(dataset_hash), 1);
    dataset_compliance_type.insert(disclose(dataset_hash), disclose(compliance_type));
    dataset_owners.insert(disclose(dataset_hash), disclose(owner));

    nonce.increment(1);
}
```

**Files:** `contracts/ComplianceRegistry.compact`
**Verification:** Circuit compiles, zkir generated, test vector passes

### 1.3 Implement Enhanced anchorConsent and anchorBatch Circuits

**Subtask:** Fix `batch_anchor` to actually store the merkle root on-chain. Add explicit `anchorConsent` for single consent anchoring.

```compact
// Anchors a single consent hash to the blockchain
export circuit anchorConsent(
    consent_hash: Bytes<32>,
    user_id: Uint<32>
): [] {
    consent_records.insert(disclose(user_id), disclose(consent_hash));
    nonce.increment(1);
}

// Anchors a batch of consent records via merkle root
export circuit anchorBatch(
    merkle_root: Bytes<32>,
    batch_size: Uint<32>
): [] {
    // Store the merkle root and batch size on-chain
    anchored_batches.insert(disclose(merkle_root), disclose(batch_size));
    nonce.increment(1);
}
```

**Files:** `contracts/ComplianceRegistry.compact`
**Verification:** Both circuits compile, on-chain state updated after call

### 1.4 Compile and Generate ZK Artifacts

**Subtask:** Compile the new contract, generate all zkir files and proving/verifying keys.

```bash
cd contracts
compactc compile ComplianceRegistry.compact .
# Expected output in managed/ComplianceRegistry/:
#   index.cjs, contract/index.cjs
#   zkir/*.zkir, zkir/*.bzkir
#   keys/*.prover, keys/*.verifier
```

**Checklist:**
- [ ] All circuits produce `.zkir` and `.bzkir` files
- [ ] All circuits produce `.prover` and `.verifier` key files
- [ ] `index.cjs` exports contract class with all circuit methods
- [ ] Backward-compatible with existing `record_consent`, `revoke_consent`, `verify_consent` circuits

**Files:** `contracts/managed/ComplianceRegistry/`
**Verification:** `ls managed/ComplianceRegistry/zkir/` shows files for all circuits

### 1.5 Deploy to Midnight Testnet

**Subtask:** Update `deploy.ts` to deploy ComplianceRegistry, save new deployment.json.

```typescript
// contracts/deploy-compliance-registry.ts
import { WalletBuilder } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import { deployContract } from '@midnight-ntwrk/midnight-js-contracts';
// ... (same provider setup as existing deploy.ts)

async function deployComplianceRegistry() {
  // Same wallet + provider setup as existing deploy.ts
  const wallet = await WalletBuilder.build(
    indexerUrl, indexerWsUrl, proofServerUrl, '', seed, NetworkId.TestNet
  );

  // Load new contract
  const ContractModule = await import('./managed/ComplianceRegistry/index.cjs');
  const contract = new ContractModule.Contract({ owner: OWNER_ID });

  const deployed = await deployContract(providers, contract);

  // Save to deployment.json
  const deploymentInfo = {
    contractAddress: deployed.contractAddress,
    deployedAt: new Date().toISOString(),
    network: 'testnet-02',
    contractName: 'ComplianceRegistry',
    previousContract: {
      name: 'ConsentManager',
      address: '020066dafca426d8719107df899c77673c7c7e995ea0e16430abdf352e899b98c6b9'
    }
  };
  fs.writeFileSync('deployment.json', JSON.stringify(deploymentInfo, null, 2));
}
```

**Files:** `contracts/deploy-compliance-registry.ts`, `contracts/deployment.json`
**Verification:** New contract address in deployment.json, circuits callable on testnet

### 1.6 Write Contract Test Vectors

**Subtask:** Write test script that exercises all circuits.

Test matrix:

| Circuit | Input | Expected Outcome |
|---------|-------|-----------------|
| `verifyDataset` | score=85, threshold=80 | Success, dataset_registry[hash] = 1 |
| `verifyDataset` | score=75, threshold=80 | Assertion failure |
| `anchorConsent` | valid consent_hash | consent_records updated |
| `anchorBatch` | valid merkle_root, batch_size=10 | anchored_batches updated |
| `record_consent` | valid user_id, commitment | consent_records updated |
| `revoke_consent` | existing user+purpose | user_consents[user][purpose] = false |
| `verify_consent` | active consent | Success (no assertion failure) |
| `verify_consent` | revoked consent | Assertion failure |

**Files:** `contracts/src/test-compliance-registry.mjs`
**Verification:** All test vectors pass against deployed testnet contract

---

## Task 2: SDK Infrastructure Management (Week 3-4)

**Effort:** 6-8 days
**Risk:** Medium (Docker availability, platform differences)

### Objective

Build the SDK's init() flow that manages a local Midnight proof server. The proof server is required for generating ZK proofs. Support Docker mode (preferred) and binary mode (fallback).

### 2.1 Docker Manager

**Subtask:** Implement Docker container lifecycle management using `dockerode`.

```typescript
// sdk/src/infrastructure/docker-manager.ts

import Docker from 'dockerode';

export interface DockerManagerConfig {
  imageName: string;          // default: 'midnightnetwork/proof-server'
  imageTag: string;           // default: 'latest'
  containerName: string;      // default: 'tracebase-proof-server'
  hostPort: number;           // default: 6300
  containerPort: number;      // default: 6300
  networkMode?: string;       // default: 'bridge'
  autoRemove: boolean;        // default: true
}

export class DockerManager {
  private docker: Docker;
  private containerId: string | null = null;
  private config: DockerManagerConfig;

  constructor(config?: Partial<DockerManagerConfig>);

  /** Pull the proof server image if not present locally */
  async pullImage(): Promise<void>;

  /** Start a new proof server container */
  async startContainer(): Promise<string>;  // returns container ID

  /** Stop and remove the container */
  async stopContainer(): Promise<void>;

  /** Check if the container is running */
  async isRunning(): Promise<boolean>;

  /** Get container logs (for debugging) */
  async getLogs(tail?: number): Promise<string>;

  /** Check if Docker is available on this system */
  static async isDockerAvailable(): Promise<boolean>;
}
```

**Key implementation details:**
- Use `dockerode` (no shell commands) for cross-platform compatibility
- Pull image with progress reporting
- Bind port 6300 (host) to 6300 (container)
- Name container `tracebase-proof-server` for idempotent start/stop
- On start, check if container with same name already exists, reuse if healthy
- Register process exit handler to clean up container

**Files:** `sdk/src/infrastructure/docker-manager.ts`
**Dependencies:** `dockerode` (add to `sdk/package.json`)
**Verification:** `DockerManager.isDockerAvailable()` returns true when Docker running, container starts and is reachable on port 6300

### 2.2 Proof Server Lifecycle

**Subtask:** Implement proof server management that abstracts Docker vs binary mode.

```typescript
// sdk/src/infrastructure/proof-server.ts

export type ProofServerMode = 'docker' | 'binary' | 'remote';

export interface ProofServerConfig {
  mode: ProofServerMode;
  port: number;                // default: 6300
  host: string;                // default: '127.0.0.1'
  healthCheckInterval: number; // default: 2000 (ms)
  healthCheckTimeout: number;  // default: 30000 (ms)
  remoteUrl?: string;          // only for 'remote' mode
}

export class ProofServer {
  private config: ProofServerConfig;
  private dockerManager: DockerManager | null = null;
  private binaryProcess: ChildProcess | null = null;
  private healthy: boolean = false;

  constructor(config?: Partial<ProofServerConfig>);

  /** Start the proof server */
  async start(): Promise<void>;

  /** Stop the proof server */
  async stop(): Promise<void>;

  /** Health check: GET http://{host}:{port}/health */
  async healthCheck(): Promise<boolean>;

  /** Wait for proof server to become healthy (with timeout) */
  async waitForReady(): Promise<void>;

  /** Get the proof server URL */
  getUrl(): string;  // e.g., 'http://127.0.0.1:6300'

  /** Check if proof server is running and healthy */
  isHealthy(): boolean;
}
```

**Key implementation details:**
- Docker mode: delegate to `DockerManager`
- Binary mode: spawn proof server binary from extracted path, pipe stdout/stderr to logger
- Remote mode: just point to an existing URL (no lifecycle management)
- Health check: HTTP GET to `/health` endpoint, retry with interval until timeout
- On `start()`, if already running and healthy, skip startup
- Process exit handler to call `stop()` on unclean exits

**Files:** `sdk/src/infrastructure/proof-server.ts`
**Verification:** `ProofServer.start()` brings up proof server, `healthCheck()` returns true, `stop()` cleans up

### 2.3 SDK init() and shutdown()

**Subtask:** Wire infrastructure management into the main SDK entry point.

```typescript
// In sdk/src/index.ts (new headless API)

export interface TracebaseConfig {
  seed: string;                   // Wallet seed phrase or hex
  network: 'testnet' | 'mainnet';
  proofServer?: ProofServerConfig;
  contractAddress?: string;       // Override default from deployment.json
  mock?: boolean;                 // Use mock mode (no Docker, no chain)
  indexerUrl?: string;
  indexerWsUrl?: string;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
}

export class Tracebase {
  private proofServer: ProofServer;
  private wallet: HeadlessWallet;
  private contractAddress: string;
  // ... other private fields

  /** Initialize the SDK: start proof server, build wallet, connect to chain */
  static async init(config: TracebaseConfig): Promise<Tracebase>;

  /** Shut down: stop proof server, close wallet connection */
  async shutdown(): Promise<void>;
}
```

**Startup sequence:**
1. Validate config (seed present, network valid)
2. Start proof server (skip in mock mode)
3. Wait for proof server health check
4. Build wallet from seed
5. Wait for wallet sync
6. Load contract artifacts
7. Connect to deployed contract
8. Return initialized `Tracebase` instance

**Shutdown sequence:**
1. Close wallet connection
2. Stop proof server
3. Clean up temporary state

**Files:** `sdk/src/index.ts`
**Verification:** `Tracebase.init()` succeeds with Docker running, `shutdown()` cleans up all resources

---

## Task 3: Headless Wallet Implementation (Week 4-5)

**Effort:** 5-7 days
**Risk:** Low-Medium (well-documented Midnight wallet API)

### Objective

Wrap `@midnight-ntwrk/wallet` WalletBuilder for server-side (headless) use. Manage nonce conflicts for concurrent transactions.

### 3.1 Headless Wallet Class

**Subtask:** Implement wallet initialization, balance checking, and address retrieval.

```typescript
// sdk/src/wallet/headless-wallet.ts

import { WalletBuilder, Wallet } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/midnight-js-network-id';

export interface WalletConfig {
  seed: string;
  network: 'testnet' | 'mainnet';
  indexerUrl: string;
  indexerWsUrl: string;
  proofServerUrl: string;
  nodeUrl?: string;
  syncTimeout?: number;  // default: 60000 (ms)
}

export class HeadlessWallet {
  private wallet: Wallet | null = null;
  private config: WalletConfig;
  private nonceLock: Promise<void> = Promise.resolve();
  private currentNonce: number = 0;

  constructor(config: WalletConfig);

  /** Build and sync the wallet */
  async connect(): Promise<void>;

  /** Close the wallet connection */
  async disconnect(): Promise<void>;

  /** Get the wallet address */
  getAddress(): string;

  /** Get the coin public key */
  getCoinPublicKey(): string;

  /** Get wallet balance (unshielded tDUST) */
  async getBalance(): Promise<bigint>;

  /** Check if wallet has sufficient balance for a transaction */
  async hasSufficientBalance(requiredAmount?: bigint): Promise<boolean>;

  /** Get the underlying Wallet instance (for provider creation) */
  getWallet(): Wallet;

  /** Create a MidnightProvider for contract interactions */
  createProvider(): MidnightProvider;

  /**
   * Execute a transaction with nonce management.
   * Serializes concurrent transactions to prevent nonce conflicts.
   */
  async withNonceLock<T>(fn: () => Promise<T>): Promise<T>;

  /** Check if wallet is connected and synced */
  isConnected(): boolean;
}
```

**Key implementation details:**
- Use `WalletBuilder.build()` exactly as in existing `deploy.ts`
- Map `'testnet'` to `NetworkId.TestNet`, `'mainnet'` to `NetworkId.MainNet`
- Default URLs per network:
  - testnet: `https://indexer.testnet-02.midnight.network/api/v1/graphql`
  - mainnet: TBD
- Wait for `syncProgress === 1` using RxJS `firstValueFrom` + `filter`
- Nonce lock: use a Promise chain to serialize concurrent `balanceAndProve` calls

```typescript
// Nonce lock implementation
async withNonceLock<T>(fn: () => Promise<T>): Promise<T> {
  const previousLock = this.nonceLock;
  let resolve: () => void;
  this.nonceLock = new Promise<void>((r) => { resolve = r; });

  await previousLock;  // Wait for previous transaction to complete
  try {
    return await fn();
  } finally {
    resolve!();  // Release lock for next transaction
  }
}
```

- `createProvider()` reuses the pattern from existing `wallet-provider.ts`:
  ```typescript
  createProvider(): MidnightProvider {
    const state = this.wallet!.state().value;
    return {
      coinPublicKey: state.coinPublicKey,
      get address() { return state.address; },
      balanceTx: (tx, coins) => this.wallet!.balanceAndProve(tx, coins),
      submitTx: (tx) => this.wallet!.submitTx(tx),
    };
  }
  ```

**Files:** `sdk/src/wallet/headless-wallet.ts`
**Dependencies:** `@midnight-ntwrk/wallet`, `@midnight-ntwrk/midnight-js-network-id`, `rxjs`
**Verification:** Wallet connects to testnet, syncs, reports correct address and balance

### 3.2 Network Configuration

**Subtask:** Define network constants and default URLs.

```typescript
// sdk/src/wallet/networks.ts

export const NETWORKS = {
  testnet: {
    networkId: 'TestNet',
    indexerUrl: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
    indexerWsUrl: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/stream',
    nodeUrl: 'https://rpc.testnet-02.midnight.network',
  },
  mainnet: {
    networkId: 'MainNet',
    indexerUrl: '',  // TBD
    indexerWsUrl: '', // TBD
    nodeUrl: '',      // TBD
  },
} as const;
```

**Files:** `sdk/src/wallet/networks.ts`
**Verification:** Constants match current `.env` values

---

## Task 4: Core Proving Workflow (Week 5-6)

**Effort:** 8-10 days
**Risk:** High (proof generation complexity, chain interaction latency)

### Objective

Implement the `verifyData()` pipeline and batch anchoring. Port the Merkle tree from Python to TypeScript with identical hash semantics.

### 4.1 Port Merkle Tree to TypeScript

**Subtask:** Translate `custom_merkle.py` to TypeScript with identical output.

```typescript
// sdk/src/crypto/merkle-tree.ts

import { createHash } from 'crypto';

export interface MerkleProofNode {
  position: 'left' | 'right';
  data: string;  // hex string without 0x prefix
}

export class MerkleTree {
  private leaves: string[] = [];
  private tree: string[][] = [];
  private levels: number = 0;
  private isReady: boolean = false;

  constructor(private hashType: string = 'sha256') {}

  /** Reset the tree state */
  reset(): void;

  /** Add a single leaf (hex string). If doHash=true, SHA-256 the value first. */
  addLeaf(value: string, doHash: boolean = true): void;

  /** Add multiple leaves at once */
  addLeaves(values: string[], doHash: boolean = true): void;

  /** Build the Merkle tree from leaves */
  makeTree(): boolean;

  /** Get the Merkle root (hex string, no 0x prefix) */
  getMerkleRoot(): string | null;

  /** Get the proof path for a leaf (by index or hash string) */
  getProof(target: number | string): MerkleProofNode[];

  /**
   * Validate a proof path.
   * IMPORTANT: Must match Python semantics exactly:
   *   hash = SHA-256(UTF-8(concat(leftHex, rightHex)))
   */
  static validateProof(
    proof: MerkleProofNode[],
    targetHash: string,
    merkleRoot: string
  ): boolean;
}
```

**Critical: Hash compatibility with Python implementation.**

The Python `CustomMerkleTools` concatenates two hex strings and then hashes the UTF-8 encoding of the concatenation:

```python
# Python (custom_merkle.py line 51)
combined = current_level[i] + current_level[i + 1]
next_hash = hashlib.sha256(combined.encode('utf-8')).hexdigest()
```

The TypeScript port MUST replicate this exactly:

```typescript
// TypeScript equivalent
private hashPair(left: string, right: string): string {
  const combined = left + right;  // concatenate hex strings
  return createHash('sha256')
    .update(combined, 'utf-8')    // hash as UTF-8 string (NOT binary)
    .digest('hex');
}
```

**Test vector for cross-language compatibility:**

```
Input leaves: ['aabb', 'ccdd']
Combined: 'aabbccdd'
SHA-256 of UTF-8 'aabbccdd' = '8b0c6da9d06fa9342b132c0e108bc98a36940413e9b4e9e252a0d1b5499c89f0'
```

**Files:** `sdk/src/crypto/merkle-tree.ts`
**Verification:** TypeScript and Python produce identical roots and proofs for same input

### 4.2 Hashing Utilities

**Subtask:** Implement SHA-256 hashing utilities for consent data and dataset scan results.

```typescript
// sdk/src/crypto/hash.ts

import { createHash } from 'crypto';

/**
 * Generate a proof hash from consent/dataset data.
 * Matches Python midnight_blockchain_service.generate_proof_hash() behavior:
 *   1. JSON.stringify with sorted keys, no spaces
 *   2. SHA-256 of UTF-8 encoded string
 *   3. Return with 0x prefix
 */
export function generateProofHash(data: Record<string, unknown>): string {
  const dataString = JSON.stringify(data, Object.keys(data).sort());
  // Remove spaces after separators to match Python's separators=(',', ':')
  const compact = JSON.stringify(JSON.parse(dataString));
  const hash = createHash('sha256').update(compact, 'utf-8').digest('hex');
  return `0x${hash}`;
}

/**
 * Hash a string value with SHA-256.
 * Returns hex string without 0x prefix.
 */
export function sha256(input: string): string {
  return createHash('sha256').update(input, 'utf-8').digest('hex');
}

/**
 * Hash raw bytes with SHA-256.
 * Returns hex string without 0x prefix.
 */
export function sha256Bytes(input: Buffer): string {
  return createHash('sha256').update(input).digest('hex');
}

/**
 * Normalize a hash string: strip 0x prefix, lowercase.
 */
export function normalizeHash(hash: string): string {
  return hash.startsWith('0x') ? hash.slice(2).toLowerCase() : hash.toLowerCase();
}
```

**Files:** `sdk/src/crypto/hash.ts`
**Verification:** `generateProofHash` matches Python `generate_proof_hash` output for same input

### 4.3 verifyData() Pipeline

**Subtask:** Implement the core dataset verification workflow.

```typescript
// sdk/src/core/verify.ts

export interface ScanResult {
  datasetHash: string;       // SHA-256 of dataset content
  score: number;             // 0-100 compliance score
  complianceType: ComplianceType;
  metadata?: Record<string, unknown>;
}

export type ComplianceType = 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA' | 'GENERAL';

export interface VerifyResult {
  txId: string;              // Midnight transaction ID
  datasetHash: string;       // Hash that was verified
  status: 'verified' | 'failed';
  blockNumber: number;
  timestamp: string;         // ISO 8601
  complianceType: ComplianceType;
  score: number;
  proofId: string;           // ZK proof identifier
}

/**
 * The verifyData pipeline:
 *
 * 1. INGEST: Accept scan result, validate fields
 * 2. COMPUTE: Prepare circuit inputs (hash, threshold, compliance type encoding)
 * 3. CONNECT: Ensure contract connection, load circuit
 * 4. PROVE: Call verifyDataset circuit via proof server (generates ZK proof)
 * 5. SUBMIT: Submit proven transaction to chain via wallet
 * 6. CONFIRM: Wait for transaction confirmation
 */
export async function verifyData(
  scanResult: ScanResult,
  threshold: number,
  context: {
    wallet: HeadlessWallet;
    proofServer: ProofServer;
    contractAddress: string;
    providers: MidnightProviders;
  }
): Promise<VerifyResult>;
```

**Pipeline implementation (pseudocode):**

```typescript
async function verifyData(scanResult, threshold, context) {
  // 1. INGEST - validate
  if (scanResult.score < 0 || scanResult.score > 100) throw new Error('Invalid score');
  if (threshold < 0 || threshold > 100) throw new Error('Invalid threshold');

  // 2. COMPUTE - prepare circuit inputs
  const datasetHashBytes = Buffer.from(normalizeHash(scanResult.datasetHash), 'hex');
  const scanResultBytes = Buffer.from(sha256(JSON.stringify(scanResult)), 'hex');
  const complianceTypeCode = encodeComplianceType(scanResult.complianceType);
  const ownerId = deriveOwnerId(context.wallet.getAddress());

  // 3. CONNECT - load contract
  const ContractModule = await import('../contracts/ComplianceRegistry/index.cjs');
  const deployedContract = await findDeployedContract(
    context.providers,
    ContractModule,
    context.contractAddress
  );

  // 4. PROVE + 5. SUBMIT - call circuit (proof generation + tx submission in one step)
  const txResult = await context.wallet.withNonceLock(async () => {
    return await deployedContract.callTx.verifyDataset(
      datasetHashBytes,
      scanResultBytes,
      threshold,
      complianceTypeCode,
      ownerId
    );
  });

  // 6. CONFIRM - wait for transaction confirmation
  // The Midnight SDK handles this internally via the wallet's submitTx

  return {
    txId: txResult.txId,
    datasetHash: scanResult.datasetHash,
    status: 'verified',
    blockNumber: txResult.blockNumber,
    timestamp: new Date().toISOString(),
    complianceType: scanResult.complianceType,
    score: scanResult.score,
    proofId: txResult.proofId,
  };
}
```

**Files:** `sdk/src/core/verify.ts`
**Verification:** `verifyData()` generates proof, submits to testnet, transaction confirmed, dataset_registry updated

### 4.4 Batch Anchoring

**Subtask:** Implement batch creation and submission for consent records.

```typescript
// sdk/src/core/batch.ts

export interface BatchConfig {
  maxSize?: number;       // default: 1000
  autoSubmit?: boolean;   // default: false (submit when maxSize reached)
}

export interface BatchResult {
  txId: string;
  merkleRoot: string;     // 0x-prefixed
  batchSize: number;
  blockNumber: number;
  timestamp: string;
  proofs: Map<string, MerkleProofNode[]>;  // hash -> proof path
}

export class ConsentBatch {
  private hashes: string[] = [];
  private merkleTree: MerkleTree;
  private config: BatchConfig;
  private submitted: boolean = false;

  constructor(config?: BatchConfig);

  /** Add a consent hash to the batch */
  addConsent(consentHash: string): void;

  /** Add a pre-computed proof hash to the batch */
  addHash(hash: string): void;

  /** Get current batch size */
  get size(): number;

  /** Check if batch is full */
  get isFull(): boolean;

  /** Get the Merkle root (builds tree if not already built) */
  getMerkleRoot(): string;

  /** Get Merkle proof for a specific hash in the batch */
  getProof(hash: string): MerkleProofNode[];

  /**
   * Submit the batch to the blockchain.
   *
   * 1. Build Merkle tree from all hashes
   * 2. Call anchorBatch circuit with merkle_root and batch_size
   * 3. Wait for confirmation
   * 4. Return BatchResult with all individual proofs
   */
  async submit(context: {
    wallet: HeadlessWallet;
    proofServer: ProofServer;
    contractAddress: string;
    providers: MidnightProviders;
  }): Promise<BatchResult>;
}
```

**Files:** `sdk/src/core/batch.ts`
**Verification:** Batch of 10 consents submitted, merkle root on-chain, individual proofs verifiable

### 4.5 Bundle Contract Artifacts

**Subtask:** Include compiled contract artifacts in the SDK package so consumers do not need to compile separately.

```
sdk/
  contracts/
    ComplianceRegistry/
      index.cjs                 -- Contract class
      contract/index.cjs        -- Contract implementation
      zkir/                     -- All .zkir and .bzkir files
      keys/                     -- All .prover and .verifier files
```

Update `sdk/package.json`:
```json
{
  "files": [
    "dist",
    "contracts"
  ]
}
```

**Files:** `sdk/contracts/ComplianceRegistry/` (copied from `contracts/managed/ComplianceRegistry/`)
**Verification:** `import('../contracts/ComplianceRegistry/index.cjs')` works from SDK source

---

## Task 5: Consent Methods (Week 6-7)

**Effort:** 5-6 days
**Risk:** Low (straightforward wiring of existing patterns)

### Objective

Implement the consent lifecycle methods that developers call from their application code. These methods generate proof hashes from consent data, anchor them to chain (single or batch), and support revocation.

### 5.1 Consent Manager

**Subtask:** Implement `recordConsent()`, `revokeConsent()`, `revokeUserConsents()`.

```typescript
// sdk/src/consent/consent-manager.ts

export interface ConsentData {
  userId: string;
  policyId: string;
  purposes: string[];
  dataTypes: string[];
  retentionPeriod?: string;
  metadata?: Record<string, unknown>;
}

export interface ConsentResult {
  consentId: string;          // Generated UUID
  proofHash: string;          // SHA-256 of consent data (0x-prefixed)
  txId: string;               // Midnight transaction ID
  blockNumber: number;
  timestamp: string;          // ISO 8601
  status: 'anchored';
}

export interface RevokeResult {
  consentId: string;
  txId: string;
  revokedAt: string;
  status: 'revoked';
}

export class ConsentManager {
  constructor(
    private wallet: HeadlessWallet,
    private proofServer: ProofServer,
    private contractAddress: string,
    private providers: MidnightProviders,
  ) {}

  /**
   * Record a single consent and anchor to chain.
   *
   * Steps:
   * 1. Generate consentId (UUID v4)
   * 2. Generate proofHash = SHA-256(JSON.stringify(consentData, sortedKeys))
   * 3. Call anchorConsent circuit with proofHash and userId
   * 4. Wait for confirmation
   * 5. Return ConsentResult
   */
  async recordConsent(data: ConsentData): Promise<ConsentResult>;

  /**
   * Revoke a specific consent.
   *
   * Steps:
   * 1. Derive userId and purposeId from consentId (requires lookup)
   * 2. Call revoke_consent circuit
   * 3. Wait for confirmation
   * 4. Return RevokeResult
   */
  async revokeConsent(
    userId: string,
    purposeId: string,
    reason?: string
  ): Promise<RevokeResult>;

  /**
   * Revoke all consents for a user.
   *
   * Steps:
   * 1. Query on-chain state for all user consents
   * 2. Batch-revoke each active consent
   * 3. Return array of RevokeResults
   */
  async revokeUserConsents(
    userId: string,
    reason?: string
  ): Promise<RevokeResult[]>;

  /**
   * Record multiple consents in a batch (more efficient).
   * Uses ConsentBatch internally.
   */
  async recordConsentBatch(
    consents: ConsentData[]
  ): Promise<{
    batchResult: BatchResult;
    consents: Array<{
      consentId: string;
      proofHash: string;
      merkleProof: MerkleProofNode[];
    }>;
  }>;
}
```

**Key implementation detail for proofHash generation:**

```typescript
async recordConsent(data: ConsentData): Promise<ConsentResult> {
  const consentId = uuidv4();

  // Generate proof hash matching Python service behavior
  const proofHash = generateProofHash({
    consent_id: consentId,
    user_id: data.userId,
    policy_id: data.policyId,
    purposes: data.purposes,
    data_types: data.dataTypes,
    retention_period: data.retentionPeriod || '',
  });

  // Convert to bytes for circuit input
  const hashBytes = Buffer.from(normalizeHash(proofHash), 'hex');
  const userIdEncoded = deriveUserId(data.userId);  // Hash userId to Uint<32>

  // Call circuit with nonce lock
  const txResult = await this.wallet.withNonceLock(async () => {
    return await this.contract.callTx.anchorConsent(hashBytes, userIdEncoded);
  });

  return {
    consentId,
    proofHash,
    txId: txResult.txId,
    blockNumber: txResult.blockNumber,
    timestamp: new Date().toISOString(),
    status: 'anchored',
  };
}
```

**Files:** `sdk/src/consent/consent-manager.ts`
**Verification:** `recordConsent()` anchors to testnet, `revokeConsent()` updates on-chain state

### 5.2 Wire Consent Methods into Main Tracebase Class

**Subtask:** Expose consent methods on the top-level `Tracebase` instance.

```typescript
// In sdk/src/index.ts

export class Tracebase {
  private consentManager: ConsentManager;

  // ... (init and shutdown from Task 2)

  /** Record consent and anchor to chain */
  async recordConsent(data: ConsentData): Promise<ConsentResult> {
    return this.consentManager.recordConsent(data);
  }

  /** Revoke a consent */
  async revokeConsent(userId: string, purposeId: string, reason?: string): Promise<RevokeResult> {
    return this.consentManager.revokeConsent(userId, purposeId, reason);
  }

  /** Revoke all consents for a user */
  async revokeUserConsents(userId: string, reason?: string): Promise<RevokeResult[]> {
    return this.consentManager.revokeUserConsents(userId, reason);
  }

  /** Create a consent batch for efficient bulk anchoring */
  createBatch(config?: BatchConfig): ConsentBatch {
    return new ConsentBatch(config);
  }
}
```

**Files:** `sdk/src/index.ts`
**Verification:** Full consent lifecycle works through Tracebase instance

---

## Task 6: Mock Mode and SDK Testing (Week 7-8)

**Effort:** 6-8 days
**Risk:** Low

### Objective

Implement a mock mode that works without Docker or chain access. Write comprehensive unit and integration tests. Prepare the SDK for NPM publishing.

### 6.1 Mock Provider

**Subtask:** Mock implementations for testing and development without infrastructure.

```typescript
// sdk/src/mock/mock-provider.ts

export class MockBlockchainProvider {
  private state: Map<string, any> = new Map();
  private txCounter: number = 0;
  private blockCounter: number = 1000;

  /** Simulate calling a circuit */
  async callTx(circuitName: string, ...args: any[]): Promise<MockTxResult> {
    this.txCounter++;
    this.blockCounter++;

    const txId = `mock-tx-${this.txCounter.toString().padStart(8, '0')}`;

    // Simulate state changes based on circuit
    switch (circuitName) {
      case 'anchorConsent':
        this.state.set(`consent:${args[0]}`, { status: 'anchored', block: this.blockCounter });
        break;
      case 'anchorBatch':
        this.state.set(`batch:${args[0]}`, { size: args[1], block: this.blockCounter });
        break;
      case 'verifyDataset':
        this.state.set(`dataset:${args[0]}`, { status: 'verified', block: this.blockCounter });
        break;
    }

    return {
      txId,
      blockNumber: this.blockCounter,
      status: 'confirmed',
    };
  }

  /** Get simulated state */
  getState(key: string): any {
    return this.state.get(key);
  }
}

// sdk/src/mock/mock-wallet.ts
export class MockWallet {
  private address: string = 'mock-midnight1-address-' + Date.now();

  getAddress(): string { return this.address; }
  async getBalance(): Promise<bigint> { return BigInt(1000000); }
  async hasSufficientBalance(): Promise<boolean> { return true; }
  isConnected(): boolean { return true; }
  async withNonceLock<T>(fn: () => Promise<T>): Promise<T> { return fn(); }
}

// sdk/src/mock/mock-proof-server.ts
export class MockProofServer {
  async start(): Promise<void> { /* no-op */ }
  async stop(): Promise<void> { /* no-op */ }
  async healthCheck(): Promise<boolean> { return true; }
  isHealthy(): boolean { return true; }
  getUrl(): string { return 'http://mock:6300'; }
}
```

**Mock mode activation:**

```typescript
const tb = await Tracebase.init({
  seed: 'mock-seed',
  network: 'testnet',
  mock: true,  // <-- enables mock mode
});

// All operations work without Docker or chain
const result = await tb.recordConsent({...});
// result.txId = 'mock-tx-00000001'
```

**Files:** `sdk/src/mock/mock-provider.ts`, `sdk/src/mock/mock-wallet.ts`, `sdk/src/mock/mock-proof-server.ts`
**Verification:** All SDK methods work in mock mode without any external dependencies

### 6.2 Unit Tests

**Subtask:** Write unit tests for all SDK modules.

| Test File | Coverage |
|-----------|----------|
| `merkle-tree.test.ts` | Tree building, root computation, proof generation, proof validation, cross-language compatibility with Python |
| `hash.test.ts` | `generateProofHash` matches Python output, `sha256`, `normalizeHash` |
| `mock-provider.test.ts` | All circuit simulations, state tracking |
| `consent-manager.test.ts` | `recordConsent`, `revokeConsent`, `revokeUserConsents`, `recordConsentBatch` (using mock provider) |
| `batch.test.ts` | Batch creation, size limits, merkle root, proof retrieval, submit |
| `verify.test.ts` | `verifyData` pipeline stages, threshold checks, error cases |
| `docker-manager.test.ts` | Docker availability check, container lifecycle (mocked Docker socket) |
| `proof-server.test.ts` | Health check, mode selection, startup/shutdown |
| `headless-wallet.test.ts` | Nonce lock serialization, address retrieval (mocked wallet) |

**Cross-language Merkle tree test:**

```typescript
// sdk/tests/unit/merkle-tree.test.ts

describe('MerkleTree - Cross-language compatibility', () => {
  it('should produce same root as Python CustomMerkleTools', () => {
    const tree = new MerkleTree('sha256');

    // These are pre-hashed values (do_hash=False in Python)
    const leaves = [
      'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
      'b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3',
      'c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4',
    ];

    leaves.forEach(leaf => tree.addLeaf(leaf, false));
    tree.makeTree();

    const root = tree.getMerkleRoot();
    // This value must be computed from the Python implementation
    // and hardcoded here as the "expected" value
    expect(root).toBe(EXPECTED_PYTHON_ROOT);
  });

  it('should produce same proof as Python CustomMerkleTools', () => {
    // ... similar setup, compare proof paths
  });

  it('should validate proofs generated by Python', () => {
    // Use proof generated by Python, validate in TypeScript
    const proof = PYTHON_GENERATED_PROOF;
    const isValid = MerkleTree.validateProof(proof, TARGET_HASH, ROOT);
    expect(isValid).toBe(true);
  });
});
```

**Files:** `sdk/tests/unit/`
**Verification:** All unit tests pass with `npm test`

### 6.3 Integration Tests

**Subtask:** Write integration tests that run against Midnight testnet (can be skipped in CI without Docker/testnet).

```typescript
// sdk/tests/integration/end-to-end.test.ts

describe('End-to-end integration', () => {
  let tb: Tracebase;

  beforeAll(async () => {
    // Skip if no testnet access
    if (!process.env.MIDNIGHT_SEED) {
      return;
    }

    tb = await Tracebase.init({
      seed: process.env.MIDNIGHT_SEED,
      network: 'testnet',
      proofServer: { mode: 'docker' },
    });
  }, 120000);  // 2 min timeout for init

  afterAll(async () => {
    if (tb) await tb.shutdown();
  });

  it('should record and verify a consent', async () => {
    const result = await tb.recordConsent({
      userId: 'test-user-1',
      policyId: 'test-policy-1',
      purposes: ['ml_training'],
      dataTypes: ['chat_messages'],
    });

    expect(result.txId).toBeTruthy();
    expect(result.status).toBe('anchored');
    expect(result.proofHash).toMatch(/^0x[a-f0-9]{64}$/);
  }, 60000);

  it('should verify a dataset', async () => {
    const result = await tb.verifyData(
      {
        datasetHash: '0x' + 'a'.repeat(64),
        score: 85,
        complianceType: 'GDPR',
      },
      80  // threshold
    );

    expect(result.status).toBe('verified');
    expect(result.txId).toBeTruthy();
  }, 60000);

  it('should batch anchor consents', async () => {
    const batch = tb.createBatch();

    for (let i = 0; i < 5; i++) {
      batch.addConsent(generateProofHash({
        user_id: `batch-user-${i}`,
        policy_id: 'test-policy-1',
        purposes: ['analytics'],
        data_types: ['usage_data'],
      }));
    }

    const result = await batch.submit();

    expect(result.batchSize).toBe(5);
    expect(result.merkleRoot).toMatch(/^0x[a-f0-9]{64}$/);
    expect(result.txId).toBeTruthy();
  }, 60000);
});
```

**Files:** `sdk/tests/integration/`
**Verification:** Integration tests pass against testnet (when `MIDNIGHT_SEED` is set)

### 6.4 SDK Packaging

**Subtask:** Configure build for NPM publishing.

Update `sdk/package.json`:

```json
{
  "name": "@tracebase/sdk",
  "version": "1.0.0-alpha.1",
  "description": "Headless AI Compliance SDK - Zero-knowledge consent management on Midnight",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "type": "module",
  "files": [
    "dist",
    "contracts"
  ],
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    },
    "./mock": {
      "import": "./dist/mock/index.mjs",
      "require": "./dist/mock/index.js",
      "types": "./dist/mock/index.d.ts"
    }
  },
  "scripts": {
    "build": "rollup -c",
    "test": "jest",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration --runInBand",
    "test:coverage": "jest --coverage",
    "lint": "eslint 'src/**/*.ts'",
    "prepublishOnly": "npm run build && npm test"
  },
  "dependencies": {
    "@midnight-ntwrk/wallet": "^4.0.0",
    "@midnight-ntwrk/compact-runtime": "^1.0.0",
    "@midnight-ntwrk/midnight-js-contracts": "^1.0.0",
    "@midnight-ntwrk/midnight-js-network-id": "^1.0.0",
    "@midnight-ntwrk/midnight-js-node-zk-config-provider": "^1.0.0",
    "@midnight-ntwrk/midnight-js-http-client-proof-provider": "^1.0.0",
    "@midnight-ntwrk/midnight-js-indexer-public-data-provider": "^1.0.0",
    "@midnight-ntwrk/midnight-js-level-private-state-provider": "^1.0.0",
    "dockerode": "^4.0.0",
    "rxjs": "^7.0.0",
    "uuid": "^9.0.0"
  },
  "peerDependencies": {
    "dockerode": "^4.0.0"
  },
  "peerDependenciesMeta": {
    "dockerode": {
      "optional": true
    }
  }
}
```

**Notes on build configuration:**
- Remove browser-specific outputs (UMD, CSS)
- Remove axios, idb dependencies (no longer HTTP client)
- Add all `@midnight-ntwrk/*` packages
- Make `dockerode` an optional peer dependency (not needed in mock mode)
- Keep `uuid` for consent ID generation

**Files:** `sdk/package.json`, `sdk/rollup.config.js`, `sdk/tsconfig.json`
**Verification:** `npm run build` produces clean output, `npm pack` creates valid tarball

---

## Task 7: SDK Documentation and Examples (Week 8)

**Effort:** 3-4 days
**Risk:** Low

### 7.1 README with Quickstart

```markdown
# @tracebase/sdk

Headless AI Compliance SDK for zero-knowledge consent management on Midnight.

## Quick Start

npm install @tracebase/sdk

### Basic Usage

const { Tracebase } = require('@tracebase/sdk');

const tb = await Tracebase.init({
  seed: process.env.MIDNIGHT_SEED,
  network: 'testnet',
});

// Record consent
const consent = await tb.recordConsent({
  userId: 'user-123',
  policyId: 'policy-456',
  purposes: ['ml_training'],
  dataTypes: ['chat_messages'],
});

console.log('Anchored:', consent.txId);

// Verify dataset compliance
const result = await tb.verifyData({
  datasetHash: '0x...',
  score: 92,
  complianceType: 'GDPR',
}, 80);

await tb.shutdown();

### Mock Mode (no Docker/chain needed)

const tb = await Tracebase.init({
  seed: 'any-string',
  network: 'testnet',
  mock: true,
});
```

**Files:** `sdk/README.md`

### 7.2 API Reference

Generate with TypeDoc from JSDoc comments in source.

```bash
npx typedoc --out docs/api src/index.ts
```

**Files:** `sdk/docs/api/` (generated)

### 7.3 Example: CI/CD Integration

```yaml
# sdk/examples/ci-integration/github-actions.yml
name: Compliance Check
on:
  push:
    branches: [main]

jobs:
  compliance:
    runs-on: ubuntu-latest
    services:
      proof-server:
        image: midnightnetwork/proof-server:latest
        ports:
          - 6300:6300
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm install @tracebase/sdk
      - run: node compliance-check.js
        env:
          MIDNIGHT_SEED: ${{ secrets.MIDNIGHT_SEED }}
```

**Files:** `sdk/examples/ci-integration/`

### 7.4 Example: Express.js Server

```typescript
// sdk/examples/express-server/server.ts
import express from 'express';
import { Tracebase } from '@tracebase/sdk';

const app = express();
app.use(express.json());

let tb: Tracebase;

app.post('/consent', async (req, res) => {
  const result = await tb.recordConsent(req.body);
  res.json(result);
});

app.post('/verify', async (req, res) => {
  const result = await tb.verifyData(req.body.scanResult, req.body.threshold);
  res.json(result);
});

async function main() {
  tb = await Tracebase.init({
    seed: process.env.MIDNIGHT_SEED!,
    network: 'testnet',
    proofServer: { mode: 'docker' },
  });

  app.listen(3000, () => console.log('Server running on :3000'));

  process.on('SIGINT', async () => {
    await tb.shutdown();
    process.exit(0);
  });
}

main();
```

**Files:** `sdk/examples/express-server/`

### 7.5 Example: Standalone Compliance Check

```typescript
// sdk/examples/standalone/compliance-check.ts
import { Tracebase } from '@tracebase/sdk';
import { createHash } from 'crypto';

async function main() {
  const tb = await Tracebase.init({
    seed: process.env.MIDNIGHT_SEED!,
    network: 'testnet',
  });

  // Hash your dataset
  const datasetHash = '0x' + createHash('sha256')
    .update(fs.readFileSync('training-data.jsonl'))
    .digest('hex');

  // Run compliance scan (your own logic)
  const score = await runComplianceScan('training-data.jsonl');

  // Anchor result to chain
  const result = await tb.verifyData({
    datasetHash,
    score,
    complianceType: 'GDPR',
  }, 80);

  console.log(`Dataset verified! TX: ${result.txId}`);

  await tb.shutdown();
}

main();
```

**Files:** `sdk/examples/standalone/`

---

## End-to-End Verification

This section defines the complete verification procedure to confirm that all Task 1-7 deliverables work together as an integrated system.

### Prerequisites

- Docker running locally
- Midnight testnet access (WALLET_SEED in env)
- Node.js 20+
- Sufficient tDUST balance for testnet transactions

### Verification Script

```bash
#!/bin/bash
# verify-e2e.sh

set -e

echo "=== Step 1: Contract Compilation ==="
cd contracts
compactc compile ComplianceRegistry.compact .
ls managed/ComplianceRegistry/zkir/verifyDataset.zkir  # Must exist
ls managed/ComplianceRegistry/keys/verifyDataset.prover  # Must exist
echo "PASS: Contract compiles with all circuits"

echo "=== Step 2: Contract Deployment ==="
npx ts-node deploy-compliance-registry.ts
cat deployment.json | jq .contractAddress  # Must have new address
echo "PASS: Contract deployed to testnet"

echo "=== Step 3: SDK Build ==="
cd ../sdk
npm install
npm run build
ls dist/index.js dist/index.mjs dist/index.d.ts  # Must exist
echo "PASS: SDK builds cleanly"

echo "=== Step 4: Unit Tests ==="
npm run test:unit
echo "PASS: All unit tests pass"

echo "=== Step 5: Mock Mode ==="
node -e "
const { Tracebase } = require('./dist/index.js');
(async () => {
  const tb = await Tracebase.init({ seed: 'test', network: 'testnet', mock: true });
  const result = await tb.recordConsent({
    userId: 'user-1', policyId: 'policy-1',
    purposes: ['ml_training'], dataTypes: ['chat'],
  });
  console.log('Mock consent:', result.txId);
  await tb.shutdown();
  console.log('PASS: Mock mode works');
})();
"

echo "=== Step 6: Integration Tests (requires Docker + testnet) ==="
MIDNIGHT_SEED=$WALLET_SEED npm run test:integration
echo "PASS: Integration tests pass"

echo "=== Step 7: Full Pipeline ==="
node -e "
const { Tracebase, generateProofHash } = require('./dist/index.js');
(async () => {
  const tb = await Tracebase.init({
    seed: process.env.MIDNIGHT_SEED,
    network: 'testnet',
  });

  // 7a. Record consent
  const consent = await tb.recordConsent({
    userId: 'e2e-user', policyId: 'e2e-policy',
    purposes: ['ml_training'], dataTypes: ['chat'],
  });
  console.log('Consent TX:', consent.txId);

  // 7b. Verify dataset
  const verify = await tb.verifyData({
    datasetHash: '0x' + 'ab'.repeat(32),
    score: 90,
    complianceType: 'GDPR',
  }, 80);
  console.log('Verify TX:', verify.txId);

  // 7c. Batch anchor
  const batch = tb.createBatch();
  for (let i = 0; i < 5; i++) {
    batch.addConsent(generateProofHash({
      user_id: 'batch-' + i, policy_id: 'p1',
      purposes: ['analytics'], data_types: ['usage'],
    }));
  }
  const batchResult = await batch.submit();
  console.log('Batch TX:', batchResult.txId, 'Root:', batchResult.merkleRoot);

  // 7d. Revoke consent
  const revoke = await tb.revokeConsent('e2e-user', 'ml_training');
  console.log('Revoke TX:', revoke.txId);

  await tb.shutdown();
  console.log('PASS: Full pipeline completed');
})();
"

echo "=== All E2E Verification Steps Passed ==="
```

### Verification Checklist

| # | Check | Status |
|---|-------|--------|
| 1 | `ComplianceRegistry.compact` compiles without errors | [ ] |
| 2 | All circuits generate .zkir and key files | [ ] |
| 3 | Contract deployed to testnet with new address | [ ] |
| 4 | `verifyDataset` circuit passes with score >= threshold | [ ] |
| 5 | `verifyDataset` circuit fails with score < threshold | [ ] |
| 6 | `anchorBatch` stores merkle root on-chain | [ ] |
| 7 | SDK `npm run build` produces CJS + ESM outputs | [ ] |
| 8 | `Tracebase.init()` starts proof server via Docker | [ ] |
| 9 | `Tracebase.init({ mock: true })` works without Docker | [ ] |
| 10 | `shutdown()` stops proof server and closes wallet | [ ] |
| 11 | HeadlessWallet connects to testnet and reports balance | [ ] |
| 12 | Nonce lock serializes concurrent transactions | [ ] |
| 13 | TypeScript MerkleTree produces same root as Python | [ ] |
| 14 | TypeScript MerkleTree validates proofs from Python | [ ] |
| 15 | `generateProofHash` matches Python `generate_proof_hash` | [ ] |
| 16 | `verifyData()` submits proof to testnet, tx confirmed | [ ] |
| 17 | `createBatch().submit()` anchors merkle root to chain | [ ] |
| 18 | Individual proofs from batch are verifiable | [ ] |
| 19 | `recordConsent()` produces anchored consent on-chain | [ ] |
| 20 | `revokeConsent()` updates on-chain consent status | [ ] |
| 21 | All unit tests pass | [ ] |
| 22 | Integration tests pass against testnet | [ ] |
| 23 | `npm pack` produces valid publishable tarball | [ ] |
| 24 | README quickstart example works | [ ] |
| 25 | CI/CD GitHub Actions example is valid YAML | [ ] |

### Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Compact compiler rejects new syntax | Blocks Task 1 | Start with minimal changes, test compilation early. Keep existing circuits intact. |
| Proof server Docker image unavailable | Blocks Task 2 | Support binary mode as fallback. Remote mode for hosted proof servers. |
| Midnight testnet downtime | Blocks integration testing | Mock mode lets all development continue. Run integration tests on schedule. |
| Nonce conflicts in concurrent txs | Data integrity | Nonce lock mechanism serializes wallet operations. |
| Merkle hash mismatch between Python and TS | Proof verification fails | Cross-language test vectors computed upfront and hardcoded in both test suites. |
| Large batch sizes cause proof server OOM | Performance | Default batch max = 1000. Document recommended batch sizes. |

---

## Dependency Map

```
Task 1 (Contract)
  |
  v
Task 2 (Infrastructure) ──> Task 3 (Wallet)
  |                              |
  v                              v
Task 4 (Core Proving) <──────────┘
  |
  v
Task 5 (Consent Methods)
  |
  v
Task 6 (Mock + Testing) ──> Task 7 (Docs + Examples)
```

- Tasks 1 and 2 can start in parallel (contract work does not block Docker manager)
- Task 3 (wallet) depends on Task 2 (proof server URL needed for wallet builder)
- Task 4 depends on Tasks 1 (contract artifacts), 2 (proof server), and 3 (wallet)
- Task 5 depends on Task 4 (uses verify and batch primitives)
- Task 6 depends on Tasks 2-5 (tests all modules)
- Task 7 depends on Task 6 (documents tested API)

---

## Files Owned by Dev1

### New Files to Create

| File | Task | Description |
|------|------|-------------|
| `contracts/ComplianceRegistry.compact` | 1 | New smart contract |
| `contracts/deploy-compliance-registry.ts` | 1 | Deployment script |
| `contracts/src/test-compliance-registry.mjs` | 1 | Contract test vectors |
| `sdk/src/infrastructure/docker-manager.ts` | 2 | Docker container management |
| `sdk/src/infrastructure/proof-server.ts` | 2 | Proof server lifecycle |
| `sdk/src/wallet/headless-wallet.ts` | 3 | Server-side wallet |
| `sdk/src/wallet/networks.ts` | 3 | Network configuration constants |
| `sdk/src/core/verify.ts` | 4 | verifyData() pipeline |
| `sdk/src/core/batch.ts` | 4 | Batch anchoring |
| `sdk/src/crypto/merkle-tree.ts` | 4 | Merkle tree (TS port) |
| `sdk/src/crypto/hash.ts` | 4 | Hashing utilities |
| `sdk/src/consent/consent-manager.ts` | 5 | Consent CRUD methods |
| `sdk/src/mock/mock-provider.ts` | 6 | Mock blockchain |
| `sdk/src/mock/mock-wallet.ts` | 6 | Mock wallet |
| `sdk/src/mock/mock-proof-server.ts` | 6 | Mock proof server |
| `sdk/src/utils/retry.ts` | 4 | Retry logic (ported from Python) |
| `sdk/src/utils/logger.ts` | 2 | Logging utility |
| `sdk/tests/unit/*.test.ts` | 6 | Unit tests (9 files) |
| `sdk/tests/integration/*.test.ts` | 6 | Integration tests (4 files) |
| `sdk/examples/ci-integration/` | 7 | CI/CD example |
| `sdk/examples/express-server/` | 7 | Express example |
| `sdk/examples/standalone/` | 7 | Standalone example |
| `sdk/README.md` | 7 | Documentation |

### Files to Modify

| File | Task | Changes |
|------|------|---------|
| `contracts/deployment.json` | 1 | Updated with new contract address |
| `sdk/package.json` | 2,6 | New dependencies, scripts, exports |
| `sdk/tsconfig.json` | 2 | Adjust target, remove DOM lib |
| `sdk/rollup.config.js` | 6 | Remove browser build, add Node externals |
| `sdk/src/index.ts` | 2,5 | Replace SaaS client with headless SDK |
| `sdk/src/types.ts` | 2-5 | New interfaces for headless SDK |

### Files to Preserve (not modify)

| File | Reason |
|------|--------|
| `contracts/ConsentManager.compact` | Original contract, keep for reference |
| `contracts/managed/ConsentManager/` | Compiled artifacts of original contract |
| `contracts/deploy.ts` | Original deployment script |
| `contracts/wallet-provider.ts` | Reusable wallet provider pattern |
| `backend/app/services/midnight_blockchain_service.py` | Backend reference (not owned by Dev1) |
| `backend/app/services/merkle_tree.py` | Python reference for TS port |
| `backend/app/services/custom_merkle.py` | Python reference for TS port |
