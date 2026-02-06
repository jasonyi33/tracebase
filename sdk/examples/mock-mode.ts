/**
 * Example: Mock Mode — full SDK lifecycle without Docker or blockchain.
 *
 * Run:  npx ts-node examples/mock-mode.ts
 */

import { Tracebase } from '../src';

async function main() {
  // ── 1. Initialize in mock mode ─────────────────────────────────────────
  const tb = await Tracebase.init({
    seed: 'example-seed-not-a-real-wallet',
    network: 'testnet',
    mock: true,
    logLevel: 'info',
  });

  console.log('✅ Tracebase initialized (mock mode)\n');

  // ── 2. Record a single consent ─────────────────────────────────────────
  const consent = await tb.recordConsent({
    userId: 'user-alice',
    policyId: 'policy-gdpr-v3',
    purposes: ['ml_training', 'analytics'],
    dataTypes: ['text', 'images'],
    retentionPeriod: '2y',
  });

  console.log('Consent recorded:');
  console.log(`  consentId : ${consent.consentId}`);
  console.log(`  proofHash : ${consent.proofHash}`);
  console.log(`  txId      : ${consent.txId}\n`);

  // ── 3. Verify a dataset ────────────────────────────────────────────────
  const result = await tb.verifyData(
    {
      datasetHash: '0x' + 'ab'.repeat(32),
      score: 88,
      complianceType: 'GDPR',
    },
    70,
  );

  console.log('Dataset verification:');
  console.log(`  status : ${result.status}`);
  console.log(`  txId   : ${result.txId}\n`);

  // ── 4. Revoke consent ──────────────────────────────────────────────────
  const revoke = await tb.revokeConsent('user-alice', 'ml_training', 'user requested');
  console.log('Revoked consent:');
  console.log(`  txId   : ${revoke.txId}\n`);

  // ── 5. Batch multiple consents ─────────────────────────────────────────
  const batchResult = await tb.recordConsentBatch([
    {
      userId: 'user-bob',
      policyId: 'policy-ccpa-v1',
      purposes: ['personalization'],
      dataTypes: ['preferences'],
    },
    {
      userId: 'user-carol',
      policyId: 'policy-lgpd-v2',
      purposes: ['analytics'],
      dataTypes: ['usage_data'],
    },
  ]);

  console.log('Batch anchored:');
  console.log(`  merkleRoot : ${batchResult.batchResult.merkleRoot}`);
  console.log(`  batchTxId  : ${batchResult.batchResult.txId}`);
  console.log(`  consents   : ${batchResult.consents.length}\n`);

  // ── 6. Manual batch via createBatch() ──────────────────────────────────
  const batch = tb.createBatch({ maxSize: 100 });
  batch.addHash(consent.proofHash);
  batch.addHash('0x' + 'cd'.repeat(32));
  batch.addHash('0x' + 'ef'.repeat(32));

  console.log(`Batch Merkle root (3 items): ${batch.getMerkleRoot()}`);

  const submitted = await batch.submit(tb.txContext);
  console.log(`Batch submitted: txId=${submitted.txId}, batchSize=${submitted.batchSize}\n`);

  // ── 7. Shutdown ────────────────────────────────────────────────────────
  await tb.shutdown();
  console.log('✅ Tracebase shut down cleanly');
}

main().catch(console.error);
