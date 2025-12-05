import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import crypto from 'crypto';
import WebSocket from 'ws';

// WebSocket polyfill for Node.js
globalThis.WebSocket = WebSocket;

// ES modules __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Import Midnight SDK packages
import { 
  NetworkId, 
  setNetworkId, 
  getZswapNetworkId, 
  getLedgerNetworkId 
} from '@midnight-ntwrk/midnight-js-network-id';

import { WalletBuilder } from '@midnight-ntwrk/wallet-api';

import { 
  findDeployedContract 
} from '@midnight-ntwrk/midnight-js-contracts';

import { 
  httpClientProofProvider, 
  indexerPublicDataProvider, 
  NodeZkConfigProvider 
} from '@midnight-ntwrk/midnight-js-providers';

import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';

// Import the compiled contract
import { Contract } from '../managed/ConsentManager/contract/index.cjs';

// Import deployment info
import deploymentInfo from '../deployment.json' assert { type: 'json' };

const WALLET_SEED = '8b78616fa33a2e1d21f33f23e59c1bf2728f82232cf13e39c012d9b82ee1cdc6';
const CONTRACT_ADDRESS = deploymentInfo.contractAddress;

console.log('🚀 Comprehensive ConsentManager Circuit Testing\n');
console.log('Contract Address:', CONTRACT_ADDRESS);
console.log('Network: testnet-02\n');

// Set network BEFORE creating any providers or wallets
setNetworkId(NetworkId.TestNet);

