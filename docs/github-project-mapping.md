# GitHub Project Mapping: Tracebase Strategic Pivot

**Last Updated:** After critical blocker resolution
**Status:** Ready for implementation

## Project Board: "Headless AI Compliance Suite"

**Project Type:** GitHub Projects (Beta) with custom fields
**Views:** Kanban (Status), Roadmap (Timeline), Table (All Fields)

### Custom Fields
| Field | Type | Options |
|-------|------|---------|
| Phase | Single Select | Phase 1, Phase 2, Phase 3, Phase 3.5, Phase 4 |
| Component | Single Select | Contract, SDK, Backend, Frontend, CLI, CI/CD, Indexer |
| Owner | Single Select | Dev1, Dev2, Shared |
| Risk | Single Select | Low, Medium, High |
| Effort | Number | Story points (1-13) |
| Status | Single Select | Blocked, Ready, In Progress, Review, Done |

---

## Resolved Blockers Summary

These critical blockers have been investigated and resolved:

| Blocker | Resolution | Impact |
|---------|------------|--------|
| **Hash Function** | SHA-256 via `persistentHash` is correct. Midnight stdlib supports it. | No change to Python Merkle tree needed |
| **Circuit Return Types** | Compact v0.18.0 supports returning `Bytes<32>`, `Boolean`, etc. | Upgrade pragma, update circuits |
| **Midnight SDK** | All packages verified: `@midnight-ntwrk/wallet@5.0.0`, `compact-runtime@0.14.0` | No blocker |
| **Proof Server** | Docker image `midnightnetwork/proof-server` exists and is documented | No blocker |
| **Unlearning Claim** | Reframed as "attestation-backed certificate" not "proof of removal" | Updated Issue #17 |
| **Bundle Size** | Split into `@tracebase/sdk`, `@tracebase/sdk-agent`, `@tracebase/cli` | Added Issue #7a |
| **Indexer Scope** | Broken into 8 separate issues in new Phase 3.5 milestone | 30 story points |

---

## Milestones

### Milestone 1: Commitment-Nullifier Contract (Weeks 1-2)
**Due:** +2 weeks from start
**Owner:** Dev1
**Success Criteria:** Double-spending prevented on testnet with passing test vectors

### Milestone 2: Headless SDK Core (Weeks 3-5)
**Due:** +5 weeks from start
**Owner:** Dev1
**Success Criteria:** SDK generates ZK proofs locally, no data to Tracebase servers

### Milestone 3: Killer Use Cases (Weeks 6-8)
**Due:** +8 weeks from start
**Owner:** Dev1
**Success Criteria:** BOM + Unlearning Cert verifiable by third party

### Milestone 3.5: Indexer Infrastructure (Weeks 7-10)
**Due:** +10 weeks from start
**Owner:** Dev2
**Success Criteria:** Indexer reads all contract events, GraphQL API functional
**Note:** Can run in parallel with Phase 3 (different owner)

### Milestone 4: Dashboard Integration (Weeks 9-12)
**Due:** +12 weeks from start
**Owner:** Dev2
**Success Criteria:** Dashboard shows real chain data via indexer

---

## Issues by Phase

### Phase 1: Commitment-Nullifier Contract

#### Issue #1: Add commitment ledger to smart contract
**Labels:** `contract`, `phase-1`, `breaking-change`
**Milestone:** 1
**Owner:** Dev1
**Effort:** 3
**Risk:** LOW

**Description:**
Add a new ledger to track consent commitments with their creation status.

```compact
pragma language_version >= 0.18.0;  // Updated from 0.17

export ledger commitments: Map<Bytes<32>, Boolean>;
```

**Acceptance Criteria:**
- [ ] Ledger added to `ConsentManager.compact`
- [ ] Pragma updated to `>= 0.18.0`
- [ ] Existing circuits still compile
- [ ] Unit test for ledger insertion

**Notes:**
- Compact v0.18.0 is verified to support `Map<Bytes<32>, Boolean>` (see OpenZeppelin contracts)

---

#### Issue #2: Add nullifier ledger to smart contract
**Labels:** `contract`, `phase-1`, `breaking-change`
**Milestone:** 1
**Owner:** Dev1
**Effort:** 3
**Risk:** LOW

**Description:**
Add ledgers for tracking spent nullifiers and their association with models.

```compact
export ledger nullifiers: Map<Bytes<32>, Boolean>;
export ledger nullifier_to_model: Map<Bytes<32>, Bytes<32>>;
```

**Acceptance Criteria:**
- [ ] Ledgers added to `ConsentManager.compact`
- [ ] Documentation for nullifier scheme
- [ ] Unit test for nullifier insertion

**Dependency:** Issue #1

---

#### Issue #3: Implement createCommitment circuit
**Labels:** `contract`, `phase-1`, `core`
**Milestone:** 1
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW (was MEDIUM - resolved)

**Description:**
Circuit to create a commitment from dataset hash, user ID, and salt using `persistentCommit`.

```compact
pragma language_version >= 0.18.0;
import CompactStandardLibrary;

// Circuits CAN return Bytes<32> in v0.18.0
export circuit createCommitment(
    dataset_hash: Bytes<32>,
    user_id: Uint<32>,
    salt: Bytes<32>
): Bytes<32> {
    // persistentCommit uses SHA-256 internally - compatible with existing Python code
    const commitment = persistentCommit((dataset_hash, user_id), salt);
    commitments.insert(disclose(commitment), true);
    return commitment;
}
```

