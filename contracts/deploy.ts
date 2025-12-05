import { WalletBuilder } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import { deployContract } from '@midnight-ntwrk/midnight-js-contracts';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { createWalletProvider } from './wallet-provider';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';

// Load environment variables from midnight-service/.env
dotenv.config({ path: path.join(__dirname, '../midnight-service/.env') });

/**
 * Deploy ConsentManager contract to Midnight testnet
 * 
 * This script:
 * 1. Builds a wallet using WalletBuilder (v4.0.0+)
 * 2. Waits for wallet to sync with the blockchain
 * 3. Sets up the 5 required providers
 * 4. Loads the compiled contract from managed/ folder
 * 5. Deploys the contract with initial state
 * 6. Saves deployment info to deployment.json
 */
async function deployConsentManager() {
  console.log('📦 Building Midnight wallet...');
  
  // Validate environment variables
  if (!process.env.WALLET_SEED) {
    throw new Error('WALLET_SEED not found in .env file. Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  }
  
  if (process.env.WALLET_SEED.length !== 64) {
    throw new Error('WALLET_SEED must be 64 hex characters');
  }
  
  const indexerUrl = process.env.INDEXER_URL || 'https://indexer.testnet-02.midnight.network/api/v1/graphql';
  const indexerWsUrl = process.env.INDEXER_WS_URL || 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/stream';
  const proofServerUrl = process.env.PROOF_SERVER_URL || 'http://127.0.0.1:6300';
  
  console.log('🔧 Configuration:');
  console.log(`   Indexer: ${indexerUrl}`);
  console.log(`   Indexer WS: ${indexerWsUrl}`);
  console.log(`   Proof Server: ${proofServerUrl}`);
  console.log(`   Network: testnet-02`);
  
  // Build wallet with WalletBuilder (v4.0.0+ pattern)
  const wallet = await WalletBuilder.build(
    indexerUrl,
    indexerWsUrl,
    proofServerUrl,
    '', // nodeUrl not used for testnet
    process.env.WALLET_SEED,
    NetworkId.TestNet
  );
  
  console.log('⏳ Waiting for wallet to sync...');
  
  // Wait for wallet to fully sync
  await firstValueFrom(
    wallet.state().pipe(
      filter((state) => state.syncProgress === 1)
    )
  );
  
  const walletState = wallet.state().value;
  console.log('✅ Wallet synced successfully');
  console.log(`   Address: ${walletState.address}`);
  console.log(`   Balance: ${walletState.balances?.unshielded || 0} tDUST`);
  
  // Set up the 5 required providers
  console.log('🔧 Setting up providers...');
  
  const privateStateProvider = levelPrivateStateProvider({
    privateStateStoreName: 'consent-manager-private-state'
  });
  
  const publicDataProvider = indexerPublicDataProvider(
    indexerUrl,
    indexerWsUrl
  );
  
  const zkConfigProvider = new NodeZkConfigProvider();
  
  const proofProvider = httpClientProofProvider(proofServerUrl);
  
  const midnightProvider = createWalletProvider(wallet);
  
  const providers = {
    privateStateProvider,
    publicDataProvider,
    zkConfigProvider,
    proofProvider,
    midnightProvider
  };
  
  console.log('✅ Providers initialized');
  
  // Load compiled contract from managed/ folder
  console.log('📄 Loading contract from managed/ folder...');
  
  const contractPath = path.join(__dirname, 'managed', 'ConsentManager', 'index.cjs');
  
  if (!fs.existsSync(contractPath)) {
    throw new Error(
      `Contract not found at ${contractPath}. ` +
      `Please compile the contract first: cd contracts && compactc compile ConsentManager.compact .`
    );
  }
  
  const ContractModule = await import(contractPath);
  
  // Initialize contract with owner ID
  // Using a test owner ID (12345) - in production this would be a real owner identifier
  const OWNER_ID = 12345;
  const contract = new ContractModule.Contract({ owner: OWNER_ID });
  
  console.log(`✅ Contract loaded with owner ID: ${OWNER_ID}`);
  
  // Deploy contract to testnet
  console.log('🚀 Deploying contract to Midnight testnet...');
  console.log('   This may take 30-60 seconds...');
  
  const startTime = Date.now();
  
  try {
    const deployed = await deployContract(providers, contract);
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log(`✅ Contract deployed successfully in ${duration}s!`);
    console.log(`📍 Contract Address: ${deployed.contractAddress}`);
    
    // Save deployment info
    const deploymentInfo = {
      contractAddress: deployed.contractAddress,
      deployedAt: new Date().toISOString(),
      network: 'testnet-02',
      ownerAddress: walletState.address,
      ownerId: OWNER_ID,
      indexerUrl,
      proofServerUrl
    };
    
    const deploymentPath = path.join(__dirname, 'deployment.json');
    fs.writeFileSync(
      deploymentPath,
      JSON.stringify(deploymentInfo, null, 2)
    );
    
    console.log(`💾 Deployment info saved to ${deploymentPath}`);
    console.log('');
    console.log('🎯 Next steps:');
    console.log(`   1. Copy this contract address to midnight-service/.env:`);
    console.log(`      CONTRACT_ADDRESS=${deployed.contractAddress}`);
    console.log('');
    console.log(`   2. Start the midnight service:`);
    console.log(`      cd midnight-service && npm run dev`);
    console.log('');
    
    // Close wallet connection
    wallet.close();
    
    return deployed;
    
  } catch (error: any) {
    console.error('❌ Deployment failed:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    
    wallet.close();
    throw error;
  }
}

// Run deployment
deployConsentManager()
  .then(() => {
    console.log('✅ Deployment completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  });