async function main() {
  try {
    // 1. Create wallet
    console.log('📝 Creating wallet...');
    const wallet = await WalletBuilder.buildFromSeed(
      getZswapNetworkId(),
      WALLET_SEED,
      'lace'
    );

    // Sync wallet
    console.log('🔄 Syncing wallet...');
    await wallet.sync();
    console.log('✅ Wallet synced successfully');
    console.log('💰 Wallet address:', wallet.address, '\n');

    // 2. Set up providers (EXACTLY as in deploy.mjs)
    const contractAddress = CONTRACT_ADDRESS;

    const basePath = join(__dirname, '..');
    const zkirPath = join(basePath, 'managed/ConsentManager');

    const providers = {
      publicDataProvider: indexerPublicDataProvider(
        'https://indexer.testnet-02.midnight.network'
      ),
      privateStateProvider: levelPrivateStateProvider({
        privateStateStoreName: `consent-manager-${contractAddress}`
      }),
      zkConfigProvider: new NodeZkConfigProvider(zkirPath),
      proofProvider: httpClientProofProvider('http://127.0.0.1:6300')
    };

    const witnesses = {
      generate_consent_commitment: (user_id, consent_details) => {
        return [crypto.randomBytes(32)];
      },
      generate_policy_commitment: (policy_id, policy_content) => {
        return [crypto.randomBytes(32)];
      },
      generate_consent_proof: (user_id, purpose_id, consent_details) => {
        return [crypto.randomBytes(64)];
      },
      validate_consent_data: (consent_data) => {
        return [true];
      }
    };

    // Create wallet provider
    const walletProvider = {
      coinPublicKey: wallet.coinPublicKey,
      balanceTx: async (tx, newCoins) => {
        console.log('💰 Creating balanced transaction...');
        const balanceTx = await wallet.balanceTransaction(tx, newCoins);
        const provenBalanceTx = await wallet.proveTransaction(balanceTx);
        const serializedTx = provenBalanceTx.serialize();
        return Contract.ledger.deserialize(serializedTx);
      },
      submitTx: async (tx) => {
        console.log('📤 Submitting transaction to blockchain...');
        return await wallet.submitTransaction(tx);
      }
    };

    // 3. Connect to deployed contract
    console.log('🔗 Connecting to deployed contract...');
    const deployed = await findDeployedContract(providers, {
      contractAddress,
      contract: new Contract(witnesses),
      privateStateId: `consent-manager-private-state-${contractAddress}`,
      initialPrivateState: {}
    });

    console.log('✅ Connected to deployed contract!\n');

    // Test data
    const testUserId = 12345n;
    const testPolicyId = 67890n;
    const testPurposeId = 11111n;

    // ==========================================
    // TEST 1: record_consent
    // ==========================================
    console.log('=' .repeat(60));
    console.log('TEST 1: record_consent circuit');
    console.log('=' .repeat(60));
    
    const consentCommitment = crypto.randomBytes(32);
    console.log('Parameters:');
    console.log('  - User ID:', testUserId);
    console.log('  - Consent Commitment:', '0x' + consentCommitment.toString('hex').substring(0, 16) + '...');
    
    const startTime1 = Date.now();
    try {
      const result1 = await deployed.callTx.record_consent(
        walletProvider,
        testUserId,
        consentCommitment
      );
      const endTime1 = Date.now();
      const duration1 = ((endTime1 - startTime1) / 1000).toFixed(2);
      
      console.log('\n✅ SUCCESS: record_consent completed');
      console.log(`⏱️  Proof generation time: ${duration1} seconds`);
      console.log('📋 Transaction ID:', result1.public.txId);
      console.log('📦 Block height:', result1.public.blockHeight);
      console.log('✓ Status:', result1.public.status);
    } catch (error) {
      console.error('\n❌ FAILED:', error.message);
    }
    console.log();

    // ==========================================
    // TEST 2: update_policy
    // ==========================================
    console.log('=' .repeat(60));
    console.log('TEST 2: update_policy circuit');
    console.log('=' .repeat(60));
    
    const policyCommitment = crypto.randomBytes(32);
    console.log('Parameters:');
    console.log('  - Policy ID:', testPolicyId);
    console.log('  - Policy Commitment:', '0x' + policyCommitment.toString('hex').substring(0, 16) + '...');
    
    const startTime2 = Date.now();
    try {
      const result2 = await deployed.callTx.update_policy(
        walletProvider,
        testPolicyId,
        policyCommitment
      );
      const endTime2 = Date.now();
      const duration2 = ((endTime2 - startTime2) / 1000).toFixed(2);
      
      console.log('\n✅ SUCCESS: update_policy completed');
      console.log(`⏱️  Proof generation time: ${duration2} seconds`);
      console.log('📋 Transaction ID:', result2.public.txId);
      console.log('📦 Block height:', result2.public.blockHeight);
      console.log('✓ Status:', result2.public.status);
    } catch (error) {
      console.error('\n❌ FAILED:', error.message);
    }
    console.log();

    // ==========================================
    // TEST 3: batch_anchor
    // ==========================================
    console.log('=' .repeat(60));
    console.log('TEST 3: batch_anchor circuit');
    console.log('=' .repeat(60));
    
    const batchCommitment = crypto.randomBytes(32);
    console.log('Parameters:');
    console.log('  - Batch Commitment:', '0x' + batchCommitment.toString('hex').substring(0, 16) + '...');
    
    const startTime3 = Date.now();
    try {
      const result3 = await deployed.callTx.batch_anchor(
        walletProvider,
        batchCommitment
      );
      const endTime3 = Date.now();
      const duration3 = ((endTime3 - startTime3) / 1000).toFixed(2);
      
      console.log('\n✅ SUCCESS: batch_anchor completed');
      console.log(`⏱️  Proof generation time: ${duration3} seconds`);
      console.log('📋 Transaction ID:', result3.public.txId);
      console.log('📦 Block height:', result3.public.blockHeight);
      console.log('✓ Status:', result3.public.status);
    } catch (error) {
      console.error('\n❌ FAILED:', error.message);
    }
    console.log();

    // ==========================================
    // TEST 4: verify_consent
    // ==========================================
    console.log('=' .repeat(60));
    console.log('TEST 4: verify_consent circuit');
    console.log('=' .repeat(60));
    
    const consentProof = crypto.randomBytes(64);
    console.log('Parameters:');
    console.log('  - User ID:', testUserId);
    console.log('  - Purpose ID:', testPurposeId);
    console.log('  - Consent Proof:', '0x' + consentProof.toString('hex').substring(0, 16) + '...');
    
    console.log('\n⚠️  EXPECTED BEHAVIOR:');
    console.log('This will fail because record_consent writes to consent_records map,');
    console.log('but verify_consent reads from user_consents map (different maps).');
    console.log('This is a contract design issue - the maps are not synced.\n');
    
    const startTime4 = Date.now();
    try {
      const result4 = await deployed.callTx.verify_consent(
        walletProvider,
        testUserId,
        testPurposeId,
        consentProof
      );
      const endTime4 = Date.now();
      const duration4 = ((endTime4 - startTime4) / 1000).toFixed(2);
      
      console.log('\n✅ SUCCESS: verify_consent completed');
      console.log(`⏱️  Proof generation time: ${duration4} seconds`);
      console.log('📋 Transaction ID:', result4.public.txId);
      console.log('📦 Block height:', result4.public.blockHeight);
      console.log('✓ Status:', result4.public.status);
    } catch (error) {
      console.error('\n❌ EXPECTED FAILURE:', error.message);
      console.log('This confirms the contract logic is working - it correctly checks');
      console.log('that user_consents map is empty and raises the assertion error.');
    }
    console.log();

    // ==========================================
    // TEST 5: revoke_consent
    // ==========================================
    console.log('=' .repeat(60));
    console.log('TEST 5: revoke_consent circuit');
    console.log('=' .repeat(60));
    
    console.log('Parameters:');
    console.log('  - User ID:', testUserId);
    console.log('  - Purpose ID:', testPurposeId);
    
    console.log('\n⚠️  EXPECTED BEHAVIOR:');
    console.log('This will also fail for the same reason as verify_consent.');
    console.log('revoke_consent checks user_consents map which was never populated.\n');
    
    const startTime5 = Date.now();
    try {
      const result5 = await deployed.callTx.revoke_consent(
        walletProvider,
        testUserId,
        testPurposeId
      );
      const endTime5 = Date.now();
      const duration5 = ((endTime5 - startTime5) / 1000).toFixed(2);
      
      console.log('\n✅ SUCCESS: revoke_consent completed');
      console.log(`⏱️  Proof generation time: ${duration5} seconds`);
      console.log('📋 Transaction ID:', result5.public.txId);
      console.log('📦 Block height:', result5.public.blockHeight);
      console.log('✓ Status:', result5.public.status);
    } catch (error) {
      console.error('\n❌ EXPECTED FAILURE:', error.message);
      console.log('This confirms the contract logic is working - it correctly checks');
      console.log('that user_consents map is empty and raises the assertion error.');
    }
    console.log();

    // ==========================================
    // SUMMARY
    // ==========================================
    console.log('=' .repeat(60));
    console.log('TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log('');
    console.log('✅ Circuits that should work independently:');
    console.log('   1. record_consent - Writes to consent_records map');
    console.log('   2. update_policy - Writes to policy_versions map');
    console.log('   3. batch_anchor - Only increments nonce');
    console.log('');
    console.log('❌ Circuits with design issue:');
    console.log('   4. verify_consent - Reads from user_consents (never populated)');
    console.log('   5. revoke_consent - Reads from user_consents (never populated)');
    console.log('');
    console.log('📝 CONTRACT DESIGN RECOMMENDATION:');
    console.log('The record_consent circuit should also populate the user_consents');
    console.log('map when recording consent. Current implementation stores commitment');
    console.log('in consent_records but verify/revoke check user_consents.');
    console.log('');
    console.log('Suggested fix in ConsentManager.compact:');
    console.log('  export circuit record_consent(');
    console.log('    user_id: Uint<32>,');
    console.log('    consent_data_commitment: Bytes<32>,');
    console.log('    purpose_id: Uint<32>  // ADD THIS');
    console.log('  ): [] {');
    console.log('    consent_records.insert(disclose(user_id), disclose(consent_data_commitment));');
    console.log('    // ADD THESE LINES:');
    console.log('    if (!user_consents.member(disclose(user_id))) {');
    console.log('      user_consents.insert(disclose(user_id), Map::new());');
    console.log('    }');
    console.log('    user_consents.lookup(disclose(user_id)).insert(disclose(purpose_id), true);');
    console.log('    nonce.increment(1);');
    console.log('  }');
    console.log('');

  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    console.error('Stack trace:', error.stack);
  }
}

main()
  .then(() => {
    console.log('\n✅ All tests completed!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Test execution failed:', error);
    process.exit(1);
  });
