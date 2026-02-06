/**
 * Tracebase Headless SDK — server-side blockchain-verified compliance.
 *
 * Usage:
 * ```typescript
 * import { Tracebase } from '@tracebase/sdk';
 *
 * const tb = await Tracebase.init({
 *   seed: process.env.MIDNIGHT_SEED!,
 *   network: 'testnet',
 *   proofServer: { mode: 'docker' },
 * });
 *
 * const result = await tb.verifyData(scanResult, 70);
 * const batch = tb.createBatch();
 * batch.addConsent(consentHash);
 * await batch.submit(tb.txContext);
 * await tb.shutdown();
 * ```
 */

import { ProofServer } from './infrastructure/proof-server';
import { HeadlessWallet, WalletConfig } from './wallet/headless-wallet';
import { NETWORKS, NetworkName } from './wallet/networks';
import { ConsentManager } from './consent/consent-manager';
import { ConsentBatch } from './core/batch';
import { verifyData, VerifyContext } from './core/verify';
import {
  TracebaseConfig,
  ScanResult,
  VerifyResult,
  ConsentData,
  ConsentResult,
  RevokeResult,
  BatchConfig,
  BatchResult,
} from './core/types';
import { MerkleProofNode } from './crypto/merkle-tree';
import { Logger, LogLevel } from './utils/logger';

// Mock imports
import { MockBlockchainProvider } from './mock/mock-provider';
import { MockWallet } from './mock/mock-wallet';
import { MockProofServer } from './mock/mock-proof-server';

// ─── Tracebase Class ─────────────────────────────────────────

export class Tracebase {
  private proofServer: ProofServer | MockProofServer;
  private wallet: HeadlessWallet | MockWallet;
  private consentManager: ConsentManager;
  private provider: MockBlockchainProvider | null = null;
  private logger: Logger;
  private config: TracebaseConfig;
  private mockMode: boolean;

  private constructor(
    config: TracebaseConfig,
    proofServer: ProofServer | MockProofServer,
    wallet: HeadlessWallet | MockWallet,
    consentManager: ConsentManager,
    provider: MockBlockchainProvider | null,
    logger: Logger,
  ) {
    this.config = config;
    this.proofServer = proofServer;
    this.wallet = wallet;
    this.consentManager = consentManager;
    this.provider = provider;
    this.logger = logger;
    this.mockMode = config.mock ?? false;
  }

  // ─── Lifecycle ────────────────────────────────────────────

  /**
   * Initialize the SDK.
   *
   * Startup sequence:
   *  1. Validate configuration
   *  2. Start proof server (skipped in mock mode)
   *  3. Build and sync wallet (skipped in mock mode)
   *  4. Load contract artifacts
   *  5. Return ready-to-use instance
   */
  static async init(config: TracebaseConfig): Promise<Tracebase> {
    const logger = new Logger(config.logLevel ?? 'info');

    // --- Validate ---
    if (!config.mock && !config.seed) {
      throw new Error('config.seed is required (unless mock mode)');
    }
    if (!config.network) {
      throw new Error('config.network is required');
    }

    // --- Mock mode ---
    if (config.mock) {
      logger.info('Starting in MOCK mode (no Docker, no chain)');
      const mockProof = new MockProofServer();
      const mockWallet = new MockWallet();
      const mockProvider = new MockBlockchainProvider();
      const consentMgr = new ConsentManager({
        callTx: (circuit, ...args) => mockProvider.callTx(circuit, ...args),
      });
      return new Tracebase(
        config,
        mockProof,
        mockWallet,
        consentMgr,
        mockProvider,
        logger,
      );
    }

    // --- Real mode ---
    logger.info(`Initializing Tracebase on ${config.network}`);

    // 2. Start proof server
    const psMode = config.proofServer?.mode ?? 'docker';
    const psPort = config.proofServer?.port ?? 6300;
    const proofServer = new ProofServer({
      mode: psMode,
      port: psPort,
      host: config.proofServer?.host ?? '127.0.0.1',
      remoteUrl: config.proofServer?.remoteUrl,
      binaryPath: config.proofServer?.binaryPath,
      healthCheckTimeout: config.proofServer?.healthCheckTimeout ?? 120_000,
    });

    logger.info(`Starting proof server (mode=${psMode}, port=${psPort})…`);
    await proofServer.start();
    await proofServer.waitForReady();
    logger.info('Proof server ready');

    // 3. Build wallet
    const networkCfg = NETWORKS[config.network as NetworkName];
    const walletConfig: WalletConfig = {
      seed: config.seed,
      network: config.network as NetworkName,
      indexerUrl: config.indexerUrl ?? networkCfg.indexerUrl,
      indexerWsUrl: config.indexerWsUrl ?? networkCfg.indexerWsUrl,
      proofServerUrl: `http://127.0.0.1:${psPort}`,
    };

    const wallet = new HeadlessWallet(walletConfig);
    logger.info('Connecting wallet…');
    await wallet.connect();
    logger.info('Wallet connected and synced');

    // 4. Build consent manager with real tx context
    // The callTx here is a placeholder — it will be wired to the deployed
    // contract once Task 1.5 (deploy) and Task 4.5 (bundle) are complete.
    // For now, it relies on the wallet + contract interaction pattern.
    const consentMgr = new ConsentManager({
      callTx: async (circuitName: string, ...args: unknown[]) => {
        // This will be replaced with real contract interaction
        // when contract artifacts are bundled (Task 4.5).
        throw new Error(
          `Real callTx not yet wired. Circuit: ${circuitName}. ` +
            'Deploy contract and bundle artifacts (Task 4.5) first.',
        );
      },
    });

    return new Tracebase(
      config,
      proofServer,
      wallet,
      consentMgr,
      null,
      logger,
    );
  }