**Acceptance Criteria:**
- [ ] Circuit compiles with Compact v0.18.0
- [ ] Commitment stored in ledger
- [ ] Test vectors match TypeScript implementation (SHA-256)
- [ ] Salt is never disclosed (remains private)

**Resolved Concerns:**
- ~~Compact return types~~ → v0.18.0 supports `Bytes<32>` returns
- ~~Hash function choice~~ → `persistentCommit` uses SHA-256, matches Python Merkle tree

**Dependency:** Issues #1, #2

---

#### Issue #4: Implement spendCommitment circuit
**Labels:** `contract`, `phase-1`, `core`
**Milestone:** 1
**Owner:** Dev1
**Effort:** 8
**Risk:** MEDIUM (was HIGH)

**Description:**
Circuit to "spend" a commitment when data is used for training, generating a nullifier to prevent double-spending.

```compact
export circuit spendCommitment(
    commitment: Bytes<32>,
    model_id: Bytes<32>,
    // Private inputs (witness):
    dataset_hash: Bytes<32>,
    user_id: Uint<32>,
    salt: Bytes<32>
): Bytes<32> {  // Returns nullifier
    // Verify commitment matches inputs
    const expected = persistentCommit((dataset_hash, user_id), salt);
    assert(expected == commitment, "Invalid commitment witness");

    // Assert commitment exists
    assert(commitments.member(disclose(commitment)), "Unknown commitment");

    // Generate nullifier deterministically
    const nullifier = persistentHash((commitment, model_id));

    // Assert nullifier not already spent
    assert(!nullifiers.member(disclose(nullifier)), "Commitment already spent for this model");

    // Store nullifier
    nullifiers.insert(disclose(nullifier), true);
    nullifier_to_model.insert(disclose(nullifier), disclose(model_id));

    return nullifier;
}
```

**Acceptance Criteria:**
- [ ] Circuit prevents double-spending same commitment for same model
- [ ] Circuit allows same commitment for different models
- [ ] Private inputs remain private
- [ ] Test vector: spend same commitment twice → second fails

**Design Decision:** Nullifier = `persistentHash(commitment || model_id)`. This means:
- Anyone can check if a commitment was used for a specific model (acceptable for audit)
- Same commitment CAN be used for multiple models (different nullifiers)

**Dependency:** Issue #3

---

#### Issue #5: Create cross-language test vectors
**Labels:** `contract`, `sdk`, `testing`, `phase-1`
**Milestone:** 1
**Owner:** Dev1
**Effort:** 3
**Risk:** LOW (was MEDIUM - resolved)

**Description:**
Create test vectors that can be validated in both TypeScript (SDK) and Compact (contract) to ensure hash computations match.

**Hash Function Decision:** SHA-256 via `persistentHash`/`persistentCommit`
- Midnight's `persistentHash` is "guaranteed to consistently use the SHA-256 compression algorithm"
- Existing Python `MerkleTreeService` uses SHA-256 - fully compatible

**Test Cases:**
1. Commitment generation: `persistentCommit((dataset_hash, user_id), salt)`
2. Nullifier generation: `persistentHash((commitment, model_id))`
3. Merkle tree: `persistentHash` for nodes
4. Edge cases: empty salt, max uint32, etc.

**Acceptance Criteria:**
- [ ] JSON file with test vectors at `contracts/test-vectors.json`
- [ ] TypeScript test passes using `crypto.createHash('sha256')`
- [ ] Compact test passes via testnet deployment
- [ ] Document: SHA-256 chosen for stability across upgrades

**Resolved Concerns:**
- ~~SHA-256 vs Poseidon~~ → SHA-256 via `persistentHash` is correct for state data

**Dependency:** Issues #3, #4

---

#### Issue #6: Deploy Phase 1 contract to testnet
**Labels:** `contract`, `devops`, `phase-1`
**Milestone:** 1
**Owner:** Dev1
**Effort:** 2
**Risk:** LOW

**Description:**
Deploy the updated `ConsentManager.compact` to Midnight testnet.

**Acceptance Criteria:**
- [ ] Contract deployed successfully
- [ ] Contract address documented in `contracts/README.md`
- [ ] Basic smoke test passes
- [ ] Update mock blockchain service to match new interface

**Dependency:** Issues #1-5

---

### Phase 2: Headless SDK Core

#### Issue #7: Convert SDK to monorepo structure
**Labels:** `sdk`, `phase-2`, `architecture`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 3
**Risk:** LOW

**Description:**
Convert `sdk/` to a Turborepo monorepo to support multiple packages while keeping bundle sizes small.

```
sdk/
├── packages/
│   ├── sdk/                 # Browser client (~40KB gzip)
│   │   ├── src/
│   │   │   ├── client.ts    # Existing code
│   │   │   ├── modal.ts
│   │   │   └── ...
│   │   └── package.json     # @tracebase/sdk
│   ├── sdk-agent/           # Headless agent (~200KB gzip)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── proof-server.ts
│   │   │   ├── wallet.ts
│   │   │   ├── commitment.ts
│   │   │   ├── merkle.ts
│   │   │   ├── bom.ts
│   │   │   └── unlearning.ts
│   │   └── package.json     # @tracebase/sdk-agent
│   └── cli/                 # CLI (~50KB gzip)
│       ├── src/
│       └── package.json     # @tracebase/cli
├── package.json             # Workspace root
└── turbo.json              # Build config
```

