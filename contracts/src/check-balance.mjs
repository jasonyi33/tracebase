/**
 * Check wallet balance on Midnight Testnet_02
 * Uses v5.0.0 Wall    const address = state.address;
    const balance = state.balances[nativeToken()] ?? 0n;
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📍 WALLET ADDRESS:');
    console.log(`   ${address}`);
    console.log('📍 COIN PUBLIC KEY (hex):');
    console.log(`   ${state.coinPublicKey}`);
    console.log('📍 ENCRYPTION PUBLIC KEY (hex):');
    console.log(`   ${state.encryptionPublicKey}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💰 WALLET BALANCE:');
    console.log(`   ${balance} tDUST`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');build() API
 * 
 * Based on: #file:wallet.md v5.0.0 specifications
 */

import { WalletBuilder } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/zswap';
import { nativeToken } from '@midnight-ntwrk/ledger';
import * as Rx from 'rxjs';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load .env from contracts directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

// Testnet_02 endpoints
const TESTNET_CONFIG = {
  indexer: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
  indexerWS: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws',
  proofServer: 'http://127.0.0.1:6300',
  node: 'https://rpc.testnet-02.midnight.network'
};

async function checkBalance() {
  try {
    const walletSeed = process.env.WALLET_SEED;
    
    if (!walletSeed) {
      console.error('❌ Error: WALLET_SEED not found in .env file');
      console.log('\n📝 Please generate a wallet first:');
      console.log('   npm run generate-wallet');
      process.exit(1);
    }
    
    console.log('🌐 Connecting to Midnight Testnet_02...');
    console.log(`   Indexer: ${TESTNET_CONFIG.indexer}`);
    console.log(`   WebSocket: ${TESTNET_CONFIG.indexerWS}`);
    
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
    console.log('⏳ Syncing wallet state...');
    
    // Wait for wallet to fully sync with blockchain
    const state = await Rx.firstValueFrom(
      wallet.state().pipe(
        Rx.tap((s) => {
          if (s.syncProgress) {
            console.log(`   Sync: ${s.syncProgress.synced ? '✓' : '○'} synced, lag: ${s.syncProgress.lag.sourceGap}`);
          }
        }),
        Rx.filter((s) => s.syncProgress?.synced === true),
        Rx.take(1)
      )
    );
    
    const address = state.address;
    const balance = state.balances[nativeToken()] ?? 0n;
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('� WALLET ADDRESS:');
    console.log(`   ${address}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('�💰 WALLET BALANCE:');
    console.log(`   ${balance} tDUST`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (balance === 0n || balance === '0') {
      console.log('⚠️  Wallet has no funds');
      console.log('\n📝 NEXT STEPS:');
      console.log('1. Request testnet tokens from faucet:');
      console.log('   https://faucet.testnet.midnight.network/');
      console.log(`2. Send tDUST to: ${address}`);
      console.log('3. Wait 30-60 seconds for confirmation');
      console.log('4. Run this command again to verify\n');
    } else {
      console.log('✅ Wallet is funded!');
      console.log('\n📝 NEXT STEPS:');
      console.log('1. Deploy contract: npm run deploy');
      console.log('2. Update .env files with CONTRACT_ADDRESS\n');
    }
    
    // Close wallet connection
    await wallet.close();
    
  } catch (error) {
    console.error('❌ Error checking balance:', error);
    process.exit(1);
  }
}

// Run balance check
checkBalance();
