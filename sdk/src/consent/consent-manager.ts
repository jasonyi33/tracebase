/**
 * Consent lifecycle manager.
 *
 * Handles recording, revoking, and batch-recording consents on the
 * Midnight blockchain via the ComplianceRegistry contract.
 */

import { v4 as uuidv4 } from 'uuid';
import { generateProofHash, normalizeHash } from '../crypto/hash';
import { MerkleProofNode } from '../crypto/merkle-tree';
import { ConsentBatch } from '../core/batch';
import {
  ConsentData,
  ConsentResult,
  RevokeResult,
  BatchConfig,
  BatchResult,
} from '../core/types';
import { createHash } from 'crypto';

// ─── Helpers ──────────────────────────────────────────────────

/** Hash a userId to a numeric value used by the on-chain circuits */
function deriveUserId(userId: string): Buffer {
  return createHash('sha256').update(userId, 'utf-8').digest();
}

// ─── Context ──────────────────────────────────────────────────

export interface ConsentContext {
  callTx: (
    circuitName: string,
    ...args: unknown[]
  ) => Promise<{
    txId: string;
    blockNumber: number;
    timestamp: string;
    proofId: string;
  }>;
}

// ─── ConsentManager ───────────────────────────────────────────

export class ConsentManager {
  private context: ConsentContext;

  constructor(context: ConsentContext) {
    this.context = context;
  }

  /**
   * Record a single consent and anchor it on-chain.
   *
   *  1. Generate a UUID v4 consent ID
   *  2. Compute proofHash = SHA-256(sorted JSON of consent data) with 0x prefix
   *  3. Call the anchorConsent circuit
   *  4. Return ConsentResult
   */
  async recordConsent(data: ConsentData): Promise<ConsentResult> {
    const consentId = uuidv4();

    const proofHash = generateProofHash({
      consent_id: consentId,
      user_id: data.userId,
      policy_id: data.policyId,
      purposes: data.purposes,
      data_types: data.dataTypes,
      retention_period: data.retentionPeriod || '',
    });

    const hashBytes = Buffer.from(normalizeHash(proofHash), 'hex');
    const userIdEncoded = deriveUserId(data.userId);

    const txResult = await this.context.callTx(
      'anchorConsent',
      hashBytes,
      userIdEncoded,
    );

    return {
      consentId,
      proofHash,
      txId: txResult.txId,
      blockNumber: txResult.blockNumber,
      timestamp: txResult.timestamp,
      status: 'anchored',
    };
  }

  /**
   * Revoke a specific consent.
   *
   *  1. Encode userId and purposeId
   *  2. Call the revoke_consent circuit
   *  3. Return RevokeResult
   */
  async revokeConsent(
    userId: string,
    purposeId: string,
    _reason?: string,
  ): Promise<RevokeResult> {
    const userIdEncoded = deriveUserId(userId);
    const purposeIdEncoded = deriveUserId(purposeId);

    const txResult = await this.context.callTx(
      'revoke_consent',
      userIdEncoded,
      purposeIdEncoded,
    );

    return {
      consentId: `${userId}:${purposeId}`,
      txId: txResult.txId,
      revokedAt: txResult.timestamp,
      status: 'revoked',
    };
  }

  /**
   * Revoke all consents for a user.
   *
   * Issues individual revoke_consent calls for each purposeId.
   * (On-chain bulk revocation would require new circuit support.)
   */
  async revokeUserConsents(
    userId: string,
    purposeIds: string[],
    reason?: string,
  ): Promise<RevokeResult[]> {
    const results: RevokeResult[] = [];
    for (const purposeId of purposeIds) {
      const result = await this.revokeConsent(userId, purposeId, reason);
      results.push(result);
    }
    return results;
  }

  /**
   * Record multiple consents efficiently using batch anchoring.
   *
   *  1. Hash each consent into a proof hash
   *  2. Add all hashes to a ConsentBatch
   *  3. Submit the batch (anchors the Merkle root on-chain)
   *  4. Return batch result plus individual proofs
   */
  async recordConsentBatch(
    consents: ConsentData[],
    batchConfig?: BatchConfig,
  ): Promise<{
    batchResult: BatchResult;
    consents: Array<{
      consentId: string;
      proofHash: string;
      merkleProof: MerkleProofNode[];
    }>;
  }> {
    const batch = new ConsentBatch(batchConfig);
    const consentDetails: Array<{
      consentId: string;
      proofHash: string;
    }> = [];

    for (const data of consents) {
      const consentId = uuidv4();
      const proofHash = generateProofHash({
        consent_id: consentId,
        user_id: data.userId,
        policy_id: data.policyId,
        purposes: data.purposes,
        data_types: data.dataTypes,
        retention_period: data.retentionPeriod || '',
      });

      batch.addHash(proofHash);
      consentDetails.push({ consentId, proofHash });
    }

    const batchResult = await batch.submit(this.context);

    const consentsWithProofs = consentDetails.map((c) => ({
      consentId: c.consentId,
      proofHash: c.proofHash,
      merkleProof: batch.getProof(c.proofHash),
    }));

    return {
      batchResult,
      consents: consentsWithProofs,
    };
  }
}
