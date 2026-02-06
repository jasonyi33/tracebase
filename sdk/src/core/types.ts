/**
 * Core type definitions for the headless Tracebase SDK.
 *
 * These types are for the new server-side SDK. The existing types.ts
 * contains browser-first SaaS types that will be progressively replaced.
 */

// ─── Compliance Types ─────────────────────────────────────────

export type ComplianceType = 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA' | 'GENERAL';

export const COMPLIANCE_TYPE_CODES: Record<ComplianceType, number> = {
  GDPR: 1,
  CCPA: 2,
  LGPD: 3,
  PIPEDA: 4,
  GENERAL: 5,
};

// ─── Scan / Verify Types ──────────────────────────────────────

export interface ScanResult {
  datasetHash: string;       // SHA-256 of dataset content
  score: number;             // 0-100 compliance score
  complianceType: ComplianceType;
  metadata?: Record<string, unknown>;
}

export interface VerifyResult {
  txId: string;              // Midnight transaction ID
  datasetHash: string;       // Hash that was verified
  status: 'verified' | 'failed';
  blockNumber: number;
  timestamp: string;         // ISO 8601
  complianceType: ComplianceType;
  score: number;
  proofId: string;           // ZK proof identifier
}

// ─── Consent Types ────────────────────────────────────────────

export interface ConsentData {
  userId: string;
  policyId: string;
  purposes: string[];
  dataTypes: string[];
  retentionPeriod?: string;
  metadata?: Record<string, unknown>;
}

export interface ConsentResult {
  consentId: string;
  proofHash: string;          // SHA-256 of consent data (0x-prefixed)
  txId: string;               // Midnight transaction ID
  blockNumber: number;
  timestamp: string;          // ISO 8601
  status: 'anchored';
}

export interface RevokeResult {
  consentId: string;
  txId: string;
  revokedAt: string;
  status: 'revoked';
}

// ─── Batch Types ──────────────────────────────────────────────

export interface BatchConfig {
  maxSize?: number;           // default: 1000
  autoSubmit?: boolean;       // default: false
}

export interface BatchResult {
  txId: string;
  merkleRoot: string;         // 0x-prefixed
  batchSize: number;
  blockNumber: number;
  timestamp: string;
  proofs: Map<string, Array<{ position: 'left' | 'right'; data: string }>>;
}

// ─── Configuration ────────────────────────────────────────────

export interface TracebaseConfig {
  seed: string;
  network: 'testnet' | 'mainnet';
  proofServer?: {
    mode?: 'docker' | 'binary' | 'remote';
    port?: number;
    host?: string;
    remoteUrl?: string;
    binaryPath?: string;
    healthCheckTimeout?: number;
  };
  contractAddress?: string;
  mock?: boolean;
  indexerUrl?: string;
  indexerWsUrl?: string;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
}