**Acceptance Criteria:**
- [ ] Existing `sdk/` code migrated to `packages/sdk/`
- [ ] `@tracebase/sdk` still works for existing users
- [ ] `@tracebase/sdk-agent` package created (empty shell)
- [ ] `@tracebase/cli` package created (empty shell)
- [ ] Turborepo build working
- [ ] Each package under its size limit

**Rationale:** Resolves bundle size blocker - Docker SDK and proof server code won't bloat browser SDK.

---

#### Issue #8: Port Merkle tree implementation to TypeScript
**Labels:** `sdk`, `phase-2`, `core`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW (was MEDIUM - resolved)

**Description:**
Port `backend/app/services/merkle_tree.py` to TypeScript in `packages/sdk-agent/src/merkle.ts`.

**Hash Function:** SHA-256 (matches Python implementation and Compact `persistentHash`)

```typescript
import { createHash } from 'crypto';

export function sha256(data: Buffer): Buffer {
  return createHash('sha256').update(data).digest();
}

export class MerkleTree {
  // Port all methods from Python MerkleTreeService
  buildTree(hashes: string[]): string;
  getProof(leafHash: string): MerkleProof[];
  verifyProof(leafHash: string, proof: MerkleProof[], root: string): boolean;
  // ...
}
```

**Acceptance Criteria:**
- [ ] TypeScript implementation in `packages/sdk-agent/src/merkle.ts`
- [ ] Same test vectors pass in both Python and TypeScript
- [ ] Proof serialization format matches
- [ ] No external dependencies (use Node.js `crypto`)

**Resolved Concerns:**
- ~~SHA-256 vs Poseidon~~ → SHA-256 is correct, matches `persistentHash`

**Dependency:** Issue #5 (test vectors)

---

#### Issue #9: Implement proof server lifecycle management
**Labels:** `sdk`, `phase-2`, `core`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 8
**Risk:** LOW (was HIGH - resolved)

**Description:**
Implement `packages/sdk-agent/src/proof-server.ts` to manage the Midnight proof server lifecycle.

**Verified:** Docker image exists at `midnightnetwork/proof-server`
```bash
docker run -p 6300:6300 midnightnetwork/proof-server -- midnight-proof-server --network testnet
```

```typescript
interface ProofServerConfig {
  mode: 'docker' | 'external';  // Removed 'binary' - Docker is primary
  port: number;
  autoStart: boolean;
  timeout?: number;
  network: 'testnet' | 'mainnet';
}

class ProofServerManager {
  async start(): Promise<void>;
  async stop(): Promise<void>;
  async healthCheck(): Promise<boolean>;
  async prove(circuit: string, witness: unknown): Promise<Proof>;
}
```

**Acceptance Criteria:**
- [ ] Docker mode: pull and start `midnightnetwork/proof-server`
- [ ] External mode: connect to existing server at URL
- [ ] Graceful shutdown on process exit
- [ ] Health check before proving
- [ ] Timeout handling (default 5 min for proof generation)

**Resolved Concerns:**
- ~~Docker image may not exist~~ → Verified: `midnightnetwork/proof-server` exists
- ~~Binary mode~~ → Removed from scope, Docker-only for MVP

---

#### Issue #10: Implement headless wallet integration
**Labels:** `sdk`, `phase-2`, `core`, `security`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW (was HIGH - resolved)

**Description:**
Implement `packages/sdk-agent/src/wallet.ts` for headless wallet management.

**Verified Packages:**
- `@midnight-ntwrk/wallet@5.0.0` - Active, published 2025-05-12
- `@midnight-ntwrk/wallet-api@5.0.0` - Active

```typescript
import { Wallet } from '@midnight-ntwrk/wallet';

interface WalletConfig {
  seed: string;              // BIP-39 seed phrase
  network: 'testnet' | 'mainnet';
  indexerUrl?: string;
}

class HeadlessWallet {
  static async fromSeed(config: WalletConfig): Promise<HeadlessWallet>;
  async sign(transaction: Transaction): Promise<SignedTransaction>;
  async getAddress(): Promise<string>;
  async getBalance(): Promise<{ dust: bigint; night: bigint }>;
}
```

**Acceptance Criteria:**
- [ ] Create wallet from BIP-39 seed phrase
- [ ] Integrate with `@midnight-ntwrk/wallet` package
- [ ] Never log or expose private keys
- [ ] Sign transactions for Midnight network
- [ ] Handle DUST/NIGHT dual-token for fees

**Deferred:** HashiCorp Vault integration moved to Phase 4 (production hardening)

**Resolved Concerns:**
- ~~@midnight-ntwrk/wallet may not exist~~ → Verified active at v5.0.0

---

#### Issue #11: Implement CommitmentManager class
**Labels:** `sdk`, `phase-2`, `core`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW

**Description:**
Implement `packages/sdk-agent/src/commitment.ts` for commitment-nullifier operations.

```typescript
class CommitmentManager {
  constructor(wallet: HeadlessWallet, proofServer: ProofServerManager);

  async createCommitment(params: {
    datasetHash: string;
    userId: string;
    salt?: string;  // Auto-generate if not provided
  }): Promise<Commitment>;

  async spendCommitment(params: {
    commitment: Commitment;
    modelId: string;
  }): Promise<SpendReceipt>;

  async verifyCommitment(commitment: string): Promise<boolean>;
}
```

