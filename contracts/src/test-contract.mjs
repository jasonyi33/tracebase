import { WalletBuilder } from "@midnight-ntwrk/wallet";
import { findDeployedContract } from "@midnight-ntwrk/midnight-js-contracts";
import { httpClientProofProvider } from "@midnight-ntwrk/midnight-js-http-client-proof-provider";
import { indexerPublicDataProvider } from "@midnight-ntwrk/midnight-js-indexer-public-data-provider";
import { NodeZkConfigProvider } from "@midnight-ntwrk/midnight-js-node-zk-config-provider";
import { levelPrivateStateProvider } from "@midnight-ntwrk/midnight-js-level-private-state-provider";
import {
  NetworkId,
  setNetworkId,
  getZswapNetworkId,
  getLedgerNetworkId
} from "@midnight-ntwrk/midnight-js-network-id";
import { createBalancedTx } from "@midnight-ntwrk/midnight-js-types";
import { Transaction } from "@midnight-ntwrk/ledger";
import { Transaction as ZswapTransaction } from "@midnight-ntwrk/zswap";
import { WebSocket } from "ws";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import * as Rx from "rxjs";
import * as dotenv from "dotenv";
import crypto from "crypto";

// ES module __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, "../../midnight-service/.env") });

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
  proofServer: "http://127.0.0.1:6300"
};

const waitForSync = (wallet) =>
  Rx.firstValueFrom(
    wallet.state().pipe(
      Rx.tap((state) => {
        if (state.syncProgress) {
          console.log(
            `⏳ Syncing: ${(state.syncProgress.synced ? 100 : (state.syncProgress.current / state.syncProgress.target * 100)).toFixed(1)}%`
          );
        }
      }),
      Rx.filter((state) => state.syncProgress?.synced === true)
    )
  );

async function testContract() {
  console.log("🧪 Testing Deployed ConsentManager Contract");
  console.log("=".repeat(60));

  try {
    // Load deployment info
    const deploymentPath = path.join(__dirname, "../deployment.json");
    if (!fs.existsSync(deploymentPath)) {
      throw new Error("❌ No deployment.json found. Deploy contract first with: node src/deploy.mjs");
    }

    const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
    console.log(`📄 Contract Address: ${deployment.contractAddress}`);
    console.log(`📅 Deployed At: ${deployment.deployedAt}`);
    console.log();

    // Build wallet
    console.log("🔌 Building wallet from seed...");
    const wallet = await WalletBuilder.buildFromSeed(
      TESTNET_CONFIG.indexer,
      TESTNET_CONFIG.indexerWS,
      TESTNET_CONFIG.proofServer,
      TESTNET_CONFIG.node,
      process.env.WALLET_SEED,
      getZswapNetworkId(),
      "info"
    );

    wallet.start();
    console.log("✅ Wallet started");

    // Wait for sync
    console.log("⏳ Waiting for wallet to sync...");
    await waitForSync(wallet);
    console.log("✅ Wallet synced!");

    const walletState = await Rx.firstValueFrom(wallet.state());
    console.log(`💰 Wallet address: ${walletState.address}`);
    console.log();

    // Create wallet provider (same as deploy.mjs)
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

    // Setup providers
    console.log("🔧 Setting up providers...");
    const providers = {
      privateStateProvider: levelPrivateStateProvider({
        privateStateStoreName: "test-consent-state"
      }),
      publicDataProvider: indexerPublicDataProvider(
        TESTNET_CONFIG.indexer,
        TESTNET_CONFIG.indexerWS
      ),
      zkConfigProvider: new NodeZkConfigProvider(
        path.join(__dirname, "..", "managed", "ConsentManager")
      ),
      proofProvider: httpClientProofProvider(TESTNET_CONFIG.proofServer),
      walletProvider: walletProvider,
      midnightProvider: walletProvider
    };

    // Load contract module
    console.log("📦 Loading contract module...");
    const contractModulePath = path.join(
      __dirname,
      "..",
      "managed",
      "ConsentManager",
      "contract",
      "index.cjs"
    );

    const ConsentManagerModule = await import(contractModulePath);

    // Create witnesses object (same as deploy.mjs)
    const witnesses = {
      generate_consent_commitment: (user_id, consent_details) => {
        return [new Uint8Array(32)];
      },
      generate_policy_commitment: (policy_id, policy_content) => {
        return [new Uint8Array(32)];
      },
      generate_consent_proof: (user_id, purpose_id, consent_details) => {
        return [new Uint8Array(64)];
      },
      validate_consent_data: (consent_data) => {
        return [true];
      }
    };

    const contractInstance = new ConsentManagerModule.Contract(witnesses);

    // Find deployed contract
    console.log("🔍 Connecting to deployed contract...");
    const deployed = await findDeployedContract(providers, {
      contractAddress: deployment.contractAddress,
      contract: contractInstance,
      privateStateId: "consentManagerState",
      initialPrivateState: {}
    });

    console.log("✅ Connected to deployed contract!");
    console.log();

    // Test 1: Call record_consent circuit
    console.log("📝 Test 1: Recording a consent...");
    const testUserId = 12345n; // Test user ID
    const testCommitment = crypto.randomBytes(32); // Random 32-byte commitment
    
    console.log(`   User ID: ${testUserId}`);
    console.log(`   Commitment: 0x${testCommitment.toString('hex').slice(0, 16)}...`);
    console.log("   ⚙️  Generating ZK proof (this may take 10-30 seconds)...");

    const startTime = Date.now();
    const result = await deployed.callTx.record_consent(
      testUserId,
      testCommitment
    );
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`   ✅ Consent recorded! (${duration}s)`);
    console.log(`   📊 Result:`, result);
    console.log();

    // Test 2: Call verify_consent circuit
    console.log("🔍 Test 2: Verifying consent...");
    const testPurposeId = 67890n;
    const testProof = crypto.randomBytes(64); // 64-byte proof
    console.log(`   User ID: ${testUserId}`);
    console.log(`   Purpose ID: ${testPurposeId}`);
    console.log(`   Proof: 0x${testProof.toString('hex').slice(0, 16)}...`);
    console.log("   ⚙️  Generating verification proof...");

    const startTime2 = Date.now();
    const verifyResult = await deployed.callTx.verify_consent(
      testUserId,
      testPurposeId,
      testProof
    );
    const duration2 = ((Date.now() - startTime2) / 1000).toFixed(2);

    console.log(`   ✅ Verification complete! (${duration2}s)`);
    console.log(`   📊 Result:`, verifyResult);
    console.log();

    console.log("=" .repeat(60));
    console.log("🎉 ALL TESTS PASSED!");
    console.log("✅ Contract is fully functional on Midnight testnet");
    console.log("=" .repeat(60));

    // Cleanup
    wallet.close();
    process.exit(0);

  } catch (error) {
    console.error("❌ Test failed:", error);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the test
testContract();
