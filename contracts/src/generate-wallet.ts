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

async function generateWallet() {
  try {
    console.log("🌙 Generating new Midnight wallet for deployment...\n");

    // Generate new wallet seed using crypto.getRandomValues()
    const bytes = new Uint8Array(32);
    // @ts-ignore
    crypto.getRandomValues(bytes);
    const walletSeed = Array.from(bytes, (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");

    console.log("🔐 Generated wallet seed (SAVE THIS!):");
    console.log(`${walletSeed}\n`);

    // Build wallet from seed
    console.log("🔨 Building wallet...");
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
    const state = await Rx.firstValueFrom(wallet.state());

    console.log("✅ Wallet created successfully!\n");
    console.log("📍 Your wallet address:");
    console.log(`${state.address}\n`);

    const balance = state.balances[nativeToken()] || 0n;
    console.log(`💰 Current balance: ${balance}`);

    if (balance === 0n) {
      console.log("\n🚰 To get testnet tokens:");
      console.log("1. Visit: https://midnight.network/test-faucet");
      console.log(`2. Send tokens to: ${state.address}`);
      console.log("3. Then run: npm run deploy");
    }

    // Save seed to file for deployment
    fs.writeFileSync('.wallet-seed', walletSeed);
    console.log("\n💾 Seed saved to .wallet-seed file for deployment");

    // Save deployment info
    const deploymentInfo = {
      walletAddress: state.address,
      walletSeed: walletSeed,
      network: "testnet",
      createdAt: new Date().toISOString()
    };
    
    fs.writeFileSync('wallet-info.json', JSON.stringify(deploymentInfo, null, 2));
    console.log("📝 Wallet info saved to wallet-info.json");

    // Wallet cleanup handled by Node.js process exit

  } catch (error) {
    console.error("❌ Failed to generate wallet:", error);
    process.exit(1);
  }
}

generateWallet();
