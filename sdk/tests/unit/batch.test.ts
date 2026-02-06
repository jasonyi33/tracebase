/**
 * Unit tests for ConsentBatch.
 */

import { ConsentBatch } from '../../src/core/batch';
import { generateProofHash, normalizeHash } from '../../src/crypto/hash';

// Helper: generate a consent hash from fake data
function fakeConsentHash(id: number): string {
  return generateProofHash({
    consent_id: `consent-${id}`,
    user_id: `user-${id}`,
    policy_id: 'policy-1',
    purposes: ['ml_training'],
    data_types: ['text'],
    retention_period: '1y',
  });
}

describe('ConsentBatch', () => {
  // ─── Basic Operations ───────────────────────────────────

  it('should start empty', () => {
    const batch = new ConsentBatch();
    expect(batch.size).toBe(0);
    expect(batch.isFull).toBe(false);
  });

  it('should add consent hashes', () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));
    batch.addConsent(fakeConsentHash(2));
    expect(batch.size).toBe(2);
  });

  it('should add via addHash alias', () => {
    const batch = new ConsentBatch();
    batch.addHash(fakeConsentHash(1));
    expect(batch.size).toBe(1);
  });

  it('should compute a Merkle root', () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));
    batch.addConsent(fakeConsentHash(2));
    const root = batch.getMerkleRoot();
    expect(root).toMatch(/^0x[a-f0-9]{64}$/);
  });

  it('should return the same root on repeated calls', () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));
    batch.addConsent(fakeConsentHash(2));
    const r1 = batch.getMerkleRoot();
    const r2 = batch.getMerkleRoot();
    expect(r1).toBe(r2);
  });

  it('should throw on empty root', () => {
    const batch = new ConsentBatch();
    expect(() => batch.getMerkleRoot()).toThrow('empty batch');
  });

  // ─── Proofs ─────────────────────────────────────────────

  it('should return a proof for each hash', () => {
    const batch = new ConsentBatch();
    const h1 = fakeConsentHash(1);
    const h2 = fakeConsentHash(2);
    batch.addConsent(h1);
    batch.addConsent(h2);
    batch.getMerkleRoot(); // build tree

    const proof1 = batch.getProof(h1);
    const proof2 = batch.getProof(h2);
    expect(proof1.length).toBeGreaterThan(0);
    expect(proof2.length).toBeGreaterThan(0);
  });

  it('should auto-build tree when getting proof before getMerkleRoot', () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));
    batch.addConsent(fakeConsentHash(2));
    const proof = batch.getProof(fakeConsentHash(1));
    expect(proof.length).toBeGreaterThan(0);
  });

  // ─── Capacity ───────────────────────────────────────────

  it('should respect maxSize', () => {
    const batch = new ConsentBatch({ maxSize: 2 });
    batch.addConsent(fakeConsentHash(1));
    batch.addConsent(fakeConsentHash(2));
    expect(batch.isFull).toBe(true);
    expect(() => batch.addConsent(fakeConsentHash(3))).toThrow('Batch full');
  });

  // ─── Submit ─────────────────────────────────────────────

  it('should submit via callTx', async () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));
    batch.addConsent(fakeConsentHash(2));

    const mockContext = {
      callTx: jest.fn().mockResolvedValue({
        txId: 'mock-tx-001',
        blockNumber: 1001,
        timestamp: '2025-01-01T00:00:00.000Z',
        proofId: 'mock-proof-001',
      }),
    };

    const result = await batch.submit(mockContext);

    expect(mockContext.callTx).toHaveBeenCalledWith(
      'anchorBatch',
      expect.any(Buffer),
      2, // batch size
    );
    expect(result.txId).toBe('mock-tx-001');
    expect(result.merkleRoot).toMatch(/^0x[a-f0-9]{64}$/);
    expect(result.batchSize).toBe(2);
    expect(result.proofs.size).toBe(2);
  });

  it('should not allow double submit', async () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));

    const mockContext = {
      callTx: jest.fn().mockResolvedValue({
        txId: 'tx', blockNumber: 1, timestamp: 'ts', proofId: 'p',
      }),
    };

    await batch.submit(mockContext);
    await expect(batch.submit(mockContext)).rejects.toThrow('already submitted');
  });

  it('should not allow adding after submit', async () => {
    const batch = new ConsentBatch();
    batch.addConsent(fakeConsentHash(1));

    const mockContext = {
      callTx: jest.fn().mockResolvedValue({
        txId: 'tx', blockNumber: 1, timestamp: 'ts', proofId: 'p',
      }),
    };

    await batch.submit(mockContext);
    expect(() => batch.addConsent(fakeConsentHash(2))).toThrow('already submitted');
  });

  it('should not submit empty batch', async () => {
    const batch = new ConsentBatch();
    const mockContext = {
      callTx: jest.fn(),
    };
    await expect(batch.submit(mockContext)).rejects.toThrow('empty batch');
  });

  // ─── Normalization ──────────────────────────────────────

  it('should strip 0x prefix from added hashes', () => {
    const batch = new ConsentBatch();
    const hash = fakeConsentHash(1); // 0x-prefixed
    expect(hash.startsWith('0x')).toBe(true);
    batch.addConsent(hash);

    const root = batch.getMerkleRoot();
    expect(root).toMatch(/^0x[a-f0-9]{64}$/);
  });
});
