import { WalletBuilder } from '@midnight-ntwrk/wallet';
import { findDeployedContract, type FoundContract } from '@midnight-ntwrk/midnight-js-contracts';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import {
  NetworkId as MidnightJsNetworkId,
  setNetworkId,
  getZswapNetworkId,
  getLedgerNetworkId
} from '@midnight-ntwrk/midnight-js-network-id';
import { createBalancedTx } from '@midnight-ntwrk/midnight-js-types';
import { Transaction } from '@midnight-ntwrk/ledger';
import { NetworkId, Transaction as ZswapTransaction } from '@midnight-ntwrk/zswap';
import { WebSocket } from 'ws';
import * as Rx from 'rxjs';
import * as crypto from 'crypto';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { logger } from './logger';

// ESM equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Fix WebSocket for Node.js environment
// @ts-ignore
globalThis.WebSocket = WebSocket;

// Configure for Midnight Testnet
setNetworkId(MidnightJsNetworkId.TestNet);

// Load environment variables
dotenv.config();

interface ConsentProofResult {
  transactionId: string;
  blockNumber?: number;
  commitment: string;
}

interface VerificationResult {
  isValid: boolean;
  proof?: any;
  details?: any;
}

/**
 * Generates ZK proofs for consent management on Midnight blockchain
 */
export class ProofGenerator {
  private wallet?: any;
  private deployedContract?: FoundContract<any>;
  private providers?: any;
  private isInitialized = false;

  async initialize(): Promise<void> {
    try {
      logger.info('🔌 Building Midnight wallet...');
      
      if (!process.env.WALLET_SEED || !process.env.INDEXER_URL || !process.env.INDEXER_WS_URL || !process.env.PROOF_SERVER_URL) {
        throw new Error('Missing required environment variables');
      }

      // v5.0.0 API: Use WalletBuilder.build() with NetworkId parameter
      this.wallet = await WalletBuilder.build(
        process.env.INDEXER_URL,
        process.env.INDEXER_WS_URL,
        process.env.PROOF_SERVER_URL,
        process.env.NODE_URL || 'https://rpc.testnet-02.midnight.network',
        process.env.WALLET_SEED,
        NetworkId.TestNet, // v5.0.0: Direct NetworkId from @midnight-ntwrk/zswap
        'info'
      );

      // @ts-ignore
      this.wallet.start();

      logger.info('⏳ Getting wallet state...');

      // Get initial state without waiting for full sync (sync happens in background)
      const initialState = await Rx.firstValueFrom(this.wallet.state());

      logger.info('✅ Wallet initialized (syncing in background)');

      const walletState: any = await Rx.firstValueFrom(this.wallet.state());
      const wallet = this.wallet;
      
      const walletProvider = {
        coinPublicKey: walletState.coinPublicKey,
        encryptionPublicKey: walletState.encryptionPublicKey,
        balanceTx(tx: any, newCoins: any) {
          return wallet
            .balanceTransaction(
              ZswapTransaction.deserialize(
                tx.serialize(getLedgerNetworkId()),
                getZswapNetworkId()
              ),
              newCoins
            )
            .then((tx: any) => wallet.proveTransaction(tx))
            .then((zswapTx: any) =>
              Transaction.deserialize(
                zswapTx.serialize(getZswapNetworkId()),
                getLedgerNetworkId()
              )
            )
            .then(createBalancedTx);
        },
        submitTx(tx: any) {
          return wallet.submitTransaction(tx);
        }
      };

      const zkConfigPath = path.join(__dirname, '../../contracts/managed/ConsentManager');
      this.providers = {
        privateStateProvider: levelPrivateStateProvider({
          privateStateStoreName: 'consent-manager-state'
        }),
        publicDataProvider: indexerPublicDataProvider(
          process.env.INDEXER_URL,
          process.env.INDEXER_WS_URL
        ),
        zkConfigProvider: new NodeZkConfigProvider(zkConfigPath),
        proofProvider: httpClientProofProvider(process.env.PROOF_SERVER_URL),
        walletProvider: walletProvider,
        midnightProvider: walletProvider
      };

      const ContractModule = await import('../../contracts/managed/ConsentManager/contract/index.cjs');

      // Instantiate contract with empty witness object as per Midnight docs
      const contract = new ContractModule.Contract({});

      if (process.env.CONTRACT_ADDRESS) {
        this.deployedContract = await findDeployedContract(this.providers, {
          contractAddress: process.env.CONTRACT_ADDRESS,
          contract: contract as any,
          privateStateId: 'consentManagerState',
          initialPrivateState: {}
        });

        logger.info('✅ Contract connected');
      }

      this.isInitialized = true;
      logger.info('🚀 Proof generator initialized');
      
    } catch (error) {
      logger.error('❌ Failed to initialize:', error);
      if (this.wallet) {
        // @ts-ignore
        this.wallet.close();
      }
      throw error;
    }
  }

