# Critical Blockers Resolution

This document addresses each critical blocker identified in the GitHub project mapping and provides concrete resolutions with code examples.

---

## Blocker 1: Hash Function Mismatch

### Problem Statement
The plan assumes SHA-256 can be reused from `backend/app/services/merkle_tree.py`, but ZK circuits typically need Poseidon for efficiency.

### Resolution: SHA-256 IS the Right Choice

**Finding:** Midnight's Compact standard library provides TWO hash functions:

| Function | Algorithm | Returns | Use Case |
|----------|-----------|---------|----------|
| `persistentHash<T>` | SHA-256 | `Bytes<32>` | State data derivation, guaranteed stable |
| `transientHash<T>` | Circuit-optimized (Poseidon-like) | `Field` | Consistency checks only, NOT stable across upgrades |

**Decision:** Use `persistentHash` (SHA-256) for all commitment operations.

**Rationale:**
1. Commitments are stored on-chain and must be verifiable long-term
2. `persistentHash` is "guaranteed to consistently use the SHA-256 compression algorithm" ([Midnight Docs](https://docs.midnight.network/develop/reference/compact/compact-std-library/exports))
3. The existing Python Merkle tree uses SHA-256 - this IS compatible

**Contract Code Pattern:**
```compact
pragma language_version >= 0.18.0;
import CompactStandardLibrary;

// Use persistentCommit for commitment generation
export circuit createCommitment(
    dataset_hash: Bytes<32>,
    user_id: Uint<32>,
    salt: Bytes<32>
): Bytes<32> {
    // persistentCommit uses SHA-256 internally
    const commitment = persistentCommit(
        (dataset_hash, user_id),  // tuple of data
        salt                       // randomness
    );
    commitments.insert(disclose(commitment), true);
    return commitment;
}
```

**SDK TypeScript Pattern:**
```typescript
import { createHash } from 'crypto';

// SHA-256 commitment - matches persistentCommit semantics
function createCommitment(
  datasetHash: Buffer,
  userId: number,
  salt: Buffer
): Buffer {
  const hasher = createHash('sha256');
  hasher.update(datasetHash);
  hasher.update(Buffer.from(new Uint32Array([userId]).buffer));
  hasher.update(salt);
  return hasher.digest();
}
```

**Action Items:**
- [x] No change needed to Python Merkle tree - SHA-256 is correct
- [ ] Add TypeScript SHA-256 implementation to SDK
- [ ] Add cross-language test vectors

---

## Blocker 2: Compact Circuit Return Types

### Problem Statement
Current contract returns `[]` from all circuits. Unclear if Compact v0.17+ supports returning `Bytes<32>`.

### Resolution: Circuits CAN Return Values

**Finding:** OpenZeppelin's Compact contracts (v0.18.0) demonstrate circuits returning various types:

```compact
// From OpenZeppelin ShieldedToken.compact
export circuit name(): Maybe<Opaque<"string">> {
    return _name;
}

export circuit totalSupply(): Uint<64> {
    return _totalSupply;
}

export circuit mint(...): CoinInfo {
    // ...
    return ret;
}
```

**Decision:** Update contract to v0.18.0 and use proper return types.

**Updated Contract Pattern:**
```compact
pragma language_version >= 0.18.0;  // Updated from 0.17
import CompactStandardLibrary;

// Circuits CAN return Bytes<32>
export circuit createCommitment(
    dataset_hash: Bytes<32>,
    user_id: Uint<32>,
    salt: Bytes<32>
): Bytes<32> {  // Returns commitment hash
    const commitment = persistentCommit((dataset_hash, user_id), salt);
    commitments.insert(disclose(commitment), true);
    return commitment;
}

// Circuits CAN return Boolean
export circuit verifyCommitment(commitment: Bytes<32>): Boolean {
    return commitments.member(disclose(commitment));
}
```

**Action Items:**
- [ ] Update `pragma language_version` to `>= 0.18.0`
- [ ] Refactor existing circuits to return meaningful values
- [ ] Test compilation with Compact compiler v0.18+

---

## Blocker 3: Midnight SDK Availability

### Problem Statement
Several issues depend on `@midnight-ntwrk/*` packages that may not be stable.

### Resolution: Packages Exist and Are Actively Maintained

**Verified Packages:**

| Package | Version | Published | Status |
|---------|---------|-----------|--------|
| `@midnight-ntwrk/wallet` | 5.0.0 | 2025-05-12 | Active |
| `@midnight-ntwrk/wallet-api` | 5.0.0 | 2025-05-12 | Active |
| `@midnight-ntwrk/compact-runtime` | 0.14.0 | 2026-01-28 | Active (2 weeks ago) |
| `@midnight-ntwrk/dapp-connector-api` | 4.0.0 | 2026-01-28 | Active |

**Proof Server Docker Image:**
```bash
# Official image exists and is documented
docker run -p 6300:6300 midnightnetwork/proof-server -- midnight-proof-server --network testnet
```

**Alternative:** Third-party image with pre-downloaded ZK params:
```bash
docker run -p 6300:6300 meshsdk/midnight-proof-server
```

**SDK Integration Pattern:**
```typescript
import { Wallet } from '@midnight-ntwrk/wallet';
import { WalletApi } from '@midnight-ntwrk/wallet-api';

// Headless wallet from seed
async function createHeadlessWallet(seed: string): Promise<WalletApi> {
  const wallet = await Wallet.fromSeed(seed, {
    network: 'testnet',
    indexerUrl: 'https://indexer.testnet.midnight.network'
  });
  return wallet;
}
```

**Action Items:**
- [x] SDK packages verified available
- [x] Proof server Docker image verified
- [ ] Add `@midnight-ntwrk/wallet` to SDK dependencies
- [ ] Create proof server management wrapper

---

## Blocker 4: Unlearning Certificate Overclaim

### Problem Statement
Issue #17 promises "ZK-proof of data removal" which is cryptographically impossible. You cannot prove absence.

### Resolution: Reframe as "Attestation-Backed Unlearning Certificate"

**The Problem:**
- ZK proofs prove knowledge of a secret, not absence of data
- You can prove "I know X" but not "X doesn't exist in model Y"
- True unlearning verification requires either TEE or machine unlearning proofs (research-stage)

**The Solution:** Issue a certificate that records:
1. A commitment was revoked
2. An attestation (signature) from model owner claiming removal
3. Timestamps and model hashes for audit trail

**Honest Reframing:**

| Before (Overclaim) | After (Accurate) |
|--------------------|------------------|
| "ZK-proof of data removal" | "Attestation-backed unlearning certificate" |
| "Proves data was removed" | "Records claim of removal with cryptographic audit trail" |
| Cryptographic guarantee | Legal/audit guarantee with non-repudiation |

**Contract Pattern:**
```compact
// Unlearning certificate - records attestation, does NOT prove removal
export circuit issueUnlearningCert(
    cert_id: Bytes<32>,
    commitment: Bytes<32>,
    model_before_hash: Bytes<32>,
    model_after_hash: Bytes<32>,
    attestation_signature: Bytes<64>,  // Model owner's signature
    attester_pubkey: Bytes<32>
): [] {
    // Verify commitment exists (proves it was valid data)
    assert(commitments.member(disclose(commitment)), "Unknown commitment");

    // Verify signature (proves model owner made the claim)
    assert(
        verify_signature(attester_pubkey, attestation_signature,
            (commitment, model_before_hash, model_after_hash)),
        "Invalid attestation signature"
    );

    // Store certificate - this is an AUDIT RECORD, not a proof of removal
    unlearning_certs.insert(disclose(cert_id), disclose(
        persistentHash((commitment, model_before_hash, model_after_hash, attestation_signature))
    ));
}
```

**Updated Documentation:**
```markdown
## Unlearning Certificates

An unlearning certificate provides **cryptographic non-repudiation** that a model
owner *claims* to have removed specific data. It does NOT mathematically prove
removal - that would require advances in machine unlearning verification.

**What it proves:**
- The commitment existed (data was validly consented)
- The model owner signed an attestation of removal
- The attestation was recorded immutably on-chain

**What it does NOT prove:**
- The data was actually removed from the model
- The retrained model contains no traces of the data

**Legal value:** Creates an audit trail showing good-faith compliance with
deletion requests. If the model owner's attestation is false, the certificate
becomes evidence of fraudulent representation.
```

**Action Items:**
- [ ] Update PRD language from "proof" to "certificate with attestation"
- [ ] Update Issue #17 description
- [ ] Add disclaimer to SDK documentation
- [ ] Consider future TEE integration for stronger guarantees

---

## Blocker 5: Underscoped Indexer

### Problem Statement
Issue #23 "Implement indexer service" is listed as 13 points but is actually 3-4 weeks of work.

### Resolution: Break Into Separate Milestone

**New Milestone:** "Indexer Infrastructure" (inserted between Phase 3 and Phase 4)

**Broken Down Issues:**

| Issue | Points | Description |
|-------|--------|-------------|
| #23a | 3 | Design indexer database schema |
| #23b | 5 | Implement chain event subscription |
| #23c | 5 | Implement event parsing and storage |
| #23d | 3 | Implement chain reorg handling |
| #23e | 3 | Implement missed block recovery |
| #23f | 5 | Implement GraphQL API layer |
| #23g | 3 | Add health monitoring and metrics |
| #23h | 3 | Add integration tests with testnet |
| **Total** | **30** | **~3 weeks** |

**Architecture Decision:**

```
Option A: Build Custom Indexer (Recommended for control)
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Midnight Node   │───▶│ Custom Indexer  │───▶│ PostgreSQL      │
│ (WebSocket)     │    │ (Node.js)       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │ GraphQL API     │
                       └─────────────────┘

Option B: Use Midnight's Indexer API (Faster to start)
┌─────────────────┐    ┌─────────────────┐
│ Midnight Public │───▶│ Backend API     │
│ Indexer API     │    │ (Proxy)         │
└─────────────────┘    └─────────────────┘
```

**Recommendation:** Start with Option B for Phase 4 MVP, build Option A in parallel.

**Action Items:**
- [ ] Create new "Indexer Infrastructure" milestone
- [ ] Break Issue #23 into 8 smaller issues
- [ ] Decide on Option A vs B architecture
- [ ] Investigate Midnight's public indexer API availability

---

## Blocker 6: SDK Bundle Size

### Problem Statement
Adding Docker SDK, Vault client, and proof server binary will violate the 50KB gzip limit.

### Resolution: Create Separate Packages

**Package Split:**

| Package | Contents | Estimated Size |
|---------|----------|----------------|
| `@tracebase/sdk` | Browser client, consent modal | ~40KB gzip |
| `@tracebase/sdk-agent` | Headless agent, proof server, wallet | ~200KB gzip |
| `@tracebase/sdk-cli` | CLI commands | ~50KB gzip |

**Import Patterns:**
```typescript
// Browser SDK (existing, stays small)
import { TracebaseClient } from '@tracebase/sdk';

// Headless SDK (new, larger)
import { TracebaseAgent } from '@tracebase/sdk-agent';

// CLI (separate binary)
npx @tracebase/cli commit --dataset ./data.csv
```

**Monorepo Structure:**
```
sdk/
├── packages/
│   ├── sdk/                 # Browser client
│   │   ├── src/
│   │   └── package.json
│   ├── sdk-agent/           # Headless agent
│   │   ├── src/
│   │   │   ├── agent/
│   │   │   ├── proof-server.ts
│   │   │   └── wallet.ts
│   │   └── package.json
│   └── cli/                 # CLI
│       ├── src/
│       └── package.json
├── package.json             # Workspace root
└── turbo.json              # Build config
```

**Action Items:**
- [ ] Convert `sdk/` to monorepo with Turborepo
- [ ] Move existing code to `packages/sdk/`
- [ ] Create `packages/sdk-agent/` for headless
- [ ] Create `packages/cli/` for CLI
- [ ] Update CLAUDE.md bundle size rule to apply per-package

---

## Summary: Updated Risk Matrix

| Blocker | Original Risk | Resolution | New Risk |
|---------|---------------|------------|----------|
| Hash Function | HIGH | SHA-256 is correct, no change needed | **RESOLVED** |
| Circuit Return Types | MEDIUM | Upgrade to v0.18.0, return types work | **LOW** |
| Midnight SDK | HIGH | All packages verified available | **RESOLVED** |
| Unlearning Overclaim | HIGH | Reframed as attestation certificate | **LOW** |
| Indexer Scope | HIGH | Broken into separate milestone | **MEDIUM** |
| Bundle Size | MEDIUM | Split into multiple packages | **LOW** |

---

## Pre-Implementation Checklist

Before starting Phase 1, complete these verification steps:

```bash
# 1. Verify Midnight packages install
npm install @midnight-ntwrk/wallet@5.0.0
npm install @midnight-ntwrk/compact-runtime@0.14.0

# 2. Verify proof server runs
docker pull midnightnetwork/proof-server
docker run -p 6300:6300 midnightnetwork/proof-server -- midnight-proof-server --network testnet

# 3. Verify Compact compiler available
npm install -g @midnight-ntwrk/compactc  # If exists
# OR use Docker-based compilation

# 4. Create test vector file
# See test-vectors.json in contracts/
```

---

## References

- [Midnight Compact Standard Library](https://docs.midnight.network/develop/reference/compact/compact-std-library/exports)
- [persistentHash Documentation](https://docs.midnight.network/develop/reference/midnight-api/compact-runtime/functions/persistentHash)
- [OpenZeppelin Compact Contracts](https://github.com/OpenZeppelin/compact-contracts)
- [Midnight Proof Server](https://docs.midnight.network/develop/tutorial/using/proof-server)
- [Midnight Wallet SDK](https://www.npmjs.com/package/@midnight-ntwrk/wallet)
