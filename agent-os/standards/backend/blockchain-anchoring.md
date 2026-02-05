# Blockchain Anchoring

Batch consent hashes every 15 minutes to minimize blockchain costs. Never anchor per-request.

## Batch Processing Flow

1. **Cron job** runs every 15 minutes
2. Fetch all consents with `status='pending_anchor'`
3. Build **Merkle tree** of consent proof hashes
4. Anchor **Merkle root** to Midnight blockchain (1 transaction)
5. Update all consents with `blockchain_tx_id` and `merkle_proof` path
6. Set `status='anchored'` and `anchored_at` timestamp

```python
# Pseudocode
async def anchor_pending_consents():
    pending = await db.query(
        "SELECT * FROM consent_events WHERE status='pending_anchor'"
    )

    if not pending:
        return

    # Build Merkle tree
    proof_hashes = [c.proof_hash for c in pending]
    merkle_tree = MerkleTree(proof_hashes)
    root_hash = merkle_tree.get_root()

    # Anchor to blockchain
    tx_id = await midnight_client.anchor_hash(root_hash)

    # Update all consents with proof
    for i, consent in enumerate(pending):
        merkle_proof = merkle_tree.get_proof(i)
        await db.update_consent(
            consent.id,
            blockchain_tx_id=tx_id,
            merkle_proof=merkle_proof,
            status='anchored',
            anchored_at=now()
        )
```

## Consent Status Lifecycle

```
POST /consent → status='pending_anchor'
                      ↓
              [15 min batch window]
                      ↓
              status='anchored' + blockchain_tx_id
```

## Failure Handling

If blockchain anchoring fails:
- **Auto-retry** with exponential backoff (30 min, 1 hour, 2 hours...)
- **Alert admin** if failing for >1 hour
- Consent stays `pending_anchor` until successful
- API responses still return `pending_anchor` status (not an error)

```python
# Response for pending consent
{
  "consent_id": "uuid",
  "status": "pending_anchor",  # Not yet on blockchain
  "proof_hash": "0x...",
  "blockchain_tx_id": null
}

# Response after anchoring
{
  "consent_id": "uuid",
  "status": "anchored",
  "proof_hash": "0x...",
  "blockchain_tx_id": "midnight-tx-abc123",
  "merkle_proof": ["0xhash1", "0xhash2"]
}
```

## Database Fields

Store these per consent:
- `proof_hash` - SHA-256 of consent JSON (computed on creation)
- `blockchain_tx_id` - Midnight transaction ID (null until anchored)
- `merkle_proof` - JSONB array of hashes for Merkle path
- `block_number` - Midnight block number
- `anchored_at` - Timestamp of blockchain confirmation
- `status` - 'pending_anchor' or 'anchored'

## Why Batching

Individual blockchain transactions cost ~$0.10 each. Batching 100 consents into one Merkle root:
- **Without batching:** 100 consents × $0.10 = $10.00
- **With batching:** 1 transaction = $0.10 (100x cheaper)

Batching also allows API to respond in <200ms (blockchain takes seconds to confirm).

## Merkle Proof Verification

Anyone can verify a consent is in the batch:
1. Get consent's `proof_hash` and `merkle_proof` path
2. Compute Merkle root from proof
3. Compare to on-chain root hash in `blockchain_tx_id`
4. If match → consent is verified
