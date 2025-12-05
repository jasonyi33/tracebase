import { WalletBuilder } from "@midnight-ntwrk/wallet";
import { deployContract } from "@midnight-ntwrk/midnight-js-contracts";
import { httpClientProofProvider } from "@midnight-ntwrk/midnight-js-http-client-proof-provider";
import { indexerPublicDataProvider } from "@midnight-ntwrk/midnight-js-indexer-public-data-provider";
import { NodeZkConfigProvider } from "@midnight-ntwrk/midnight-js-node-zk-config-provider";
import { levelPrivateStateProvider } from "@midnight-ntwrk/midnight-js-level-private-state-provider";
import {
  NetworkId as MidnightJsNetworkId,
  setNetworkId,
  getZswapNetworkId,
  getLedgerNetworkId
} from "@midnight-ntwrk/midnight-js-network-id";
import { createBalancedTx } from "@midnight-ntwrk/midnight-js-types";
import { nativeToken, Transaction } from "@midnight-ntwrk/ledger";
import { NetworkId, Transaction as ZswapTransaction } from "@midnight-ntwrk/zswap";
import { WebSocket } from "ws";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import * as Rx from "rxjs";
import * as dotenv from "dotenv";

// ES module __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, "../../midnight-service/.env") });

// Fix WebSocket for Node.js environment
// @ts-ignore
globalThis.WebSocket = WebSocket;

// Configure for Midnight Testnet
setNetworkId(MidnightJsNetworkId.TestNet);

// Testnet connection endpoints
const TESTNET_CONFIG = {
  indexer: "https://indexer.testnet-02.midnight.network/api/v1/graphql",
  indexerWS: "wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws",
  node: "https://rpc.testnet-02.midnight.network",
  proofServer: "http://127.0.0.1:6300"
};

const waitForFunds = (wallet) =>
  Rx.firstValueFrom(
    wallet.state().pipe(
      Rx.tap((state) => {
        if (state.syncProgress) {
          console.log(
            `Sync progress: synced=${state.syncProgress.synced}, sourceGap=${state.syncProgress.lag.sourceGap}, applyGap=${state.syncProgress.lag.applyGap}`
          );
        }
      }),
      Rx.filter((state) => state.syncProgress?.synced === true),
      Rx.map((s) => s.balances[nativeToken()] ?? 0n),
      Rx.filter((balance) => balance > 0n),
      Rx.tap((balance) => console.log(`Wallet funded with balance: ${balance}`))
    )
  );

