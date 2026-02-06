/**
 * Hashing utilities for the Tracebase SDK.
 *
 * CRITICAL: generateProofHash() must produce identical output to
 * Python midnight_blockchain_service.generate_proof_hash() for the same input.
 *
 * Python behavior:
 *   1. json.dumps(data, sort_keys=True, separators=(',', ':'))
 *   2. hashlib.sha256(result.encode('utf-8')).hexdigest()
 *   3. Prefix with '0x'
 *
 * Reference: backend/app/services/midnight_blockchain_service.py
 */

import { createHash } from 'crypto';

/**
 * Generate a proof hash from consent/dataset data.
 * Matches Python midnight_blockchain_service.generate_proof_hash() behavior:
 *   1. JSON.stringify with sorted keys, compact separators
 *   2. SHA-256 of UTF-8 encoded string
 *   3. Return with 0x prefix
 *
 * @param data - Object to hash
 * @returns 0x-prefixed SHA-256 hex string
 */
export function generateProofHash(data: Record<string, unknown>): string {
  // Sort keys and produce compact JSON (no spaces) — matches Python separators=(',', ':')
  const sortedKeys = Object.keys(data).sort();
  const sortedObj: Record<string, unknown> = {};
  for (const key of sortedKeys) {
    sortedObj[key] = data[key];
  }
  const dataString = JSON.stringify(sortedObj);

  const hash = createHash('sha256')
    .update(dataString, 'utf-8')
    .digest('hex');

  return `0x${hash}`;
}

/**
 * Hash a string value with SHA-256.
 * @param input - UTF-8 string to hash
 * @returns hex string without 0x prefix
 */
export function sha256(input: string): string {
  return createHash('sha256').update(input, 'utf-8').digest('hex');
}

/**
 * Hash raw bytes with SHA-256.
 * @param input - Buffer to hash
 * @returns hex string without 0x prefix
 */
export function sha256Bytes(input: Buffer): string {
  return createHash('sha256').update(input).digest('hex');
}

/**
 * Normalize a hash string: strip 0x prefix, lowercase.
 * @param hash - hash string, possibly with 0x prefix
 * @returns lowercase hex string without 0x prefix
 */
export function normalizeHash(hash: string): string {
  return hash.startsWith('0x')
    ? hash.slice(2).toLowerCase()
    : hash.toLowerCase();
}
