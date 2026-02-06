/**
 * Example: Dataset Compliance Verification
 *
 * Demonstrates ZK-proven dataset compliance scoring.
 * In production the score comes from your AI compliance scanner;
 * here we just pass it directly.
 *
 * Run:  npx ts-node examples/verify-dataset.ts
 */

import { Tracebase } from '../src';

async function main() {
  const tb = await Tracebase.init({
    seed: 'verify-example-seed',
    network: 'testnet',
    mock: true,
  });

  // ── Passing verification ──────────────────────────────────────────────
  const pass = await tb.verifyData(
    {
      datasetHash: '0x' + 'ab'.repeat(32),
      score: 92,
      complianceType: 'GDPR',
    },
    70, // threshold
  );

  console.log('═══ Passing dataset ═══');
  console.log(`  status         : ${pass.status}`);           // verified
  console.log(`  txId           : ${pass.txId}`);
  console.log(`  complianceType : ${pass.complianceType}`);
  console.log(`  score          : ${pass.score}`);
  console.log();

  // ── Failing verification ──────────────────────────────────────────────
  const fail = await tb.verifyData(
    {
      datasetHash: '0x' + 'cd'.repeat(32),
      score: 45,
      complianceType: 'CCPA',
    },
    70,
  );

  console.log('═══ Failing dataset ═══');
  console.log(`  status         : ${fail.status}`);           // failed
  console.log(`  score          : ${fail.score}`);
  console.log();

  // ── Different compliance frameworks ───────────────────────────────────
  for (const type of ['GDPR', 'CCPA', 'LGPD', 'PIPEDA'] as const) {
    const r = await tb.verifyData(
      { datasetHash: '0x' + 'ee'.repeat(32), score: 80, complianceType: type },
      75,
    );
    console.log(`${type}: ${r.status} (txId=${r.txId})`);
  }

  await tb.shutdown();
}

main().catch(console.error);
