import { create } from 'zustand';
import { walletService } from '../services/walletService';

interface WalletState {
  address: string | null;
  publicKey: string | null;
  chainId: string;
  balances: any[];
  isConnected: boolean;
  isLocked: boolean;
}

interface WalletStore {
  // State
  isConnected: boolean;
  isConnecting: boolean;
  walletState: WalletState | null;
  error: string | null;
  
  // Actions
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  refreshState: () => Promise<void>;
  clearError: () => void;
}

export const useWalletStore = create<WalletStore>((set, get) => ({
  // Initial state
  isConnected: false,
  isConnecting: false,
  walletState: null,
  error: null,

  // Actions
  connect: async () => {
    set({ isConnecting: true, error: null });
    
    try {
      const { wallet, uris } = await walletService.connect();
      
      // Get initial wallet state
      const state = await walletService.getState();
      
      if (state) {
        const walletState: WalletState = {
          address: state.coinPublicKey || null,
          publicKey: state.coinPublicKey || null,
          chainId: 'midnight-testnet',
          balances: [],
          isConnected: true,
          isLocked: false,
        };

        set({ 
          isConnected: true, 
          isConnecting: false, 
          walletState,
          error: null 
        });

        // Subscribe to state changes
        walletService.onStateChange((newState) => {
          set({ walletState: newState });
        });
      } else {
        throw new Error('Failed to get wallet state');
      }
    } catch (error) {
      set({ 
        isConnecting: false, 
        error: error instanceof Error ? error.message : 'Failed to connect wallet' 
      });
      throw error;
    }
  },

  disconnect: async () => {
    try {
      await walletService.disconnect();
      set({ 
        isConnected: false, 
        walletState: null,
        error: null 
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to disconnect wallet' 
      });
    }
  },

  refreshState: async () => {
    try {
      const state = await walletService.getState();
      if (state) {
        const walletState: WalletState = {
          address: state.coinPublicKey || null,
          publicKey: state.coinPublicKey || null,
          chainId: 'midnight-testnet',
          balances: [],
          isConnected: true,
          isLocked: false,
        };
        set({ walletState });
      }
    } catch (error) {
      console.error('Failed to refresh wallet state:', error);
    }
  },

  clearError: () => set({ error: null }),
}));