**Acceptance Criteria:**
- [ ] Create commitment with auto-generated salt (32 random bytes)
- [ ] Spend commitment generates nullifier
- [ ] Integration with proof server for ZK generation
- [ ] Integration with headless wallet for signing
- [ ] Transaction broadcast to Midnight network

**Dependency:** Issues #8, #9, #10

---

#### Issue #12: Implement TracebaseAgent main class
**Labels:** `sdk`, `phase-2`, `core`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW

**Description:**
Implement `packages/sdk-agent/src/index.ts` as the main entry point.

```typescript
export class TracebaseAgent {
  static async init(config: AgentConfig): Promise<TracebaseAgent>;

  // Core methods
  async createCommitment(params: CommitmentParams): Promise<Commitment>;
  async spendCommitment(params: SpendParams): Promise<SpendReceipt>;
  async verifyCommitment(commitmentId: string): Promise<boolean>;

  // Backward compatibility with consent API
  async recordConsent(params: ConsentParams): Promise<ConsentResult>;
  async revokeConsent(consentId: string): Promise<void>;

  // Lifecycle
  async shutdown(): Promise<void>;
}

// Export from package
export { TracebaseAgent } from './index';
export * from './types';
```

**Acceptance Criteria:**
- [ ] `init()` starts proof server, creates wallet, connects to network
- [ ] All commitment operations functional
- [ ] `shutdown()` stops proof server gracefully
- [ ] Exported from `@tracebase/sdk-agent`

**Dependency:** Issues #9, #10, #11

---

#### Issue #13: Add new types for commitment system
**Labels:** `sdk`, `phase-2`, `types`
**Milestone:** 2
**Owner:** Dev1
**Effort:** 2
**Risk:** LOW

**Description:**
Add TypeScript types to `packages/sdk-agent/src/types.ts`:

```typescript
export interface Commitment {
  id: string;                    // UUID
  datasetHash: string;           // SHA-256 of dataset
  userIdHash: string;            // SHA-256 of user ID (not raw)
  commitment: string;            // The cryptographic commitment (hex)
  createdAt: string;             // ISO timestamp
  blockchainTxId?: string;       // Midnight tx hash
  status: 'pending' | 'confirmed' | 'spent';
}

export interface Nullifier {
  id: string;
  commitmentId: string;
  modelId: string;
  nullifier: string;             // The nullifier value (hex)
  spentAt: string;
  blockchainTxId?: string;
}

export interface SpendReceipt {
  commitment: Commitment;
  nullifier: Nullifier;
  proof: string;                 // ZK proof (hex)
  blockchainTxId: string;
}

export interface AgentConfig {
  seed: string;                  // BIP-39 seed phrase
  network: 'testnet' | 'mainnet';
  proofServer?: {
    mode: 'docker' | 'external';
    port?: number;
    url?: string;                // For external mode
  };
}
```

**Note:** Salt is NOT stored - it's generated once for commitment creation and discarded.

---

### Phase 3: Killer Use Cases

#### Issue #14: Add BOM ledgers to smart contract
**Labels:** `contract`, `phase-3`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 3
**Risk:** LOW

**Description:**
Add ledgers for certified models and their Bill of Materials:

```compact
export ledger certified_models: Map<Bytes<32>, Bytes<32>>;  // model_hash → BOM merkle root
export ledger model_certifier: Map<Bytes<32>, Bytes<32>>;   // model_hash → certifier pubkey
```

**Acceptance Criteria:**
- [ ] Ledgers added to contract
- [ ] Unit test for BOM storage

**Dependency:** Phase 1 complete

---

#### Issue #15: Add unlearning certificate ledger
**Labels:** `contract`, `phase-3`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 3
**Risk:** LOW

**Description:**
Add ledger for unlearning certificates:

```compact
export ledger unlearning_certs: Map<Bytes<32>, Bytes<32>>;  // cert_id → attestation_hash
export ledger cert_metadata: Map<Bytes<32>, (Bytes<32>, Bytes<32>, Bytes<32>)>;  // cert_id → (commitment, model_before, model_after)
```

**Acceptance Criteria:**
- [ ] Ledgers added to contract
- [ ] Unit test for cert storage

**Dependency:** Phase 1 complete

---

#### Issue #16: Implement certifyModel circuit
**Labels:** `contract`, `phase-3`, `core`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 5
**Risk:** MEDIUM

**Description:**
Circuit to certify a model with its Bill of Materials (Merkle root of commitments):

```compact
export circuit certifyModel(
    model_hash: Bytes<32>,
    bom_merkle_root: Bytes<32>,
    certifier_pubkey: Bytes<32>,
    signature: Bytes<64>
): [] {
    // Verify signature from certifier
    assert(verify_signature(certifier_pubkey, signature, (model_hash, bom_merkle_root)),
           "Invalid certifier signature");

    // Store certification
    certified_models.insert(disclose(model_hash), disclose(bom_merkle_root));
    model_certifier.insert(disclose(model_hash), disclose(certifier_pubkey));
}

// Verification circuit (pure, no state change)
export pure circuit verifyModelCertification(
    model_hash: Bytes<32>
): Boolean {
    return certified_models.member(model_hash);
}
```

