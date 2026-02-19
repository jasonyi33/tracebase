# Tracebase Smart Contracts

Midnight blockchain smart contracts for the Tracebase compliance suite, written in [Compact](https://docs.midnight.network/develop/tutorial/building/compact/).

## Contract: ConsentManager

**File:** `ConsentManager.compact`
**Pragma:** `>= 0.18.0`

### Ledgers (8)

| Ledger | Type | Purpose |
|--------|------|---------|
| `nonce` | `Counter` | State change tracking |
| `owner_id` | `Uint<32>` | Contract owner identifier |
| `consent_records` | `Map<Uint<32>, Bytes<32>>` | User ID to consent commitment |
| `policy_versions` | `Map<Uint<32>, Bytes<32>>` | Policy ID to policy commitment |
| `user_consents` | `Map<Uint<32>, Map<Uint<32>, Boolean>>` | User to purpose consent status |
| `commitments` | `Map<Bytes<32>, Boolean>` | Dataset provenance commitments |
| `nullifiers` | `Map<Bytes<32>, Boolean>` | Spent commitment nullifiers |
| `nullifier_to_model` | `Map<Bytes<32>, Bytes<32>>` | Nullifier to model ID mapping |

### Circuits (7)

| Circuit | Purpose | Phase |
|---------|---------|-------|
| `record_consent` | Store a consent data commitment | Phase 0 |
| `revoke_consent` | Revoke consent for a specific purpose | Phase 0 |
| `update_policy` | Store a new policy commitment | Phase 0 |
| `verify_consent` | Verify consent is active via ZK proof | Phase 0 |
| `batch_anchor` | Anchor a batch of consent records | Phase 0 |
| `createCommitment` | Create a dataset-user provenance commitment | Phase 1 |
| `spendCommitment` | Link a commitment to a model via nullifier | Phase 1 |

### Commitment-Nullifier Scheme (Phase 1)

The commitment-nullifier pattern enables dataset provenance tracking — proving that an AI model was trained on properly consented data without revealing the underlying consent details.

**Flow:**
1. **Create:** `createCommitment(dataset_hash, user_id, salt)` generates a commitment using `persistentCommit`. The salt stays private.
2. **Spend:** `spendCommitment(commitment, model_id, ...)` links the commitment to a model by producing a nullifier via `persistentHash`. Double-spend per model is prevented.

**Privacy guarantees:**
- `salt` is never disclosed — it stays in the ZK circuit
- Only commitment and nullifier hashes appear on-chain
- The prover demonstrates knowledge of the preimage without revealing it

### Test Vectors

Cross-language test vectors are in `test-vectors.json`. Validators:
- **Node.js:** `node src/test-vectors.mjs`
- **Python:** `cd backend && pytest tests/test_commitment_vectors.py`

Note: Test vectors use SHA-256 for canonical commitment/nullifier computation. Actual on-chain `persistentCommit`/`persistentHash` may use different serialization — vectors will be verified against testnet when deployed.

## Deployment

### Prerequisites
- Midnight proof server running
- Funded testnet wallet
- Node.js 18+

### Deploy to Testnet
```bash
node src/deploy.mjs
```

Testnet deployment is deferred until the proof server and funded wallet are available. See `src/deploy.mjs` for the deployment script.

## Development

### Validate Contract Syntax
Use the Midnight MCP server (configured in `.mcp.json`) for hosted Compact compiler access:
- `midnight-compile-contract` — validate syntax (fast mode ~1-2s, full ZK compile ~10-30s)
- `midnight-review-contract` — 15 static security checks
- `midnight-get-latest-syntax` — verify syntax for current Compact version
