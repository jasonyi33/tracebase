/**
 * Integration test: mock-mode Tracebase lifecycle.
 *
 * Exercises the full init → verify → consent → batch → shutdown flow
 * using mock mode (no Docker, no blockchain).
 */

import { Tracebase } from '../../src/index';
import { ScanResult, ConsentData } from '../../src/core/types';

describe('Tracebase mock-mode integration', () => {
  let tb: Tracebase;

  beforeAll(async () => {
    tb = await Tracebase.init({
      seed: 'test-seed-not-real',
      network: 'testnet',
      mock: true,
      logLevel: 'error', // suppress logs during tests
    });
  });

  afterAll(async () => {
    await tb.shutdown();
  });

  it('should initialize in mock mode', () => {
    expect(tb.isMock).toBe(true);
    expect(tb.network).toBe('testnet');
  });

  // ─── Verify ─────────────────────────────────────────────

  it('should verify a dataset', async () => {
    const scan: ScanResult = {
      datasetHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      score: 90,
      complianceType: 'GDPR',
    };

    const result = await tb.verifyData(scan, 70);

    expect(result.status).toBe('verified');
    expect(result.txId).toMatch(/^mock-tx-/);
    expect(result.complianceType).toBe('GDPR');
    expect(result.score).toBe(90);
  });

  // ─── Consent ────────────────────────────────────────────

  it('should record a consent', async () => {
    const consent: ConsentData = {
      userId: 'user-001',
      policyId: 'policy-001',
      purposes: ['ml_training'],
      dataTypes: ['text'],
    };

    const result = await tb.recordConsent(consent);

    expect(result.status).toBe('anchored');
    expect(result.txId).toMatch(/^mock-tx-/);
    expect(result.proofHash).toMatch(/^0x[a-f0-9]{64}$/);
    expect(result.consentId).toBeTruthy();
  });

  it('should revoke a consent', async () => {
    const result = await tb.revokeConsent('user-001', 'ml_training');

    expect(result.status).toBe('revoked');
    expect(result.txId).toMatch(/^mock-tx-/);
  });

  it('should revoke all user consents', async () => {
    const results = await tb.revokeUserConsents('user-001', ['ml_training', 'analytics']);
    expect(results).toHaveLength(2);
    results.forEach((r) => expect(r.status).toBe('revoked'));
  });

  // ─── Batch ──────────────────────────────────────────────

  it('should batch-record consents', async () => {
    const consents: ConsentData[] = Array.from({ length: 5 }, (_, i) => ({
      userId: `user-${i}`,
      policyId: 'policy-batch',
      purposes: ['ml_training'],
      dataTypes: ['text'],
    }));

    const result = await tb.recordConsentBatch(consents);

    expect(result.batchResult.batchSize).toBe(5);
    expect(result.batchResult.merkleRoot).toMatch(/^0x[a-f0-9]{64}$/);
    expect(result.consents).toHaveLength(5);
  });

  it('should create a manual batch and submit', async () => {
    const batch = tb.createBatch();
    batch.addHash('0xaaaa');
    batch.addHash('0xbbbb');

    const result = await batch.submit(tb.txContext);

    expect(result.batchSize).toBe(2);
    expect(result.txId).toMatch(/^mock-tx-/);
  });
});