async function main() {
  console.log("Midnight ConsentManager Deployment\n");

  const walletSeed = process.env.WALLET_SEED;
  if (!walletSeed) {
    console.error("ERROR: WALLET_SEED not found in .env file");
    console.log("Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"");
    process.exit(1);
  }

  try {
    // Build wallet from seed using v5.0.0 API
    console.log("Building wallet...");
    const wallet = await WalletBuilder.build(
      TESTNET_CONFIG.indexer,
      TESTNET_CONFIG.indexerWS,
      TESTNET_CONFIG.proofServer,
      TESTNET_CONFIG.node,
      walletSeed,
      NetworkId.TestNet, // v5.0.0: Direct NetworkId parameter
      "info"
    );

    wallet.start();
    const state = await Rx.firstValueFrom(wallet.state());

    console.log(`\n✅ Your wallet address (Bech32m): ${state.address}`);
    console.log(`\n📍 Coin Public Key (hex): ${state.coinPublicKey}`);
    console.log(`📍 Encryption Public Key (hex): ${state.encryptionPublicKey}\n`);
    console.log(`Try using the Coin Public Key in the faucet if the Bech32m address doesn't work.\n`);

    let balance = state.balances[nativeToken()] || 0n;

    if (balance === 0n) {
      console.log(`⚠️  Your wallet balance is: 0`);
      console.log("📍 Visit: https://midnight.network/test-faucet to get some funds.");
      console.log(`⏳ Waiting to receive tokens...`);
      balance = await waitForFunds(wallet);
    }

    console.log(`💰 Balance: ${balance}\n`);

    // Load compiled contract files
    console.log("Loading contract...");
    const contractPath = path.join(__dirname, "..");
    const contractModulePath = path.join(
      contractPath,
      "managed",
      "ConsentManager",
      "contract",
      "index.cjs"
    );

    if (!fs.existsSync(contractModulePath)) {
      console.error("❌ Contract not found! Run: compactc compile ConsentManager.compact .");
      process.exit(1);
    }

    const ConsentManagerModule = await import(contractModulePath);
    
    // Contract expects a witnesses object with implementations for witness functions
    const witnesses = {
      // Witness function implementations (can be simple stubs for deployment)
      generate_consent_commitment: (user_id, consent_details) => {
        // Return a dummy 32-byte commitment
        return [new Uint8Array(32)];
      },
      generate_policy_commitment: (policy_id, policy_content) => {
        // Return a dummy 32-byte commitment
        return [new Uint8Array(32)];
      },
      generate_consent_proof: (user_id, purpose_id, consent_details) => {
        // Return a dummy 64-byte proof
        return [new Uint8Array(64)];
      },
      validate_consent_data: (consent_data) => {
        // Return true by default
        return [true];
      }
    };
    
    const contractInstance = new ConsentManagerModule.Contract(witnesses);

    // Create wallet provider for transactions
    const walletState = await Rx.firstValueFrom(wallet.state());

    const walletProvider = {
      coinPublicKey: walletState.coinPublicKey,
      encryptionPublicKey: walletState.encryptionPublicKey,
      balanceTx(tx, newCoins) {
        return wallet
          .balanceTransaction(
            ZswapTransaction.deserialize(
              tx.serialize(getLedgerNetworkId()),
              getZswapNetworkId()
            ),
            newCoins
          )
          .then((tx) => wallet.proveTransaction(tx))
          .then((zswapTx) =>
            Transaction.deserialize(
              zswapTx.serialize(getZswapNetworkId()),
              getLedgerNetworkId()
            )
          )
          .then(createBalancedTx);
      },
      submitTx(tx) {
        return wallet.submitTransaction(tx);
      }
    };

    // Configure all required providers
    console.log("Setting up providers...");
    const zkConfigPath = path.join(contractPath, "managed", "ConsentManager");
    const providers = {
      privateStateProvider: levelPrivateStateProvider({
        privateStateStoreName: "consent-manager-state"
      }),
      publicDataProvider: indexerPublicDataProvider(
        TESTNET_CONFIG.indexer,
        TESTNET_CONFIG.indexerWS
      ),
      zkConfigProvider: new NodeZkConfigProvider(zkConfigPath),
      proofProvider: httpClientProofProvider(TESTNET_CONFIG.proofServer),
      walletProvider: walletProvider,
      midnightProvider: walletProvider
    };

    // Deploy contract to blockchain
    console.log("🚀 Deploying contract (30-60 seconds)...\n");

    const deployed = await deployContract(providers, {
      contract: contractInstance,
      privateStateId: "consentManagerState",
      initialPrivateState: {},
      args: [12345n]  // Constructor argument: owner (Uint<32>) - must be BigInt
    });

    const contractAddress = deployed.deployTxData.public.contractAddress;

    // Save deployment information
    console.log("\n✅ DEPLOYED!");
    console.log(`📍 Contract Address: ${contractAddress}\n`);

    const info = {
      contractAddress,
      deployedAt: new Date().toISOString(),
      network: "testnet-02"
    };

    const deploymentPath = path.join(contractPath, "deployment.json");
    fs.writeFileSync(deploymentPath, JSON.stringify(info, null, 2));
    console.log("💾 Saved to deployment.json");
    console.log("\n📝 Next step: Copy the contract address to midnight-service/.env as CONTRACT_ADDRESS\n");

    // Close wallet connection
    await wallet.close();

  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

main().catch(console.error);