  /**
   * Shut down the SDK: close wallet, stop proof server, clean up.
   */
  async shutdown(): Promise<void> {
    this.logger.info('Shutting down…');

    if (this.wallet instanceof HeadlessWallet) {
      await this.wallet.disconnect();
      this.logger.debug('Wallet disconnected');
    }

    if (this.proofServer instanceof ProofServer) {
      await this.proofServer.stop();
      this.logger.debug('Proof server stopped');
    }

    this.logger.info('Shutdown complete');
  }

  // ─── Transaction Context ──────────────────────────────────

  /**
   * Get the transaction context for direct batch/verify usage.
   * Provides the `callTx` function used by ConsentBatch.submit() and verifyData().
   */
  get txContext(): VerifyContext & {
    callTx: (circuitName: string, ...args: unknown[]) => Promise<{
      txId: string;
      blockNumber: number;
      timestamp: string;
      proofId: string;
    }>;
  } {
    const walletAddress = this.mockMode
      ? '0xmock-address'
      : (this.wallet as HeadlessWallet).getAddress();

    if (this.mockMode && this.provider) {
      return {
        callTx: (circuit, ...args) => this.provider!.callTx(circuit, ...args),
        walletAddress,
      };
    }

    return {
      callTx: async (circuitName: string, ...args: unknown[]) => {
        throw new Error(
          `Real callTx not yet wired. Circuit: ${circuitName}. ` +
            'Deploy contract and bundle artifacts (Task 4.5) first.',
        );
      },
      walletAddress,
    };
  }

  // ─── Verification ─────────────────────────────────────────

  /**
   * Verify a dataset's compliance on-chain.
   * Calls the verifyDataset circuit with the scan result and threshold.
   */
  async verifyData(
    scanResult: ScanResult,
    threshold: number,
  ): Promise<VerifyResult> {
    return verifyData(scanResult, threshold, this.txContext);
  }

  // ─── Consent ──────────────────────────────────────────────

  /** Record consent and anchor to chain */
  async recordConsent(data: ConsentData): Promise<ConsentResult> {
    return this.consentManager.recordConsent(data);
  }

  /** Revoke a consent */
  async revokeConsent(
    userId: string,
    purposeId: string,
    reason?: string,
  ): Promise<RevokeResult> {
    return this.consentManager.revokeConsent(userId, purposeId, reason);
  }

  /** Revoke all consents for a user */
  async revokeUserConsents(
    userId: string,
    purposeIds: string[],
    reason?: string,
  ): Promise<RevokeResult[]> {
    return this.consentManager.revokeUserConsents(userId, purposeIds, reason);
  }

  /** Record a batch of consents (Merkle tree anchoring) */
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
    return this.consentManager.recordConsentBatch(consents, batchConfig);
  }

  // ─── Batch ────────────────────────────────────────────────

  /** Create a consent batch for manual control over batch anchoring */
  createBatch(config?: BatchConfig): ConsentBatch {
    return new ConsentBatch(config);
  }

  // ─── Accessors ────────────────────────────────────────────

  /** Whether the SDK is running in mock mode */
  get isMock(): boolean {
    return this.mockMode;
  }

  /** Get the current network */
  get network(): string {
    return this.config.network;
  }
}

// ─── Re-exports ───────────────────────────────────────────────

export { ConsentBatch } from './core/batch';
export { ConsentManager } from './consent/consent-manager';
export { MerkleTree, type MerkleProofNode } from './crypto/merkle-tree';
export { generateProofHash, sha256, normalizeHash } from './crypto/hash';
export { HeadlessWallet } from './wallet/headless-wallet';
export { ProofServer } from './infrastructure/proof-server';
export { MockBlockchainProvider, MockWallet, MockProofServer } from './mock';
export { Logger } from './utils/logger';
export { retry } from './utils/retry';

export type {
  TracebaseConfig,
  ScanResult,
  VerifyResult,
  ConsentData,
  ConsentResult,
  RevokeResult,
  BatchConfig,
  BatchResult,
  ComplianceType,
} from './core/types';

export default Tracebase;