**Acceptance Criteria:**
- [ ] Model can be certified with BOM Merkle root
- [ ] Certification requires valid signature
- [ ] Certification is publicly verifiable

**Design Note:** BOM verification is done off-chain by rebuilding Merkle tree from commitment list. On-chain we only store the root.

**Dependency:** Issues #14, Phase 1

---

#### Issue #17: Implement issueUnlearningCert circuit (REFRAMED)
**Labels:** `contract`, `phase-3`, `core`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW (was HIGH - reframed)

**Description:**
Circuit to issue an **attestation-backed unlearning certificate**. This records a signed claim of data removal - it does NOT mathematically prove removal.

**Important Framing:**
- This is an **audit certificate**, not a cryptographic proof of absence
- It proves: "Model owner signed a claim that they removed this data"
- It does NOT prove: "The data was actually removed from the model"
- Legal value: Creates non-repudiable audit trail for compliance

```compact
export circuit issueUnlearningCert(
    cert_id: Bytes<32>,
    commitment: Bytes<32>,
    model_before_hash: Bytes<32>,
    model_after_hash: Bytes<32>,
    attester_pubkey: Bytes<32>,
    attestation_signature: Bytes<64>
): [] {
    // Verify commitment exists (proves it was valid consented data)
    assert(commitments.member(disclose(commitment)), "Unknown commitment");

    // Verify attestation signature
    const message = (commitment, model_before_hash, model_after_hash);
    assert(verify_signature(attester_pubkey, attestation_signature, message),
           "Invalid attestation signature");

    // Store certificate - this is an AUDIT RECORD
    const attestation_hash = persistentHash(attestation_signature);
    unlearning_certs.insert(disclose(cert_id), disclose(attestation_hash));
    cert_metadata.insert(disclose(cert_id),
        disclose((commitment, model_before_hash, model_after_hash)));
}
```

**Acceptance Criteria:**
- [ ] Certificate issued for valid commitment
- [ ] Attestation signature verified on-chain
- [ ] Certificate metadata stored for audit
- [ ] Documentation clearly states this is attestation, not proof

**Dependency:** Issues #15, #16

---

#### Issue #18: Implement BOMGenerator SDK class
**Labels:** `sdk`, `phase-3`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW

**Description:**
Implement `packages/sdk-agent/src/bom.ts`:

```typescript
export interface BillOfMaterials {
  modelId: string;
  modelHash: string;
  commitments: string[];         // List of commitment IDs
  merkleRoot: string;            // Merkle root of commitments
  merkleProofs: Map<string, MerkleProof[]>;  // Proofs for each commitment
  createdAt: string;
}

export class BOMGenerator {
  constructor(commitmentManager: CommitmentManager);

  async generate(params: {
    modelId: string;
    modelHash: string;
    commitmentIds: string[];
  }): Promise<BillOfMaterials>;

  async certify(bom: BillOfMaterials): Promise<CertificationResult>;

  async verify(modelHash: string, commitment: string): Promise<{
    verified: boolean;
    proof?: MerkleProof[];
  }>;
}
```

**Acceptance Criteria:**
- [ ] Generate BOM from commitment IDs
- [ ] Build Merkle tree of commitments using SHA-256
- [ ] Submit certification to chain via `certifyModel` circuit
- [ ] Verify individual commitment inclusion via Merkle proof

**Dependency:** Issues #8, #11, #16

---

#### Issue #19: Implement UnlearningService SDK class
**Labels:** `sdk`, `phase-3`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW

**Description:**
Implement `packages/sdk-agent/src/unlearning.ts`:

```typescript
export interface UnlearningCertificate {
  certId: string;
  commitmentId: string;
  modelBeforeHash: string;
  modelAfterHash: string;
  attestation: string;           // Signed by model owner
  attesterPubkey: string;
  issuedAt: string;
  blockchainTxId?: string;
}

export class UnlearningService {
  constructor(wallet: HeadlessWallet, proofServer: ProofServerManager);

  async issueCertificate(params: {
    commitmentId: string;
    modelBeforeHash: string;
    modelAfterHash: string;
  }): Promise<UnlearningCertificate>;
  // Signs attestation with wallet, submits to chain

  async verifyCertificate(certId: string): Promise<{
    valid: boolean;
    certificate?: UnlearningCertificate;
    onChainData?: CertificateMetadata;
  }>;
}
```

**Acceptance Criteria:**
- [ ] Issue certificate with wallet signature as attestation
- [ ] Verify certificate against on-chain data
- [ ] Clear documentation that this is attestation-based

**Dependency:** Issues #11, #17

---

#### Issue #20: Implement CLI commands
**Labels:** `sdk`, `cli`, `phase-3`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW

**Description:**
Implement `packages/cli/src/index.ts`:

```bash
# Commitment operations
tracebase commit --dataset ./data.csv --user-id user123
tracebase spend --commitment <id> --model <hash>
tracebase verify-commitment <id>

# Model certification
tracebase certify --model <hash> --commitments <id1,id2,...>
tracebase verify-model <hash>

# Unlearning
tracebase unlearn --commitment <id> --model-before <hash> --model-after <hash>
tracebase verify-unlearning <cert-id>
```

**Acceptance Criteria:**
- [ ] All commands functional
- [ ] `--json` output option
- [ ] `--config` file support
- [ ] Environment variable support: `TRACEBASE_SEED`, `TRACEBASE_NETWORK`

