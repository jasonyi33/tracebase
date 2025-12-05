/**
 * Generate a Midnight wallet address for testnet funding
 * Uses v5.0.0 WalletBuilder.build() API with HD wallet derivation
 * 
 * Based on: #file:wallet.md v5.0.0 specifications
 */

import { WalletBuilder } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/zswap';
import { generateRandomSeed, HDWallet, Roles } from '@midnight-ntwrk/wallet-sdk-hd';
import * as Rx from 'rxjs';

// Testnet_02 endpoints
const TESTNET_CONFIG = {
  indexer: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
  indexerWS: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws',
  proofServer: 'http://127.0.0.1:6300',
  node: 'https://rpc.testnet-02.midnight.network'
};

/**
 * Derive Zswap wallet seed from HD wallet
 * Path: m/44'/2400'/0'/3/0
 */
function deriveWalletSeed(hdSeed) {
  const wallet = HDWallet.fromSeed(hdSeed);
  
  if (wallet.type !== 'seedOk') {
    throw new Error('Failed to initialize HD Wallet');
  }
  
  const zswapKey = wallet.hdWallet
    .selectAccount(0)
    .selectRole(Roles.Zswap)
    .deriveKeyAt(0);
  
  if (zswapKey.type !== 'keyDerived') {
    throw new Error('Failed to derive Zswap key');
  }
  
  return zswapKey.key;
}

/**
 * Convert Uint8Array to hex string
 * Critical: Must use proper padding for correct encoding
 */
function toHexString(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function generateWallet() {
  try {
    console.log('🔐 Generating HD wallet seed...');
    const hdSeed = generateRandomSeed(); // 64 bytes
    
    console.log('🔑 Deriving Zswap key (m/44\'/2400\'/0\'/3/0)...');
    const zswapKey = deriveWalletSeed(hdSeed);
    const walletSeed = toHexString(zswapKey.key);
    
    console.log('🌐 Connecting to Midnight Testnet_02...');
    console.log(`   Indexer: ${TESTNET_CONFIG.indexer}`);
    console.log(`   WebSocket: ${TESTNET_CONFIG.indexerWS}`);
    console.log(`   Node RPC: ${TESTNET_CONFIG.node}`);
    
    // Use v5.0.0 API: WalletBuilder.build()
    const wallet = await WalletBuilder.build(
      TESTNET_CONFIG.indexer,
      TESTNET_CONFIG.indexerWS,
      TESTNET_CONFIG.proofServer,
      TESTNET_CONFIG.node,
      walletSeed,
      NetworkId.TestNet, // Direct parameter from @midnight-ntwrk/zswap
      'error' // LogLevel
    );
    
    wallet.start();
    const state = await Rx.firstValueFrom(wallet.state());
    const address = state.address;
    
    console.log('\n✅ Wallet generated successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📍 WALLET ADDRESS (for testnet faucet):');
    console.log(`   ${address}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🔑 WALLET SEED (save to .env):');
    console.log(`   WALLET_SEED=${walletSeed}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n📝 NEXT STEPS:');
    console.log('1. Request testnet tokens from faucet:');
    console.log('   https://faucet.testnet.midnight.network/');
    console.log(`2. Send tDUST to: ${address}`);
    console.log('3. Check balance: npm run check-balance');
    console.log('4. Deploy contract: npm run deploy');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Close wallet connection
    await wallet.close();
    
  } catch (error) {
    console.error('❌ Error generating wallet:', error);
    process.exit(1);
  }
}

// Run wallet generation
generateWallet();
