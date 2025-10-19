# Consent Anchoring Process

This document describes how Tracebase anchors consent records to the Midnight blockchain.

## Overview

Anchoring consent records to the blockchain provides an immutable and verifiable record of user consent. This is critical for demonstrating compliance with data protection regulations and ensuring the integrity of consent records.

## Process Flow

1. **Consent Collection**
   - User provides consent through a web application or mobile app
   - The consent record is created in the database with `status: "pending_anchor"`
   - A cryptographic hash of the consent record is generated

2. **Batch Processing**
   - Individual consent records are collected into batches
   - A Merkle tree is built from the hashes of all consent records in the batch
   - The Merkle root is calculated, representing the entire batch

3. **Blockchain Anchoring**
   - The Merkle root is submitted to the Midnight blockchain
   - The `ConsentAnchor` smart contract records this root on-chain
   - A transaction ID is returned

4. **Record Update**
   - All consent records in the batch are updated with:
     - The blockchain transaction ID
     - Their specific Merkle path/proof
     - `status: "anchored"`
     - `anchored_at: <timestamp>`

## Benefits of Batch Anchoring

- **Efficiency**: Many consents can be anchored in a single blockchain transaction
- **Cost**: Reduces blockchain transaction fees
- **Scalability**: Can handle millions of consent records with minimal blockchain footprint

## Merkle Tree Implementation

```typescript
// Example Merkle tree implementation
import { MerkleTree } from 'merkletreejs';
import { SHA256 } from 'crypto-js';

class ConsentAnchoringService {
  private pendingConsents: ConsentRecord[] = [];
  
  async anchorBatch() {
    // Get all pending consents
    const consents = await this.getPendingConsents();
    
    if (consents.length === 0) {
      return;
    }
    
    // Extract hashes from consents
    const leaves = consents.map(consent => consent.proofHash);
    
    // Build Merkle tree
    const tree = new MerkleTree(leaves, SHA256, { sortPairs: true });
    
    // Get Merkle root
    const root = tree.getRoot().toString('hex');
    
    // Anchor root to blockchain
    const txId = await this.anchorToBlockchain(root);
    
    // Update all consents with their proofs
    await Promise.all(consents.map(async (consent, index) => {
      const proof = tree.getProof(leaves[index]);
      await this.updateConsent(consent.consentId, {
        status: 'anchored',
        blockchainTxId: txId,
        merklePath: proof.map(p => p.data.toString('hex')),
        anchoredAt: new Date()
      });
    }));
    
    return {
      txId,
      batchSize: consents.length,
      merkleRoot: root
    };
  }
}
```

## Verification Process

To verify a consent record:

1. Retrieve the consent record and its Merkle proof
2. Calculate the hash of the consent record
3. Use the Merkle proof to verify that the hash is part of the anchored Merkle root
4. Check the Merkle root against the blockchain record

This process allows anyone to verify that a specific consent record was included in a batch without needing access to other consents in the batch.

## Error Handling

If blockchain anchoring fails:

1. The system will retry up to 3 times with exponential backoff
2. If still unsuccessful, consents remain in `pending_anchor` status
3. The next batch anchoring process will include these consents
4. Admin alerts are generated for persistent anchoring failures