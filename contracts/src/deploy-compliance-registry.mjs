/**
 * Deploy ComplianceRegistry to Midnight testnet.
 *
 * Prerequisites:
 *  1. Proof server running on localhost:6300 (Docker or binary)
 *  2. Funded wallet (testnet tDUST) — use https://midnight.network/test-faucet
 *  3. @midnight-ntwrk packages installed:
 *       npm install @midnight-ntwrk/wallet @midnight-ntwrk/midnight-js-contracts \
 *         @midnight-ntwrk/midnight-js-http-client-proof-provider \
 *         @midnight-ntwrk/midnight-js-indexer-public-data-provider \
 *         @midnight-ntwrk/midnight-js-node-zk-config-provider \
 *         @midnight-ntwrk/midnight-js-level-private-state-provider \
 *         @midnight-ntwrk/midnight-js-network-id \
 *         @midnight-ntwrk/midnight-js-types \
 *         @midnight-ntwrk/ledger @midnight-ntwrk/zswap
 *
 * Usage:
 *   WALLET_SEED=<hex> node --experimental-vm-modules src/deploy-compliance-registry.mjs
 *
 * Or with .env:
 *   echo "WALLET_SEED=c21624..." > .env
 *   node --experimental-vm-modules src/deploy-compliance-registry.mjs
 */

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import * as fs from 'fs';
import * as Rx from 'rxjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const contractsRoot = join(__dirname, '..');

// Load .env if present
try {
  const { config } = await import('dotenv');
  config({ path: join(contractsRoot, '.env') });
} catch {
  // dotenv not required if env vars set externally
}

const require = createRequire(import.meta.url);

// ─── Configuration ────────────────────────────────────────────

const TESTNET = {
  indexer: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
  indexerWS: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/ws',
  node: 'https://rpc.testnet-02.midnight.network',
  proofServer: 'http://127.0.0.1:6300',
};

const WALLET_SEED = process.env.WALLET_SEED;
if (!WALLET_SEED) {
  console.error('❌ WALLET_SEED not set. Provide via env or .env file.');
  process.exit(1);
}

// ─── Imports (dynamic, fails fast if packages missing) ────────

async function loadDeps() {
  try {
    const { WalletBuilder } = await import('@midnight-ntwrk/wallet');
    const { deployContract } = await import('@midnight-ntwrk/midnight-js-contracts');
    const { httpClientProofProvider } = await import(
      '@midnight-ntwrk/midnight-js-http-client-proof-provider'
    );
    const { indexerPublicDataProvider } = await import(
      '@midnight-ntwrk/midnight-js-indexer-public-data-provider'
    );
    const { NodeZkConfigProvider } = await import(
      '@midnight-ntwrk/midnight-js-node-zk-config-provider'
    );
    const { levelPrivateStateProvider } = await import(
      '@midnight-ntwrk/midnight-js-level-private-state-provider'
    );
    const {
      NetworkId,
      setNetworkId,
      getZswapNetworkId,
      getLedgerNetworkId,
    } = await import('@midnight-ntwrk/midnight-js-network-id');
    const { createBalancedTx } = await import('@midnight-ntwrk/midnight-js-types');
    const { nativeToken, Transaction } = await import('@midnight-ntwrk/ledger');
    const { Transaction: ZswapTransaction } = await import('@midnight-ntwrk/zswap');

    return {
      WalletBuilder,
      deployContract,
      httpClientProofProvider,
      indexerPublicDataProvider,
      NodeZkConfigProvider,
      levelPrivateStateProvider,
      NetworkId,
      setNetworkId,
      getZswapNetworkId,
      getLedgerNetworkId,
      createBalancedTx,
      nativeToken,
      Transaction,
      ZswapTransaction,
    };
  } catch (err) {
    console.error('❌ Missing @midnight-ntwrk packages. Install them first:');
    console.error('   npm install @midnight-ntwrk/wallet @midnight-ntwrk/midnight-js-contracts ...');
    console.error(`   Error: ${err.message}`);
    process.exit(1);
  }
}

// ─── Main ─────────────────────────────────────────────────────

