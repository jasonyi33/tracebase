/**
 * Unit tests for the verifyData pipeline.
 */

import { verifyData } from '../../src/core/verify';
import { ScanResult } from '../../src/core/types';

function mockContext(overrides: Partial<{
  txId: string; blockNumber: number; timestamp: string; proofId: string;
}> = {}) {
  return {
    callTx: jest.fn().mockResolvedValue({
      txId: overrides.txId ?? 'mock-tx-001',
      blockNumber: overrides.blockNumber ?? 1001,
      timestamp: overrides.timestamp ?? '2025-01-01T00:00:00.000Z',
      proofId: overrides.proofId ?? 'mock-proof-001',
    }),
    walletAddress: '0xtest-wallet-address',
  };
}

const validScan: ScanResult = {
  datasetHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
  score: 85,
  complianceType: 'GDPR',
};

describe('verifyData', () => {
  // ─── Happy path ─────────────────────────────────────────

  it('should return verified result on success', async () => {
    const ctx = mockContext();
    const result = await verifyData(validScan, 70, ctx);

    expect(result.status).toBe('verified');
    expect(result.txId).toBe('mock-tx-001');
    expect(result.datasetHash).toBe(validScan.datasetHash);
    expect(result.complianceType).toBe('GDPR');
    expect(result.score).toBe(85);
    expect(result.proofId).toBe('mock-proof-001');
    expect(result.blockNumber).toBe(1001);
  });

  it('should call verifyDataset circuit', async () => {
    const ctx = mockContext();
    await verifyData(validScan, 70, ctx);

    expect(ctx.callTx).toHaveBeenCalledTimes(1);
    expect(ctx.callTx.mock.calls[0][0]).toBe('verifyDataset');
  });

  it('should pass Buffer args to circuit', async () => {
    const ctx = mockContext();
    await verifyData(validScan, 70, ctx);

    const args = ctx.callTx.mock.calls[0];
    // args: circuitName, datasetHashBytes, scanResultBytes, threshold, complianceTypeCode, ownerId
    expect(Buffer.isBuffer(args[1])).toBe(true); // datasetHashBytes
    expect(Buffer.isBuffer(args[2])).toBe(true); // scanResultBytes
    expect(args[3]).toBe(70);                     // threshold
    expect(args[4]).toBe(1);                      // GDPR = 1
    expect(Buffer.isBuffer(args[5])).toBe(true); // ownerId
  });

  // ─── Compliance type encoding ───────────────────────────

  it.each([
    ['GDPR', 1],
    ['CCPA', 2],
    ['LGPD', 3],
    ['PIPEDA', 4],
    ['GENERAL', 5],
  ] as const)('should encode %s as %d', async (type, code) => {
    const ctx = mockContext();
    const scan: ScanResult = { ...validScan, complianceType: type };
    await verifyData(scan, 50, ctx);
    expect(ctx.callTx.mock.calls[0][4]).toBe(code);
  });

  // ─── Validation ─────────────────────────────────────────

  it('should reject missing datasetHash', async () => {
    const ctx = mockContext();
    const scan = { ...validScan, datasetHash: '' };
    await expect(verifyData(scan, 70, ctx)).rejects.toThrow('datasetHash is required');
  });

  it('should reject score below 0', async () => {
    const ctx = mockContext();
    const scan = { ...validScan, score: -1 };
    await expect(verifyData(scan, 70, ctx)).rejects.toThrow('Invalid score');
  });

  it('should reject score above 100', async () => {
    const ctx = mockContext();
    const scan = { ...validScan, score: 101 };
    await expect(verifyData(scan, 70, ctx)).rejects.toThrow('Invalid score');
  });

  it('should reject threshold below 0', async () => {
    const ctx = mockContext();
    await expect(verifyData(validScan, -1, ctx)).rejects.toThrow('Invalid threshold');
  });

  it('should reject threshold above 100', async () => {
    const ctx = mockContext();
    await expect(verifyData(validScan, 101, ctx)).rejects.toThrow('Invalid threshold');
  });

  // ─── Edge cases ─────────────────────────────────────────

  it('should accept score exactly 0', async () => {
    const ctx = mockContext();
    const scan = { ...validScan, score: 0 };
    const result = await verifyData(scan, 0, ctx);
    expect(result.score).toBe(0);
  });

  it('should accept score exactly 100', async () => {
    const ctx = mockContext();
    const scan = { ...validScan, score: 100 };
    const result = await verifyData(scan, 100, ctx);
    expect(result.score).toBe(100);
  });

  it('should propagate callTx errors', async () => {
    const ctx = {
      callTx: jest.fn().mockRejectedValue(new Error('chain unreachable')),
      walletAddress: '0xaddr',
    };
    await expect(verifyData(validScan, 70, ctx)).rejects.toThrow('chain unreachable');
  });
});