**Dependency:** Issues #11, #18, #19

---

#### Issue #21: Create GitHub Action for model certification
**Labels:** `ci-cd`, `phase-3`
**Milestone:** 3
**Owner:** Dev1
**Effort:** 5
**Risk:** LOW

**Description:**
Create reusable GitHub Action at `.github/actions/certify-model/`:

```yaml
name: 'Tracebase Model Certification'
description: 'Certify ML model training data provenance'
inputs:
  model-hash:
    description: 'SHA-256 hash of the model file'
    required: true
  commitment-ids:
    description: 'Comma-separated commitment IDs'
    required: true
  midnight-seed:
    description: 'Midnight wallet seed (use secrets)'
    required: true
  network:
    description: 'testnet or mainnet'
    default: 'testnet'
outputs:
  certification-tx:
    description: 'Blockchain transaction ID'
  bom-merkle-root:
    description: 'BOM Merkle root'

runs:
  using: 'composite'
  steps:
    - run: npx @tracebase/cli certify --model ${{ inputs.model-hash }} --commitments ${{ inputs.commitment-ids }} --json
```

**Usage:**
```yaml
- uses: ./.github/actions/certify-model
  with:
    model-hash: ${{ steps.hash.outputs.sha256 }}
    commitment-ids: ${{ steps.training.outputs.commitments }}
    midnight-seed: ${{ secrets.MIDNIGHT_SEED }}
```

**Acceptance Criteria:**
- [ ] Action works on GitHub-hosted Ubuntu runners
- [ ] Proof server started via Docker
- [ ] Outputs certification transaction ID
- [ ] Example workflow in `examples/`

**Dependency:** Issue #20 (CLI)

---

### Phase 3.5: Indexer Infrastructure (NEW)

**Note:** This phase was extracted from the underscoped Issue #23. Can run in parallel with Phase 3 (Dev2).

#### Issue #22: Design indexer database schema
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 3
**Risk:** LOW

**Description:**
Design PostgreSQL schema for indexer:

```sql
-- Commitments from createCommitment circuit
CREATE TABLE commitments (
    id UUID PRIMARY KEY,
    commitment_hash VARCHAR(66) UNIQUE NOT NULL,  -- 0x-prefixed
    block_number BIGINT NOT NULL,
    tx_hash VARCHAR(66) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    indexed_at TIMESTAMP DEFAULT NOW()
);

-- Nullifiers from spendCommitment circuit
CREATE TABLE nullifiers (
    id UUID PRIMARY KEY,
    nullifier_hash VARCHAR(66) UNIQUE NOT NULL,
    commitment_hash VARCHAR(66) REFERENCES commitments(commitment_hash),
    model_id VARCHAR(66) NOT NULL,
    block_number BIGINT NOT NULL,
    tx_hash VARCHAR(66) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

-- Model certifications from certifyModel circuit
CREATE TABLE model_certifications (
    id UUID PRIMARY KEY,
    model_hash VARCHAR(66) UNIQUE NOT NULL,
    bom_merkle_root VARCHAR(66) NOT NULL,
    certifier_pubkey VARCHAR(66) NOT NULL,
    block_number BIGINT NOT NULL,
    tx_hash VARCHAR(66) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

-- Unlearning certificates from issueUnlearningCert circuit
CREATE TABLE unlearning_certificates (
    id UUID PRIMARY KEY,
    cert_id VARCHAR(66) UNIQUE NOT NULL,
    commitment_hash VARCHAR(66) REFERENCES commitments(commitment_hash),
    model_before_hash VARCHAR(66) NOT NULL,
    model_after_hash VARCHAR(66) NOT NULL,
    attestation_hash VARCHAR(66) NOT NULL,
    block_number BIGINT NOT NULL,
    tx_hash VARCHAR(66) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

-- Indexer state tracking
CREATE TABLE indexer_state (
    id INTEGER PRIMARY KEY DEFAULT 1,
    last_indexed_block BIGINT NOT NULL,
    last_indexed_at TIMESTAMP NOT NULL,
    CHECK (id = 1)  -- Singleton table
);
```

**Acceptance Criteria:**
- [ ] Schema supports all contract entities
- [ ] Indexes for common queries
- [ ] Alembic migration created

---

#### Issue #23a: Implement chain event subscription
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 5
**Risk:** MEDIUM

**Description:**
Create indexer service that subscribes to Midnight blockchain events:

```python
# backend/app/services/indexer/subscriber.py
class MidnightSubscriber:
    def __init__(self, node_url: str, contract_address: str):
        self.ws = None
        self.contract_address = contract_address

    async def connect(self):
        """Connect to Midnight node WebSocket"""

    async def subscribe_events(self, from_block: int):
        """Subscribe to contract events from block number"""

    async def on_event(self, event: ContractEvent):
        """Handle incoming contract event"""
```

**Acceptance Criteria:**
- [ ] WebSocket connection to Midnight node
- [ ] Subscribe to specific contract address
- [ ] Parse raw events into typed structures
- [ ] Reconnection logic on disconnect

**Dependency:** Issue #22

---

#### Issue #23b: Implement event parsing and storage
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 5
**Risk:** LOW

**Description:**
Parse contract events and store in PostgreSQL:

