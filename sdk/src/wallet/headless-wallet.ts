/**
 * Headless wallet for server-side Midnight interactions.
 *
 * Wraps @midnight-ntwrk/wallet WalletBuilder for headless (no browser) use.
 * Manages nonce conflicts for concurrent transactions via a Promise-based lock.
 *
 * Reference: contracts/deploy.ts, contracts/wallet-provider.ts
 */

import { NETWORKS, NetworkName } from './networks';

// These will be resolved at runtime when @midnight-ntwrk packages are installed.
// The types are declared here for documentation; actual imports are dynamic.
// import { WalletBuilder, Wallet } from '@midnight-ntwrk/wallet';
// import { NetworkId } from '@midnight-ntwrk/midnight-js-network-id';

export interface WalletConfig {
  seed: string;
  network: NetworkName;
  indexerUrl?: string;
  indexerWsUrl?: string;
  proofServerUrl: string;
  nodeUrl?: string;
  syncTimeout?: number; // default: 60000 (ms)
}

export interface MidnightProvider {
  coinPublicKey: string;
  address: string;
  balanceTx: (unbalancedTx: unknown, newCoins: unknown) => Promise<unknown>;
  submitTx: (tx: unknown) => Promise<unknown>;
}

export class HeadlessWallet {
  private wallet: any = null; // Wallet type from @midnight-ntwrk/wallet
  private config: WalletConfig;
  private nonceLock: Promise<void> = Promise.resolve();
  private connected: boolean = false;

  constructor(config: WalletConfig) {
    this.config = config;
  }

  /** Build and sync the wallet */
  async connect(): Promise<void> {
    const networkConfig = NETWORKS[this.config.network];

    const indexerUrl = this.config.indexerUrl || networkConfig.indexerUrl;
    const indexerWsUrl = this.config.indexerWsUrl || networkConfig.indexerWsUrl;
    const nodeUrl = this.config.nodeUrl || networkConfig.nodeUrl;

    // Dynamic imports to avoid hard dependency at bundle time
    const { WalletBuilder } = await import('@midnight-ntwrk/wallet');
    const { NetworkId } = await import('@midnight-ntwrk/midnight-js-network-id');
    const { firstValueFrom } = await import('rxjs');
    const { filter } = await import('rxjs/operators');

    const networkId =
      this.config.network === 'mainnet' ? NetworkId.MainNet : NetworkId.TestNet;

    this.wallet = await WalletBuilder.build(
      indexerUrl,
      indexerWsUrl,
      this.config.proofServerUrl,
      nodeUrl,
      this.config.seed,
      networkId
    );

    // Wait for wallet to fully sync (with timeout)
    const syncTimeout = this.config.syncTimeout || 60000;
    const syncPromise = firstValueFrom(
      this.wallet.state().pipe(
        filter((state: any) => state.syncProgress === 1)
      )
    );

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error(`Wallet sync timed out after ${syncTimeout}ms`)),
        syncTimeout
      )
    );

    await Promise.race([syncPromise, timeoutPromise]);
    this.connected = true;
  }

  /** Close the wallet connection */
  async disconnect(): Promise<void> {
    if (this.wallet) {
      this.wallet.close();
      this.wallet = null;
    }
    this.connected = false;
  }

  /** Get the wallet address */
  getAddress(): string {
    this.ensureConnected();
    return this.wallet.state().value.address;
  }

  /** Get the coin public key */
  getCoinPublicKey(): string {
    this.ensureConnected();
    return this.wallet.state().value.coinPublicKey;
  }

  /** Get wallet balance (unshielded tDUST) */
  async getBalance(): Promise<bigint> {
    this.ensureConnected();
    const state = this.wallet.state().value;
    return BigInt(state.balances?.unshielded || 0);
  }

  /** Check if wallet has sufficient balance for a transaction */
  async hasSufficientBalance(requiredAmount: bigint = BigInt(1)): Promise<boolean> {
    const balance = await this.getBalance();
    return balance >= requiredAmount;
  }

  /** Get the underlying Wallet instance (for provider creation) */
  getWallet(): any {
    this.ensureConnected();
    return this.wallet;
  }

  /**
   * Create a MidnightProvider for contract interactions.
   * Follows the pattern from contracts/wallet-provider.ts.
   */
  createProvider(): MidnightProvider {
    this.ensureConnected();
    const wallet = this.wallet;
    const state = wallet.state().value;

    return {
      coinPublicKey: state.coinPublicKey,
      get address() {
        return wallet.state().value.address;
      },
      balanceTx: async (unbalancedTx: unknown, newCoins: unknown) => {
        return wallet.balanceAndProve(unbalancedTx, newCoins);
      },
      submitTx: async (tx: unknown) => {
        return wallet.submitTx(tx);
      },
    };
  }

  /**
   * Execute a transaction with nonce management.
   * Uses a Promise chain to serialize concurrent balanceAndProve calls.
   */
  async withNonceLock<T>(fn: () => Promise<T>): Promise<T> {
    const previousLock = this.nonceLock;
    let resolve!: () => void;
    this.nonceLock = new Promise<void>((r) => {
      resolve = r;
    });

    await previousLock; // Wait for previous transaction to complete
    try {
      return await fn();
    } finally {
      resolve(); // Release lock for next transaction
    }
  }

  /** Check if wallet is connected and synced */
  isConnected(): boolean {
    return this.connected && this.wallet !== null;
  }

  private ensureConnected(): void {
    if (!this.connected || !this.wallet) {
      throw new Error('Wallet is not connected. Call connect() first.');
    }
  }
}
