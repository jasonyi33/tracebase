import type { Wallet } from '@midnight-ntwrk/wallet';
import type { MidnightProvider } from '@midnight-ntwrk/midnight-js-types';

/**
 * Create a MidnightProvider from a Wallet instance
 * 
 * This helper converts a Midnight Wallet (v4.0.0+) into a provider
 * that can be used with contract deployment and interaction functions.
 * 
 * @param wallet - The initialized and synced Wallet instance
 * @returns MidnightProvider with required methods
 */
export function createWalletProvider(wallet: Wallet): MidnightProvider {
  const state = wallet.state().value;
  
  if (!state || !state.coinPublicKey) {
    throw new Error('Wallet state not available or not synced. Ensure wallet.start() has been called and wallet is synced.');
  }

  return {
    coinPublicKey: state.coinPublicKey,
    
    // Get the wallet address (Midnight address starting with "midnight1...")
    get address() {
      const currentState = wallet.state().value;
      if (!currentState || !currentState.address) {
        throw new Error('Wallet address not available');
      }
      return currentState.address;
    },
    
    /**
     * Balance and prove a transaction
     * This method is called by the contract library to prepare transactions
     */
    balanceTx: async (unbalancedTx: any, newCoins: any) => {
      return wallet.balanceAndProve(unbalancedTx, newCoins);
    },
    
    /**
     * Submit a transaction to the Midnight blockchain
     * This method broadcasts the transaction to the network
     */
    submitTx: async (tx: any) => {
      return wallet.submitTx(tx);
    }
  };
}