```python
# backend/app/services/indexer/parser.py
class EventParser:
    def parse_create_commitment(self, event: RawEvent) -> Commitment:
        """Parse createCommitment circuit output"""

    def parse_spend_commitment(self, event: RawEvent) -> Nullifier:
        """Parse spendCommitment circuit output"""

    def parse_certify_model(self, event: RawEvent) -> ModelCertification:
        """Parse certifyModel circuit output"""

    def parse_unlearning_cert(self, event: RawEvent) -> UnlearningCert:
        """Parse issueUnlearningCert circuit output"""

# backend/app/services/indexer/storage.py
class IndexerStorage:
    async def store_commitment(self, commitment: Commitment): ...
    async def store_nullifier(self, nullifier: Nullifier): ...
    # etc.
```

**Acceptance Criteria:**
- [ ] All contract event types parsed correctly
- [ ] Events stored in database with proper relationships
- [ ] Idempotent storage (re-indexing same block is safe)

**Dependency:** Issues #22, #23a

---

#### Issue #23c: Implement chain reorg handling
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 5
**Risk:** MEDIUM

**Description:**
Handle blockchain reorganizations where indexed blocks become invalid:

```python
class ReorgHandler:
    async def detect_reorg(self, expected_parent_hash: str, actual_parent_hash: str) -> bool:
        """Detect if a reorg occurred"""

    async def handle_reorg(self, reorg_depth: int):
        """Roll back indexed data to before the reorg"""
        # Delete data from last N blocks
        # Re-index from the fork point
```

**Acceptance Criteria:**
- [ ] Detect reorg via parent hash mismatch
- [ ] Roll back indexed data correctly
- [ ] Re-index from fork point
- [ ] Log reorg events for monitoring

**Dependency:** Issues #23a, #23b

---

#### Issue #23d: Implement missed block recovery
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 3
**Risk:** LOW

**Description:**
Recover missed blocks when indexer restarts or falls behind:

```python
class BlockRecovery:
    async def get_last_indexed_block(self) -> int:
        """Get last successfully indexed block from database"""

    async def get_current_chain_height(self) -> int:
        """Get current block height from node"""

    async def backfill_blocks(self, from_block: int, to_block: int):
        """Index historical blocks in batches"""
```

**Acceptance Criteria:**
- [ ] Track last indexed block in database
- [ ] Backfill missing blocks on startup
- [ ] Batch processing for efficiency
- [ ] Progress logging

**Dependency:** Issue #23b

---

#### Issue #23e: Implement GraphQL API layer
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 5
**Risk:** LOW

**Description:**
Expose indexed data via GraphQL API:

```graphql
type Query {
  commitment(hash: String!): Commitment
  commitments(first: Int, after: String): CommitmentConnection

  nullifier(hash: String!): Nullifier
  nullifiersForCommitment(commitmentHash: String!): [Nullifier!]!

  modelCertification(modelHash: String!): ModelCertification

  unlearningCertificate(certId: String!): UnlearningCertificate
  unlearningCertsForCommitment(commitmentHash: String!): [UnlearningCertificate!]!
}

type Commitment {
  hash: String!
  blockNumber: Int!
  txHash: String!
  createdAt: DateTime!
  nullifiers: [Nullifier!]!
  isSpent: Boolean!
}
```

**Acceptance Criteria:**
- [ ] GraphQL schema defined
- [ ] Resolvers implemented with DataLoader for N+1 prevention
- [ ] Pagination support
- [ ] Integration with existing FastAPI app

**Dependency:** Issue #23b

---

#### Issue #23f: Add health monitoring and metrics
**Labels:** `backend`, `indexer`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 3
**Risk:** LOW

**Description:**
Add observability to indexer:

```python
# Prometheus metrics
indexer_blocks_processed = Counter('indexer_blocks_processed_total')
indexer_events_processed = Counter('indexer_events_processed_total', ['event_type'])
indexer_lag_blocks = Gauge('indexer_lag_blocks')
indexer_last_block = Gauge('indexer_last_indexed_block')

# Health endpoint
@router.get("/health/indexer")
async def indexer_health():
    return {
        "status": "healthy",
        "last_indexed_block": await get_last_indexed_block(),
        "chain_height": await get_chain_height(),
        "lag_blocks": chain_height - last_indexed_block
    }
```

**Acceptance Criteria:**
- [ ] Prometheus metrics exposed at `/metrics`
- [ ] Health endpoint at `/health/indexer`
- [ ] Alert thresholds documented (e.g., lag > 100 blocks)

**Dependency:** Issues #23a, #23b

---

#### Issue #23g: Add indexer integration tests
**Labels:** `backend`, `indexer`, `testing`, `phase-3.5`
**Milestone:** 3.5
**Owner:** Dev2
**Effort:** 3
**Risk:** LOW

**Description:**
Create integration tests for indexer with testnet:

```python
@pytest.mark.integration
async def test_index_commitment_event():
    """Test indexing a createCommitment event from testnet"""

@pytest.mark.integration
async def test_reorg_handling():
    """Test indexer handles simulated reorg correctly"""
```

**Acceptance Criteria:**
- [ ] Tests against Midnight testnet
- [ ] Mock mode for CI (without real network)
- [ ] Documented in `backend/tests/integration/README.md`

**Dependency:** Issues #23a-#23f

---

### Phase 4: Dashboard Integration