  async createConsentProof(userId: string, consentData: any): Promise<ConsentProofResult> {
    if (!this.isInitialized || !this.deployedContract) {
      throw new Error('Not initialized');
    }

    const userIdNum = parseInt(crypto.createHash('sha256').update(userId).digest('hex').slice(0, 8), 16);
    const commitment = this.createCommitment(userId, consentData);
    const commitmentBytes = Buffer.from(commitment.slice(2), 'hex');

    // Cast callTx to any - Midnight SDK types are complex and runtime works correctly
    const result = await (this.deployedContract.callTx as any).record_consent(
      BigInt(userIdNum),
      commitmentBytes
    );

    return {
      transactionId: (result as any).transactionId || 'unknown',
      blockNumber: (result as any).blockNumber,
      commitment
    };
  }

  async verifyConsent(userId: string, purposeId: string): Promise<VerificationResult> {
    if (!this.isInitialized || !this.deployedContract) {
      throw new Error('Not initialized');
    }

    try {
      const userIdNum = parseInt(crypto.createHash('sha256').update(userId).digest('hex').slice(0, 8), 16);
      const purposeIdNum = parseInt(crypto.createHash('sha256').update(purposeId).digest('hex').slice(0, 8), 16);

      // Cast callTx to any - Midnight SDK types are complex and runtime works correctly
      const result = await (this.deployedContract.callTx as any).verify_consent(
        BigInt(userIdNum),
        BigInt(purposeIdNum)
      );

      return {
        isValid: true,
        proof: result,
        details: { userId, purposeId, verified: true }
      };
    } catch (error) {
      return {
        isValid: false,
        details: { userId, purposeId, verified: false, error: String(error) }
      };
    }
  }

  async revokeConsent(userId: string, consentId: string): Promise<{ transactionId: string; revoked: boolean }> {
    if (!this.isInitialized || !this.deployedContract) {
      throw new Error('Not initialized');
    }

    const userIdNum = parseInt(crypto.createHash('sha256').update(userId).digest('hex').slice(0, 8), 16);
    const consentIdBytes = Buffer.from(consentId.replace('0x', ''), 'hex');

    // Cast callTx to any - Midnight SDK types are complex and runtime works correctly
    const result = await (this.deployedContract.callTx as any).revoke_consent(
      BigInt(userIdNum),
      consentIdBytes
    );

    return {
      transactionId: (result as any).transactionId || 'unknown',
      revoked: true
    };
  }

  private createCommitment(userId: string, consentData: any): string {
    const hash = crypto.createHash('sha256');
    hash.update(JSON.stringify({
      user_id: userId,
      policy_id: consentData.policy_id,
      purposes: consentData.purposes,
      data_types: consentData.data_types,
      timestamp: consentData.timestamp
    }));
    return '0x' + hash.digest('hex');
  }

  async cleanup(): Promise<void> {
    if (this.wallet) {
      // @ts-ignore
      this.wallet.close();
      this.wallet = undefined;
    }
    this.isInitialized = false;
  }
}
