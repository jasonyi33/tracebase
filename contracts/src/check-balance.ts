import { WalletBuilder } from "@midnight-ntwrk/wallet";
import {
  NetworkId,
  setNetworkId,
  getZswapNetworkId,
} from "@midnight-ntwrk/midnight-js-network-id";
import { nativeToken } from "@midnight-ntwrk/ledger";
import { WebSocket } from "ws";
import * as fs from "fs";
import * as Rx from "rxjs";

// Fix WebSocket for Node.js environment
// @ts-ignore
globalThis.WebSocket = WebSocket;

// Configure for Midnight Testnet
setNetworkId(NetworkId.TestNet);

// Testnet connection endpoints
const TESTNET_CONFIG = {
  indexer: "https://indexer.testnet-02.midnight.network/api/v1/graphql",
  indexerWS: "wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws",
  node: "https://rpc.testnet-02.midnight.network",
  proofServer: "http://127.0.0.1:6300",
};

async function checkBalance() {
  try {
    console.log("🌙 Checking Midnight wallet balance...\n");

    // Load wallet info
    const walletInfoPath = 'wallet-info.json';
    if (!fs.existsSync(walletInfoPath)) {
      console.error("❌ No wallet-info.json found. Run 'npm run generate-wallet' first.");
      process.exit(1);
    }

    const walletInfo = JSON.parse(fs.readFileSync(walletInfoPath, 'utf8'));
    const walletSeed = walletInfo.walletSeed;

    console.log(`📍 Full Wallet Address:`);
    console.log(`   ${walletInfo.walletAddress}`);
    console.log(`🌐 Network: ${walletInfo.network}`);
    console.log(`📅 Created: ${walletInfo.createdAt}\n`);

    // Build wallet from seed
    console.log("🔌 Connecting to wallet...");
    const wallet = await WalletBuilder.buildFromSeed(
      TESTNET_CONFIG.indexer,
      TESTNET_CONFIG.indexerWS,
      TESTNET_CONFIG.proofServer,
      TESTNET_CONFIG.node,
      walletSeed,
      getZswapNetworkId(),
      "info"
    );

    wallet.start();
    console.log("⏳ Syncing with network...");

    // Wait for initial sync
    const state = await Rx.firstValueFrom(
      wallet.state().pipe(
        Rx.tap((state) => {
          if (state.syncProgress) {
            console.log(`   Sync: ${state.syncProgress.synced ? '✅' : '⏳'} synced`);
          }
        }),
        Rx.filter((state) => state.syncProgress?.synced === true),
        Rx.take(1)
      )
    );

    const balance = state.balances[nativeToken()] || 0n;
    
    // Convert from smallest unit to readable format (assuming 6 decimal places like most tokens)
    const balanceFormatted = Number(balance) / 1000000;
    
    console.log("\n💰 Current Balance:");
    console.log(`   Raw: ${balance} (smallest units)`);
    console.log(`   Formatted: ${balanceFormatted} tDUST`);
    console.log(`   All balances: ${JSON.stringify(state.balances, (key, value) => 
      typeof value === 'bigint' ? value.toString() : value, 2)}`);
    
    if (balance === 0n) {
      console.log("\n🚰 To fund your wallet:");
      console.log("1. Visit: https://midnight.network/test-faucet");
      console.log("2. Copy the FULL address above (all characters):");
      console.log(`   ${walletInfo.walletAddress}`);
      console.log("3. Request testnet tokens");
      console.log("4. Wait ~30 seconds, then check balance again");
      console.log("\n⚠️  Make sure you copied the COMPLETE address!");
      console.log("   The address should start with 'mn_shield-addr_test1'");
      console.log(`   Total length: ${walletInfo.walletAddress.length} characters`);
    } else {
      console.log("\n✅ Wallet is funded! Ready for deployment.");
      console.log("   Run 'npm run deploy' to deploy the contract.");
    }

    // Cleanup
    process.exit(0);

  } catch (error) {
    console.error("❌ Failed to check balance:", error);
    process.exit(1);
  }
}

checkBalance();
