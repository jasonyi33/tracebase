/**
 * Mock blockchain provider for testing and development without infrastructure.
 *
 * Simulates circuit calls, tracks state changes, and generates mock transaction IDs.
 */

export interface MockTxResult {
  txId: string;
  blockNumber: number;
  timestamp: string;
  proofId: string;
}

export class MockBlockchainProvider {
  private state: Map<string, unknown> = new Map();
  private txCounter: number = 0;
  private blockCounter: number = 1000;

  /** Simulate calling a circuit */
  async callTx(circuitName: string, ...args: unknown[]): Promise<MockTxResult> {
    this.txCounter++;
    this.blockCounter++;

    const txId = `mock-tx-${String(this.txCounter).padStart(8, '0')}`;
    const proofId = `mock-proof-${String(this.txCounter).padStart(8, '0')}`;

    // Track state changes based on circuit
    switch (circuitName) {
      case 'anchorConsent':
        this.state.set(`consent:${args[1]}`, args[0]);
        break;
      case 'anchorBatch':
        this.state.set(`batch:${args[0]}`, args[1]);
        break;
      case 'verifyDataset':
        this.state.set(`dataset:${args[0]}`, { status: 1, complianceType: args[3] });
        break;
      case 'revoke_consent':
        this.state.set(`revoked:${args[0]}:${args[1]}`, true);
        break;
    }

    return {
      txId,
      blockNumber: this.blockCounter,
      timestamp: new Date().toISOString(),
      proofId,
    };
  }

  /** Get simulated state */
  getState(key: string): unknown {
    return this.state.get(key);
  }

  /** Get transaction count */
  getTxCount(): number {
    return this.txCounter;
  }

  /** Reset all state */
  reset(): void {
    this.state.clear();
    this.txCounter = 0;
    this.blockCounter = 1000;
  }
}
