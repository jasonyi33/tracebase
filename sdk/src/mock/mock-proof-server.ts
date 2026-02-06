/**
 * Mock proof server for testing without Docker.
 */

export class MockProofServer {
  async start(): Promise<void> {
    // no-op in mock mode
  }

  async stop(): Promise<void> {
    // no-op in mock mode
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }

  isHealthy(): boolean {
    return true;
  }

  getUrl(): string {
    return 'http://mock:6300';
  }

  async waitForReady(): Promise<void> {
    // no-op — always ready
  }
}
