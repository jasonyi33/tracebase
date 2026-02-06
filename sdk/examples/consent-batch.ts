/**
 * Example: Consent Batch Anchoring
 *
 * Demonstrates how to collect many consent hashes into a Merkle tree
 * and anchor the root on-chain in a single transaction.
 *
 * Run:  npx ts-node examples/consent-batch.ts
 */

import { Tracebase, ConsentBatch, MerkleTree, generateProofHash } from '../src';

async function main() {
  const tb = await Tracebase.init({
    seed: 'batch-example-seed',
    network: 'testnet',
    mock: true,
  });

  // ── 1. High-level: recordConsentBatch() ────────────────────────────────
  //    Records each consent individually AND anchors a shared Merkle root.

  const { batchResult, consents } = await tb.recordConsentBatch([
    {
      userId: 'user-1',
      policyId: 'pol-1',
      purposes: ['ml_training'],
      dataTypes: ['text'],
    },
    {
      userId: 'user-2',
      policyId: 'pol-1',
      purposes: ['analytics'],
      dataTypes: ['events'],
    },
    {
      userId: 'user-3',
      policyId: 'pol-2',
      purposes: ['ml_training', 'personalization'],
      dataTypes: ['images', 'text'],
    },
  ]);

  console.log('═══ High-level batch ═══');
  console.log(`  Merkle root : ${batchResult.merkleRoot}`);
  console.log(`  Batch txId  : ${batchResult.txId}`);
  consents.forEach((c, i) => {
    console.log(`  consent[${i}]  : ${c.consentId}  hash=${c.proofHash.slice(0, 18)}…`);
  });
  console.log();

  // ── 2. Low-level: manual ConsentBatch ──────────────────────────────────
  //    Useful when you already have hashes from an external system.

  const batch = tb.createBatch({ maxSize: 500 });

  // Add pre-computed hashes
  batch.addHash('0x' + 'aa'.repeat(32));
  batch.addHash('0x' + 'bb'.repeat(32));
  batch.addHash('0x' + 'cc'.repeat(32));

  // Or add a consent hash computed from data
  const consentHash = generateProofHash({
    consent_id: 'user-4-consent',
    user_id: 'user-4',
    purposes: ['research'],
  });
  batch.addConsent(consentHash);

  console.log('═══ Manual batch ═══');
  console.log(`  Items       : ${4}`);
  console.log(`  Merkle root : ${batch.getMerkleRoot()}`);

  const submitted = await batch.submit(tb.txContext);
  console.log(`  Batch txId  : ${submitted.txId}`);
  console.log();

  // ── 3. Standalone MerkleTree usage ─────────────────────────────────────
  //    The tree matches the Python backend exactly.

  const tree = new MerkleTree();
  tree.addLeaf('hello');
  tree.addLeaf('world');
  tree.makeTree();

  console.log('═══ Standalone MerkleTree ═══');
  console.log(`  Root  : ${tree.getMerkleRoot()}`);
  console.log(`  Proof : ${JSON.stringify(tree.getProof(0))}`);
  console.log();

  // ── 4. generateProofHash — deterministic consent hashing ───────────────
  const hash = generateProofHash({
    consent_id: 'test-123',
    user_id: 'user-456',
    purposes: ['ml_training'],
  });
  console.log(`═══ Proof hash ═══`);
  console.log(`  ${hash}`);
  // matches Python: 0xa1f8c195c8a8edb0370c950b8d2a3dcba46f2cd49ef8b4ad69073a93ef4e360e

  await tb.shutdown();
}

main().catch(console.error);
