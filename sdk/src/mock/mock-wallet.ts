/**
 * Mock wallet for testing without Midnight network access.
 */

export class MockWallet {
  private address: string;
  private coinPublicKey: string;

  constructor() {
    this.address = `mock-midnight1-${Date.now().toString(36)}`;
    this.coinPublicKey = `mock-coinpk-${Date.now().toString(36)}`;
  }

  getAddress(): string {
    return this.address;
  }

  getCoinPublicKey(): string {
    return this.coinPublicKey;
  }

  async getBalance(): Promise<bigint> {
    return BigInt(1_000_000);
  }

  async hasSufficientBalance(): Promise<boolean> {
    return true;
  }

  isConnected(): boolean {
    return true;
  }

  async connect(): Promise<void> {
    // no-op in mock mode
  }

  async disconnect(): Promise<void> {
    // no-op in mock mode
  }

  createProvider(): Record<string, unknown> {
    return {
      coinPublicKey: this.coinPublicKey,
      address: this.address,
      balanceTx: async () => ({}),
      submitTx: async () => ({}),
    };
  }

  async withNonceLock<T>(fn: () => Promise<T>): Promise<T> {
    return fn();
  }
}
