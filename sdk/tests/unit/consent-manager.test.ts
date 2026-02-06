/**
 * Unit tests for ConsentManager.
 */

import { ConsentManager } from '../../src/consent/consent-manager';
import { ConsentData } from '../../src/core/types';

function mockCallTx(overrides: Record<string, unknown> = {}) {
  return jest.fn().mockResolvedValue({
    txId: 'mock-tx-001',
    blockNumber: 1001,
    timestamp: '2025-01-01T00:00:00.000Z',
    proofId: 'mock-proof-001',
    ...overrides,
  });
}

const sampleConsent: ConsentData = {
  userId: 'user-123',
  policyId: 'policy-456',
  purposes: ['ml_training', 'analytics'],
  dataTypes: ['text', 'images'],
  retentionPeriod: '2y',
};

describe('ConsentManager', () => {
  // ─── recordConsent ──────────────────────────────────────

  describe('recordConsent', () => {
    it('should return anchored consent result', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const result = await mgr.recordConsent(sampleConsent);

      expect(result.status).toBe('anchored');
      expect(result.txId).toBe('mock-tx-001');
      expect(result.consentId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      expect(result.proofHash).toMatch(/^0x[a-f0-9]{64}$/);
      expect(result.blockNumber).toBe(1001);
    });

    it('should call anchorConsent circuit', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      await mgr.recordConsent(sampleConsent);

      expect(callTx).toHaveBeenCalledWith(
        'anchorConsent',
        expect.any(Buffer), // hashBytes
        expect.any(Buffer), // userIdEncoded
      );
    });

    it('should generate unique consent IDs', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const r1 = await mgr.recordConsent(sampleConsent);
      const r2 = await mgr.recordConsent(sampleConsent);

      expect(r1.consentId).not.toBe(r2.consentId);
    });

    it('should generate unique proof hashes per consent', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const r1 = await mgr.recordConsent(sampleConsent);
      const r2 = await mgr.recordConsent(sampleConsent);

      // Different consentIds → different proof hashes
      expect(r1.proofHash).not.toBe(r2.proofHash);
    });
  });

  // ─── revokeConsent ──────────────────────────────────────

  describe('revokeConsent', () => {
    it('should return revoked result', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const result = await mgr.revokeConsent('user-123', 'ml_training');

      expect(result.status).toBe('revoked');
      expect(result.txId).toBe('mock-tx-001');
      expect(result.consentId).toBe('user-123:ml_training');
    });

    it('should call revoke_consent circuit', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      await mgr.revokeConsent('user-123', 'ml_training');

      expect(callTx).toHaveBeenCalledWith(
        'revoke_consent',
        expect.any(Buffer),
        expect.any(Buffer),
      );
    });
  });

  // ─── revokeUserConsents ─────────────────────────────────

  describe('revokeUserConsents', () => {
    it('should revoke all provided purpose IDs', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const results = await mgr.revokeUserConsents(
        'user-123',
        ['ml_training', 'analytics'],
      );

      expect(results).toHaveLength(2);
      expect(results[0].consentId).toBe('user-123:ml_training');
      expect(results[1].consentId).toBe('user-123:analytics');
      expect(callTx).toHaveBeenCalledTimes(2);
    });

    it('should return empty array for no purposes', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const results = await mgr.revokeUserConsents('user-123', []);
      expect(results).toHaveLength(0);
    });
  });

  // ─── recordConsentBatch ─────────────────────────────────

  describe('recordConsentBatch', () => {
    it('should batch-record multiple consents', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const consents: ConsentData[] = [
        { ...sampleConsent, userId: 'user-1' },
        { ...sampleConsent, userId: 'user-2' },
        { ...sampleConsent, userId: 'user-3' },
      ];

      const result = await mgr.recordConsentBatch(consents);

      expect(result.batchResult.batchSize).toBe(3);
      expect(result.batchResult.txId).toBe('mock-tx-001');
      expect(result.batchResult.merkleRoot).toMatch(/^0x[a-f0-9]{64}$/);
      expect(result.consents).toHaveLength(3);
    });

    it('should provide Merkle proofs for each consent', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const consents: ConsentData[] = [
        { ...sampleConsent, userId: 'user-1' },
        { ...sampleConsent, userId: 'user-2' },
      ];

      const result = await mgr.recordConsentBatch(consents);

      for (const c of result.consents) {
        expect(c.consentId).toBeTruthy();
        expect(c.proofHash).toMatch(/^0x[a-f0-9]{64}$/);
        expect(c.merkleProof.length).toBeGreaterThan(0);
      }
    });

    it('should call anchorBatch circuit', async () => {
      const callTx = mockCallTx();
      const mgr = new ConsentManager({ callTx });

      const consents = [sampleConsent, { ...sampleConsent, userId: 'user-2' }];
      await mgr.recordConsentBatch(consents);

      expect(callTx).toHaveBeenCalledWith(
        'anchorBatch',
        expect.any(Buffer),
        2,
      );
    });
  });

  // ─── Error propagation ─────────────────────────────────

  describe('error propagation', () => {
    it('should propagate callTx errors from recordConsent', async () => {
      const callTx = jest.fn().mockRejectedValue(new Error('tx failed'));
      const mgr = new ConsentManager({ callTx });

      await expect(mgr.recordConsent(sampleConsent)).rejects.toThrow('tx failed');
    });

    it('should propagate callTx errors from revokeConsent', async () => {
      const callTx = jest.fn().mockRejectedValue(new Error('tx failed'));
      const mgr = new ConsentManager({ callTx });

      await expect(
        mgr.revokeConsent('user-123', 'ml_training'),
      ).rejects.toThrow('tx failed');
    });
  });
});
