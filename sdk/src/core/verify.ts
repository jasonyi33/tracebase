/**
 * Dataset verification pipeline.
 *
 * Accepts a scan result, prepares circuit inputs, calls the verifyDataset
 * circuit through the proof server, and submits the transaction.
 *
 * Pipeline stages:
 *  1. INGEST  — validate scan result
 *  2. COMPUTE — encode inputs for circuit
 *  3. CONNECT — load deployed contract
 *  4. PROVE   — generate ZK proof (via proof server)
 *  5. SUBMIT  — submit proven transaction to chain
 *  6. CONFIRM — wait for confirmation (handled by Midnight wallet SDK)
 */

import { createHash } from 'crypto';
import {
  ComplianceType,
  COMPLIANCE_TYPE_CODES,
  ScanResult,
  VerifyResult,
} from './types';
import { normalizeHash, sha256 } from '../crypto/hash';

// ─── Helpers ──────────────────────────────────────────────────

/** Encode compliance type as numeric code matching ComplianceRegistry.compact */
function encodeComplianceType(ct: ComplianceType): number {
  const code = COMPLIANCE_TYPE_CODES[ct];
  if (code === undefined) {
    throw new Error(`Unknown compliance type: ${ct}`);
  }
  return code;
}

/** Derive a 32-byte owner identifier from a wallet address */
function deriveOwnerId(address: string): Buffer {
  const hash = createHash('sha256').update(address, 'utf-8').digest();
  return hash; // 32 bytes
}

// ─── Context types ────────────────────────────────────────────

export interface VerifyContext {
  /**
   * Call a circuit transaction on the contract.
   * In real mode this calls `deployedContract.callTx.<circuitName>(...)`.
   * In mock mode this delegates to MockBlockchainProvider.callTx().
   */
  callTx: (
    circuitName: string,
    ...args: unknown[]
  ) => Promise<{
    txId: string;
    blockNumber: number;
    timestamp: string;
    proofId: string;
  }>;
  /** Wallet address for owner derivation */
  walletAddress: string;
}

// ─── Pipeline ─────────────────────────────────────────────────

export async function verifyData(
  scanResult: ScanResult,
  threshold: number,
  context: VerifyContext,
): Promise<VerifyResult> {
  // 1. INGEST — validate
  if (!scanResult.datasetHash) {
    throw new Error('scanResult.datasetHash is required');
  }
  if (scanResult.score < 0 || scanResult.score > 100) {
    throw new Error(`Invalid score: ${scanResult.score} (must be 0-100)`);
  }
  if (threshold < 0 || threshold > 100) {
    throw new Error(`Invalid threshold: ${threshold} (must be 0-100)`);
  }

  // 2. COMPUTE — prepare circuit inputs
  const datasetHashBytes = Buffer.from(
    normalizeHash(scanResult.datasetHash),
    'hex',
  );
  const scanResultPayload = JSON.stringify({
    datasetHash: scanResult.datasetHash,
    score: scanResult.score,
    complianceType: scanResult.complianceType,
    ...(scanResult.metadata || {}),
  });
  const scanResultBytes = Buffer.from(sha256(scanResultPayload), 'hex');
  const complianceTypeCode = encodeComplianceType(scanResult.complianceType);
  const ownerId = deriveOwnerId(context.walletAddress);

  // 3-5. CONNECT + PROVE + SUBMIT
  const txResult = await context.callTx(
    'verifyDataset',
    datasetHashBytes,
    scanResultBytes,
    threshold,
    complianceTypeCode,
    ownerId,
  );

  // 6. CONFIRM — the Midnight wallet SDK waits for inclusion internally

  return {
    txId: txResult.txId,
    datasetHash: scanResult.datasetHash,
    status: 'verified',
    blockNumber: txResult.blockNumber,
    timestamp: txResult.timestamp,
    complianceType: scanResult.complianceType,
    score: scanResult.score,
    proofId: txResult.proofId,
  };
}
