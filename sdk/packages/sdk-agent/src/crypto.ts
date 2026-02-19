import { createHash, randomBytes } from 'node:crypto'
import { hexToBuffer, uint32ToLE } from './utils'
import type { Hex32 } from './types'

/**
 * Compute commitment = SHA-256(datasetHash || userId_LE32 || salt)
 * Uses BINARY concatenation (Buffer concat), not string concat.
 */
export function computeCommitment(datasetHash: Hex32, userId: number, salt: Hex32): Hex32 {
  const h = createHash('sha256')
  h.update(hexToBuffer(datasetHash))
  h.update(uint32ToLE(userId))
  h.update(hexToBuffer(salt))
  return h.digest('hex')
}

/**
 * Compute nullifier = SHA-256(commitment || modelId)
 * Uses BINARY concatenation (Buffer concat), not string concat.
 */
export function computeNullifier(commitment: Hex32, modelId: Hex32): Hex32 {
  const h = createHash('sha256')
  h.update(hexToBuffer(commitment))
  h.update(hexToBuffer(modelId))
  return h.digest('hex')
}

/** Generate a cryptographically random 32-byte salt as hex. */
export function generateSalt(): Hex32 {
  return randomBytes(32).toString('hex')
}
