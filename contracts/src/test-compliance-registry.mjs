/**
 * Contract test vectors for ComplianceRegistry.
 *
 * Validates that the compiled contract module loads correctly and
 * that circuit signatures match the expected types from the Compact source.
 *
 * This does NOT deploy or interact with testnet — it only exercises
 * the contract class in-process using the compiler-generated code.
 *
 * Run: node --experimental-vm-modules contracts/src/test-compliance-registry.mjs
 */

import { createRequire } from 'module';
import { createHash } from 'crypto';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load compiled contract via require (it's a .cjs file)
const require = createRequire(import.meta.url);

let Contract, ledger;
try {
  const mod = require(join(
    __dirname,
    '..',
    'managed',
    'ComplianceRegistry',
    'contract',
    'index.cjs',
  ));
  Contract = mod.Contract;
  ledger = mod.ledger;
  console.log('✅ Contract module loaded successfully');
} catch (err) {
  console.error('❌ Failed to load contract module:', err.message);
  process.exit(1);
}

// ─── Helpers ──────────────────────────────────────────────────

function sha256(input) {
  return createHash('sha256').update(input, 'utf-8').digest('hex');
}

function hexToBytes(hex) {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  return Buffer.from(clean, 'hex');
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ ${message}`);
    passed++;
  } else {
    console.error(`  ❌ ${message}`);
    failed++;
  }
}

// ─── Test Vectors ─────────────────────────────────────────────

console.log('\n── Contract Class ──');
assert(typeof Contract === 'function', 'Contract is a constructor');
assert(typeof ledger === 'function', 'ledger() helper exported');

// Create a contract instance with a mock witness
const mockWitness = {
  get_scan_score: (_ctx, _scanResult) => [_ctx.transactionContext, [BigInt(85)]],
};
const contract = new Contract(mockWitness);

console.log('\n── Circuit Signatures ──');

const expectedCircuits = [
  'record_consent',
  'revoke_consent',
  'update_policy',
  'verify_consent',
  'anchorConsent',
  'anchorBatch',
  'verifyDataset',
  'batch_anchor',
];

for (const name of expectedCircuits) {
  assert(
    typeof contract.circuits[name] === 'function',
    `circuit '${name}' exists`,
  );
}

assert(
  Object.keys(contract.circuits).length === expectedCircuits.length,
  `exactly ${expectedCircuits.length} circuits (got ${Object.keys(contract.circuits).length})`,
);

console.log('\n── Impure Circuit Signatures ──');
for (const name of expectedCircuits) {
  assert(
    typeof contract.impureCircuits[name] === 'function',
    `impure circuit '${name}' exists`,
  );
}

console.log('\n── Constructor ──');
assert(typeof contract.initialState === 'function', 'initialState() exists');

// ─── Test Vector: Hash Inputs ─────────────────────────────────

console.log('\n── Hash Test Vectors ──');

// Consent hash — matches Python generate_proof_hash behaviour
const consentData = {
  consent_id: 'test-consent-001',
  data_types: ['text'],
  policy_id: 'policy-001',
  purposes: ['ml_training'],
  retention_period: '2y',
  user_id: 'user-001',
};
const consentJson = JSON.stringify(consentData); // keys already sorted above
const consentHash = sha256(consentJson);
assert(consentHash.length === 64, `consent hash is 64 hex chars: ${consentHash}`);
console.log(`    consentHash = 0x${consentHash}`);

// Dataset hash
const datasetContent = 'sample dataset content for compliance checking';
const datasetHash = sha256(datasetContent);
assert(datasetHash.length === 64, `dataset hash is 64 hex chars: ${datasetHash}`);
console.log(`    datasetHash = 0x${datasetHash}`);

// Merkle root (two-leaf tree)
const leaf1 = sha256('leaf-a');
const leaf2 = sha256('leaf-b');
const combined = leaf1 + leaf2;
const merkleRoot = sha256(combined);
assert(merkleRoot.length === 64, `merkle root is 64 hex chars: ${merkleRoot}`);
console.log(`    merkleRoot  = 0x${merkleRoot}`);

// ─── Test Vector: Buffer Encoding ─────────────────────────────

console.log('\n── Buffer Encoding ──');

const hashBytes = hexToBytes(consentHash);
assert(hashBytes.length === 32, 'consent hash → 32 bytes');

const rootBytes = hexToBytes(merkleRoot);
assert(rootBytes.length === 32, 'merkle root → 32 bytes');

// ─── Summary ──────────────────────────────────────────────────

console.log(`\n══════════════════════════════════════`);
console.log(`  ${passed} passed, ${failed} failed`);
console.log(`══════════════════════════════════════\n`);

process.exit(failed > 0 ? 1 : 0);
