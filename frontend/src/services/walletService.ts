import type { 
  DAppConnectorAPI, 
  DAppConnectorWalletAPI, 
  ServiceUriConfig, 
  DAppConnectorWalletState 
} from '@midnight-ntwrk/dapp-connector-api';
import semver from 'semver';

interface WalletState {
  address: string | null;
  publicKey: string | null;
  chainId: string;
  balances: any[];
  isConnected: boolean;
  isLocked: boolean;
}

export class WalletService {
  private api: DAppConnectorAPI | null = null;
  private wallet: DAppConnectorWalletAPI | null = null;
  private serviceUris: ServiceUriConfig | null = null;
  private connectionListeners: Set<(connected: boolean) => void> = new Set();
  private stateListeners: Set<(state: WalletState | null) => void> = new Set();
  private statePollingInterval?: NodeJS.Timeout;
  
  // Version compatibility
  private readonly compatibleConnectorAPIVersion = '1.x';

  constructor() {
    this.detectWallet();
    // Poll for wallet availability if not immediately detected
    if (!this.api) {
      this.pollForWallet();
    }
  }

  /**
   * Detect if Midnight Lace wallet is available
   */
  private detectWallet(): boolean {
    if (typeof window === 'undefined') return false;
    
    this.api = (window as any).midnight?.mnLace || null;
    return !!this.api;
  }

  /**
   * Poll for wallet availability (in case extension loads after page)
   */
  private pollForWallet(): void {
    const pollInterval = setInterval(() => {
      if (this.detectWallet()) {
        clearInterval(pollInterval);
        console.log('Midnight Lace wallet detected after polling');
      }
    }, 5000); // Check every 5 seconds

    // Stop polling after 30 seconds
    setTimeout(() => clearInterval(pollInterval), 30000);
  }

  /**
   * Check if wallet extension is detected
   */
  isWalletDetected(): boolean {
    return !!this.api;
  }

  /**
   * Check if wallet is currently connected
   */
  async isConnected(): Promise<boolean> {
    if (!this.api || !this.wallet) return false;
    
    try {
      return await this.api.isEnabled();
    } catch (error) {
      console.error('Error checking wallet connection:', error);
      return false;
    }
  }

  /**
   * Connect to the wallet using the official API flow
   */
  async connect(): Promise<{ wallet: DAppConnectorWalletAPI; uris: ServiceUriConfig }> {
    if (!this.api) {
      throw new Error('Midnight Lace wallet not detected. Please install the extension.');
    }

    try {
      // Check version compatibility
      if (!semver.satisfies(this.api.apiVersion, this.compatibleConnectorAPIVersion)) {
        throw new Error(
          `Incompatible wallet version. Expected ${this.compatibleConnectorAPIVersion}, got ${this.api.apiVersion}`
        );
      }

      // Follow the official connection flow
      await this.api.isEnabled();
      const wallet = await this.api.enable();
      const uris = await this.api.serviceUriConfig();

      // Store references
      this.wallet = wallet;
      this.serviceUris = uris;

      // Notify listeners
      this.notifyConnectionListeners(true);

      // Start polling for state changes
      this.startStatePolling();

      return { wallet, uris };
    } catch (error) {
      console.error('Wallet connection error:', error);
      throw error;
    }
  }

  /**
   * Disconnect from wallet
   */
  async disconnect(): Promise<void> {
    this.wallet = null;
    this.serviceUris = null;
    this.stopStatePolling();
    this.notifyConnectionListeners(false);
    this.notifyStateListeners(null);
  }

  /**
   * Get current wallet state
   */
  async getState(): Promise<DAppConnectorWalletState | null> {
    if (!this.wallet) return null;

    try {
      return await this.wallet.state();
    } catch (error) {
      console.error('Error getting wallet state:', error);
      return null;
    }
  }

  /**
   * Get wallet state in simplified format
   */
  async getWalletState(): Promise<WalletState | null> {
    if (!this.wallet) return null;

    try {
      const state = await this.wallet.state();
      return this.transformWalletState(state);
    } catch (error) {
      console.error('Error getting wallet state:', error);
      return null;
    }
  }

  /**
   * Transform connector wallet state to simplified format
   */
  private transformWalletState(walletState: DAppConnectorWalletState): WalletState {
    return {
      address: walletState.coinPublicKey || null,
      publicKey: walletState.coinPublicKey || null,
      chainId: 'midnight-testnet',
      balances: [],
      isConnected: !!walletState.coinPublicKey,
      isLocked: false,
    };
  }

  /**
   * Subscribe to connection status changes
   */
  onConnectionChange(callback: (connected: boolean) => void): () => void {
    this.connectionListeners.add(callback);
    return () => this.connectionListeners.delete(callback);
  }

  /**
   * Subscribe to wallet state changes
   */
  onStateChange(callback: (state: WalletState | null) => void): () => void {
    this.stateListeners.add(callback);
    return () => this.stateListeners.delete(callback);
  }

  /**
   * Get service URIs
   */
  getServiceUris(): ServiceUriConfig | null {
    return this.serviceUris;
  }

  /**
   * Get wallet API reference
   */
  getWallet(): DAppConnectorWalletAPI | null {
    return this.wallet;
  }

  /**
   * Start polling for wallet state changes
   */
  private startStatePolling(): void {
    if (this.statePollingInterval) return;

    this.statePollingInterval = setInterval(async () => {
      const state = await this.getWalletState();
      if (state) {
        this.notifyStateListeners(state);
      }
    }, 5000); // Poll every 5 seconds
  }

  /**
   * Stop polling for wallet state changes
   */
  private stopStatePolling(): void {
    if (this.statePollingInterval) {
      clearInterval(this.statePollingInterval);
      this.statePollingInterval = undefined;
    }
  }

  /**
   * Notify connection listeners
   */
  private notifyConnectionListeners(connected: boolean): void {
    this.connectionListeners.forEach((listener) => listener(connected));
  }

  /**
   * Notify state listeners
   */
  private notifyStateListeners(state: WalletState | null): void {
    this.stateListeners.forEach((listener) => {
      try {
        listener(state);
      } catch (error) {
        console.error('Error in state listener:', error);
      }
    });
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.stopStatePolling();
    this.connectionListeners.clear();
    this.stateListeners.clear();
    this.wallet = null;
    this.serviceUris = null;
    this.api = null;
  }
}

// Singleton instance
export const walletService = new WalletService();

// Export WalletState type
export type { WalletState };
