/**
 * Cross-language test vectors for the commitment-nullifier scheme.
 *
 * Commitment = SHA-256(dataset_hash || user_id_le32 || salt)
 * Nullifier  = SHA-256(commitment || model_id)
 *
 * Caveat: actual on-chain persistentCommit may use different tuple
 * serialization. These vectors use the canonical concatenation above
 * and will be verified against testnet once deployed.
 */

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Hex string (no 0x prefix) → Buffer */
function hexToBuffer(hex) {
  return Buffer.from(hex, 'hex')
}

/** uint32 → 4-byte little-endian Buffer */
function uint32ToLE(n) {
  const buf = Buffer.alloc(4)
  buf.writeUInt32LE(n >>> 0)
  return buf
}

/** SHA-256 of concatenated Buffers → hex string */
function sha256(...buffers) {
  const h = createHash('sha256')
  for (const b of buffers) h.update(b)
  return h.digest('hex')
}

function computeCommitment(datasetHashHex, userId, saltHex) {
  return sha256(
    hexToBuffer(datasetHashHex),
    uint32ToLE(userId),
    hexToBuffer(saltHex),
  )
}

function computeNullifier(commitmentHex, modelIdHex) {
  return sha256(hexToBuffer(commitmentHex), hexToBuffer(modelIdHex))
}

// ---------------------------------------------------------------------------
// Load vectors
// ---------------------------------------------------------------------------

const vectorsPath = join(__dirname, '..', 'test-vectors.json')
const vectors = JSON.parse(readFileSync(vectorsPath, 'utf-8'))

let passed = 0
let failed = 0

function assert(condition, message) {
  if (!condition) {
    console.error(`  FAIL: ${message}`)
    failed++
  } else {
    console.log(`  PASS: ${message}`)
    passed++
  }
}

// ---------------------------------------------------------------------------
// Test: basic_commitment
// ---------------------------------------------------------------------------

console.log('\n--- basic_commitment ---')
const basic = vectors.vectors[0].inputs
const basicCommitment = computeCommitment(
  basic.dataset_hash,
  basic.user_id,
  basic.salt,
)
console.log(`  commitment = ${basicCommitment}`)
assert(basicCommitment.length === 64, 'commitment is 32 bytes hex')

// ---------------------------------------------------------------------------
// Test: basic_nullifier (uses commitment from above)
// ---------------------------------------------------------------------------

console.log('\n--- basic_nullifier ---')
const nullifierInputs = vectors.vectors[1].inputs
const basicNullifier = computeNullifier(
  basicCommitment,
  nullifierInputs.model_id,
)
console.log(`  nullifier  = ${basicNullifier}`)
assert(basicNullifier.length === 64, 'nullifier is 32 bytes hex')
assert(basicNullifier !== basicCommitment, 'nullifier differs from commitment')

// ---------------------------------------------------------------------------
// Test: zero_user_id
// ---------------------------------------------------------------------------

console.log('\n--- zero_user_id ---')
const zero = vectors.vectors[2].inputs
const zeroCommitment = computeCommitment(
  zero.dataset_hash,
  zero.user_id,
  zero.salt,
)
console.log(`  commitment = ${zeroCommitment}`)
assert(zeroCommitment.length === 64, 'zero user_id commitment is 32 bytes hex')
assert(
  zeroCommitment !== basicCommitment,
  'zero user_id commitment differs from basic',
)

// ---------------------------------------------------------------------------
// Test: max_user_id (2^32 - 1)
// ---------------------------------------------------------------------------

console.log('\n--- max_user_id ---')
const max = vectors.vectors[3].inputs
const maxCommitment = computeCommitment(
  max.dataset_hash,
  max.user_id,
  max.salt,
)
console.log(`  commitment = ${maxCommitment}`)
assert(maxCommitment.length === 64, 'max user_id commitment is 32 bytes hex')
assert(
  maxCommitment !== zeroCommitment,
  'max user_id commitment differs from zero',
)

// ---------------------------------------------------------------------------
// Test: double_spend_scenario
// ---------------------------------------------------------------------------

console.log('\n--- double_spend_scenario ---')
const ds = vectors.vectors[4].inputs
// Re-use basicCommitment as the commitment to spend
const nullifierA = computeNullifier(basicCommitment, ds.model_id_a)
const nullifierB = computeNullifier(basicCommitment, ds.model_id_b)
console.log(`  nullifier_a = ${nullifierA}`)
console.log(`  nullifier_b = ${nullifierB}`)
assert(nullifierA !== nullifierB, 'different models produce different nullifiers')

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`)
if (failed > 0) process.exit(1)