#### Issue #24: Add commitment tracking to backend API
**Labels:** `backend`, `phase-4`
**Milestone:** 4
**Owner:** Dev2
**Effort:** 3
**Risk:** LOW

**Description:**
Add REST endpoints that proxy to indexer GraphQL:

```python
@router.get("/api/v1/commitments/{hash}")
async def get_commitment(hash: str):
    """Get commitment details from indexer"""

@router.get("/api/v1/models/{hash}/certification")
async def get_model_certification(hash: str):
    """Get model certification from indexer"""

@router.get("/api/v1/unlearning/{cert_id}")
async def get_unlearning_cert(cert_id: str):
    """Get unlearning certificate from indexer"""
```

**Acceptance Criteria:**
- [ ] REST endpoints proxy to GraphQL
- [ ] Consistent error handling
- [ ] OpenAPI documentation

**Dependency:** Issue #23e (GraphQL API)

---

#### Issue #25: Create Model Certifications dashboard page
**Labels:** `frontend`, `phase-4`
**Milestone:** 4
**Owner:** Dev2
**Effort:** 5
**Risk:** LOW

**Description:**
New page at `/models` showing certified models:

- List of certified models with pagination
- BOM details (commitment count, Merkle root)
- Verification status
- Link to on-chain transaction

**Acceptance Criteria:**
- [ ] Page renders model list
- [ ] Detail view shows BOM
- [ ] Link to Midnight explorer

**Dependency:** Issue #24

---

#### Issue #26: Create Unlearning Certificates dashboard page
**Labels:** `frontend`, `phase-4`
**Milestone:** 4
**Owner:** Dev2
**Effort:** 5
**Risk:** LOW

**Description:**
New page at `/unlearning` showing:

- List of unlearning certificates
- Certificate details (commitment, model hashes, attestation)
- Verification status
- Clear labeling that these are attestation-backed, not proofs

**Acceptance Criteria:**
- [ ] Page renders certificate list
- [ ] Detail view shows all metadata
- [ ] Clear UX messaging about attestation nature

**Dependency:** Issue #24

---

#### Issue #27: Create public verification pages
**Labels:** `frontend`, `phase-4`
**Milestone:** 4
**Owner:** Dev2
**Effort:** 5
**Risk:** LOW

**Description:**
Public pages (no auth required) for third-party verification:

- `/verify/model/:hash` - Verify model certification
- `/verify/unlearning/:certId` - Verify unlearning certificate
- `/verify/commitment/:hash` - Verify commitment exists

**Acceptance Criteria:**
- [ ] Pages work without authentication
- [ ] Show on-chain data with explorer links
- [ ] Social sharing metadata (og:image, etc.)

**Dependency:** Issue #24

---

## Summary

### Effort by Phase

| Phase | Issues | Story Points | Calendar Weeks | Owner |
|-------|--------|--------------|----------------|-------|
| Phase 1 | #1-6 | 24 | 2 | Dev1 |
| Phase 2 | #7-13 | 33 | 3 | Dev1 |
| Phase 3 | #14-21 | 36 | 3 | Dev1 |
| Phase 3.5 | #22-23g | 30 | 3 | Dev2 |
| Phase 4 | #24-27 | 18 | 2 | Dev2 |
| **Total** | **28** | **141** | **~10 weeks** | |

**Note:** Phases 3 and 3.5 can run in parallel (different owners), reducing total calendar time.

### Dependency Graph

```
Phase 1 (Dev1):
  #1 → #2 → #3 → #4 → #5 → #6

Phase 2 (Dev1):
  #7 (start immediately)
  #8 ← #5
  #9 (parallel)
  #10 (parallel)
  #11 ← #8, #9, #10
  #12 ← #11
  #13 (parallel)

Phase 3 (Dev1):              Phase 3.5 (Dev2, parallel):
  #14, #15 ← Phase 1           #22 (start immediately)
  #16 ← #14                    #23a ← #22
  #17 ← #15, #16               #23b ← #22, #23a
  #18 ← #8, #11, #16           #23c ← #23a, #23b
  #19 ← #11, #17               #23d ← #23b
  #20 ← #11, #18, #19          #23e ← #23b
  #21 ← #20                    #23f ← #23a, #23b
                               #23g ← all above

Phase 4 (Dev2):
  #24 ← #23e
  #25, #26, #27 ← #24
```

### Risk Summary (Post-Resolution)

| Risk Level | Count | Issues |
|------------|-------|--------|
| LOW | 24 | Most issues after blocker resolution |
| MEDIUM | 4 | #4, #16, #23a, #23c |
| HIGH | 0 | All high-risk blockers resolved |

---

## Next Steps

1. **Create GitHub Milestone** for each phase
2. **Create GitHub Issues** from this document
3. **Create GitHub Project** with custom fields
4. **Assign Dev1** to Phase 1 issues
5. **Assign Dev2** to Phase 3.5 issues (can start after schema design)

---

## References

- [Midnight Documentation](https://docs.midnight.network/)
- [Compact Standard Library](https://docs.midnight.network/develop/reference/compact/compact-std-library/exports)
- [OpenZeppelin Compact Contracts](https://github.com/OpenZeppelin/compact-contracts)
- [Midnight Proof Server](https://docs.midnight.network/develop/tutorial/using/proof-server)
- [Critical Blockers Resolution](./critical-blockers-resolution.md)