async function main() {
  console.log('🚀 ComplianceRegistry Deployment to Midnight Testnet\n');

  // WebSocket polyfill for Node
  const { WebSocket } = await import('ws');
  globalThis.WebSocket = WebSocket;

  const deps = await loadDeps();
  deps.setNetworkId(deps.NetworkId.TestNet);

  // 1. Build wallet
  console.log('Building wallet from seed…');
  const wallet = await deps.WalletBuilder.buildFromSeed(
    TESTNET.indexer,
    TESTNET.indexerWS,
    TESTNET.proofServer,
    TESTNET.node,
    WALLET_SEED,
    deps.getZswapNetworkId(),
    'info',
  );

  wallet.start();
  const state = await Rx.firstValueFrom(wallet.state());
  console.log(`  Address: ${state.address}`);
  console.log(`  Coin PK: ${state.coinPublicKey}`);

  let balance = state.balances[deps.nativeToken()] || 0n;
  if (balance === 0n) {
    console.log('⏳ Waiting for funds (use faucet: https://midnight.network/test-faucet) …');
    balance = await Rx.firstValueFrom(
      wallet.state().pipe(
        Rx.filter((s) => (s.balances[deps.nativeToken()] ?? 0n) > 0n),
        Rx.map((s) => s.balances[deps.nativeToken()]),
      ),
    );
  }
  console.log(`  Balance: ${balance}\n`);

  // 2. Load contract
  console.log('Loading ComplianceRegistry contract…');
  const contractModulePath = join(
    contractsRoot,
    'managed',
    'ComplianceRegistry',
    'contract',
    'index.cjs',
  );
  if (!fs.existsSync(contractModulePath)) {
    console.error('❌ Contract not compiled. Run:');
    console.error('   compactc ComplianceRegistry.compact managed/ComplianceRegistry/');
    process.exit(1);
  }

  const ContractModule = require(contractModulePath);

  // The owner_id for initialState is derived from the wallet's coin public key
  const ownerIdBigInt = BigInt('0x' + state.coinPublicKey.slice(0, 16));
  const contractInstance = new ContractModule.Contract({
    get_scan_score: (_ctx, _scanResult) => [_ctx.transactionContext, [85n]],
  });

  // 3. Providers
  console.log('Setting up providers…');
  const zkConfigPath = join(contractsRoot, 'managed', 'ComplianceRegistry');

  const walletState = await Rx.firstValueFrom(wallet.state());
  const walletProvider = {
    coinPublicKey: walletState.coinPublicKey,
    encryptionPublicKey: walletState.encryptionPublicKey,
    balanceTx(tx, newCoins) {
      return wallet
        .balanceTransaction(
          deps.ZswapTransaction.deserialize(
            tx.serialize(deps.getLedgerNetworkId()),
            deps.getZswapNetworkId(),
          ),
          newCoins,
        )
        .then((tx) => wallet.proveTransaction(tx))
        .then((zswapTx) =>
          deps.Transaction.deserialize(
            zswapTx.serialize(deps.getZswapNetworkId()),
            deps.getLedgerNetworkId(),
          ),
        )
        .then(deps.createBalancedTx);
    },
    submitTx(tx) {
      return wallet.submitTransaction(tx);
    },
  };

  const providers = {
    privateStateProvider: deps.levelPrivateStateProvider({
      privateStateStoreName: 'compliance-registry-state',
    }),
    publicDataProvider: deps.indexerPublicDataProvider(
      TESTNET.indexer,
      TESTNET.indexerWS,
    ),
    zkConfigProvider: new deps.NodeZkConfigProvider(zkConfigPath),
    proofProvider: deps.httpClientProofProvider(TESTNET.proofServer),
    walletProvider,
    midnightProvider: walletProvider,
  };

  // 4. Deploy
  console.log('🚀 Deploying ComplianceRegistry (this may take 30-90s)…\n');

  const deployed = await deps.deployContract(providers, {
    contract: contractInstance,
    privateStateId: 'complianceRegistryState',
    initialPrivateState: {},
  });

  const contractAddress = deployed.deployTxData.public.contractAddress;

  // 5. Save result
  console.log('\n✅ DEPLOYED!');
  console.log(`📍 Contract Address: ${contractAddress}\n`);

  const deploymentInfo = {
    contract: 'ComplianceRegistry',
    contractAddress,
    deployedAt: new Date().toISOString(),
    network: 'testnet-02',
    circuits: [
      'record_consent',
      'revoke_consent',
      'update_policy',
      'verify_consent',
      'anchorConsent',
      'anchorBatch',
      'verifyDataset',
      'batch_anchor',
    ],
  };

  const outPath = join(contractsRoot, 'deployment-compliance-registry.json');
  fs.writeFileSync(outPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`💾 Saved to ${outPath}`);

  await wallet.close();
  console.log('Done.');
}

main().catch((err) => {
  console.error('❌ Deployment failed:', err);
  process.exit(1);
});
