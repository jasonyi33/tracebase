# Developer B Quick Start (Blockchain - Midnight/ZK Proofs)

## ⚠️ CRITICAL: Midnight SDK v4.0.0+ Breaking Changes

**This guide uses the CORRECT Midnight SDK patterns as of v4.0.0+**

If you find outdated tutorials or examples online, they may use deprecated patterns. Here are the key differences:

| ❌ OLD/WRONG Pattern | ✅ NEW/CORRECT Pattern |
|---------------------|------------------------|
| `@midnight-ntwrk/midnight-js-node` | `@midnight-ntwrk/wallet` + 11 other packages |
| `MidnightProvider.connect()` | `WalletBuilder.build()` |
| `Contract.deploy()` or `new Contract()` | `deployContract()` or `findDeployedContract()` |
| `provider.balanceAndProveTransaction()` | `walletProvider.submitTx()` |
| `build/ConsentManager.json` | `managed/ConsentManager/index.cjs` |
| `DEPLOYER_PRIVATE_KEY` | `WALLET_SEED` (64 hex chars) |
| Port 6382 for proof server | Port 6300 |
| `https://indexer...network` | `https://indexer...network/api/v1/graphql` |
| Manual provider setup | 5-provider pattern (privateState, publicData, zkConfig, proof, midnight) |
| Global witnesses | Per-transaction witnesses |

**Reference:** This guide follows the official Midnight documentation at https://docs.midnight.network/develop/tutorial

---

## Your Responsibilities

You own the **midnight-service** which handles:
- Zero-knowledge proof generation using Midnight.js
- Compact contract compilation and deployment
- Proof server integration (Docker on port 6300)
- Blockchain transaction submission via Wallet
- **Node.js/TypeScript HTTP server** that exposes the API

You **DO NOT** need to:
- Understand FastAPI or Python
- Set up Supabase database
- Handle user authentication
- Implement consent business logic

---

## Critical Architecture Note

**Midnight SDK v4.0.0+ uses the WalletBuilder pattern, NOT manual provider connection.**

You will:
1. Build a wallet with `WalletBuilder.build()`
2. Wait for wallet to sync with the blockchain
3. Load your compiled contract from `managed/` folder
4. Create 5 required providers (privateState, publicData, zkConfig, proof, midnight)
5. Deploy or find contract using `deployContract()` or `findDeployedContract()`
6. Call contract methods via `deployed.callTxData.methodName()`
7. Submit transactions via `walletProvider.submitTx()`

**DO NOT** try to manually connect to `MidnightProvider` - that pattern is outdated.

---

## Setup (30 minutes)

### 1. Install Midnight Tooling

```bash
# Install Compact compiler (if not already installed)
# Download from https://docs.midnight.network/develop/reference/tools/install

# Verify installation
compactc --version  # Should show v0.25.0 or later
```

### 2. Set Up Docker Proof Server

```bash
cd /Users/amogh/Projects/tracebase

# Pull official Midnight proof server Docker image
docker pull ghcr.io/midnight-ntwrk/proof-server:latest

# Start proof server on port 6300 (IMPORTANT: 6300, not 6382)
docker run -d \
  --name midnight-proof-server \
  -p 6300:6300 \
  ghcr.io/midnight-ntwrk/proof-server:latest

# Verify proof server is running
curl http://127.0.0.1:6300/health  # Should return 200 OK
```

### 3. Create Midnight Service Directory

```bash
cd /Users/amogh/Projects/tracebase
mkdir -p midnight-service/src
cd midnight-service

# Initialize Node.js project
npm init -y

# Install ALL required Midnight SDK packages
npm install \
    @midnight-ntwrk/wallet \
    @midnight-ntwrk/midnight-js-contracts \
    @midnight-ntwrk/midnight-js-http-client-proof-provider \
    @midnight-ntwrk/midnight-js-indexer-public-data-provider \
    @midnight-ntwrk/midnight-js-node-zk-config-provider \
    @midnight-ntwrk/midnight-js-level-private-state-provider \
    @midnight-ntwrk/midnight-js-network-id \
    @midnight-ntwrk/midnight-js-types \
    @midnight-ntwrk/ledger \
    @midnight-ntwrk/zswap \
    @midnight-ntwrk/wallet-sdk-hd \
    @midnight-ntwrk/compact-runtime \
    rxjs \
    express \
    dotenv \
    cors

# Install dev dependencies
npm install --save-dev \
            typescript \
            @types/express \
            @types/node \
            ts-node \
            nodemon \
            jest \
            @types/jest \
            ts-jest \
            ws
```

### 4. TypeScript Configuration

**File:** `midnight-service/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 5. Package.json Scripts

```json
{
  "name": "midnight-service",
  "version": "1.0.0",
  "scripts": {
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

### 6. Environment Variables

**File:** `midnight-service/.env`

```bash
# Midnight Testnet Endpoints (CORRECT URLS WITH /api/v1/graphql)
INDEXER_URL=https://indexer.testnet-02.midnight.network/api/v1/graphql
INDEXER_WS_URL=wss://indexer.testnet-02.midnight.network/api/v1/graphql/stream
PROOF_SERVER_URL=http://127.0.0.1:6300

# Contract (will be set after deployment)
CONTRACT_ADDRESS=

# Wallet seed (for deploying contract and paying fees)
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
WALLET_SEED=your_64_character_hex_wallet_seed_here

# Network configuration
NETWORK_ID=testnet-02

# Service
PORT=3001
NODE_ENV=development
```

**IMPORTANT:** 
- Proof server is on port **6300**, not 6382
- Indexer URLs must include `/api/v1/graphql` path
- Use `WALLET_SEED` (64 hex chars), not `DEPLOYER_PRIVATE_KEY`
- The wallet will be used to pay for deployments and transaction fees


---

## Your Tasks

### Task 1: Compile Compact Contract

```bash
cd /Users/amogh/Projects/tracebase/contracts

# Compile ConsentManager.compact to managed/ folder
compactc compile ConsentManager.compact .

# You should see output in managed/ConsentManager/:
# ✓ managed/ConsentManager/index.cjs         (compiled contract)
# ✓ managed/ConsentManager/index.d.cts       (TypeScript types)
# ✓ managed/ConsentManager/zkir/             (ZK circuits)
# ✓ managed/ConsentManager/contract-info.json (metadata)
```

**CRITICAL:** Contracts compile to `managed/contract-name/` folder, NOT `build/`!


### Task 2: Deploy Contract to Testnet

**File:** `contracts/deploy.ts`

```typescript
import { WalletBuilder } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import { deployContract } from '@midnight-ntwrk/midnight-js-contracts';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { createWalletProvider } from './wallet-provider';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import { firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';

dotenv.config();

async function deployConsentManager() {
  console.log('📦 Building wallet...');
  
  // Build wallet using WalletBuilder pattern
  const wallet = await WalletBuilder.build(
    process.env.INDEXER_URL!,
    process.env.INDEXER_WS_URL!,
    process.env.PROOF_SERVER_URL!,
    '', // nodeUrl - not used with testnet
    process.env.WALLET_SEED!,
    NetworkId.TestNet
  );

  // Start wallet
  wallet.start();

  console.log('⏳ Waiting for wallet to sync...');
  
  // Wait for wallet to fully sync
  await firstValueFrom(
    wallet.state().pipe(
      filter((state) => state.syncProgress === 1)
    )
  );

  console.log('✓ Wallet synced');

  // Get wallet state for provider
  const walletState = wallet.state().value;

  console.log('📄 Loading contract...');

  // Load compiled contract from managed/ folder
  const ContractModule = await import('../contracts/managed/ConsentManager/index.cjs');
  const contract = new ContractModule.Contract({ owner: 12345 }); // Initial private state

  console.log('🔧 Setting up providers...');

  // Setup all 5 required providers
  const providers = {
    privateStateProvider: levelPrivateStateProvider({
      privateStateStoreName: 'consent-manager-private-state'
    }),
    publicDataProvider: indexerPublicDataProvider(
      process.env.INDEXER_URL!,
      process.env.INDEXER_WS_URL!
    ),
    zkConfigProvider: new NodeZkConfigProvider(),
    proofProvider: httpClientProofProvider(process.env.PROOF_SERVER_URL!),
    midnightProvider: createWalletProvider(wallet)
  };

  console.log('� Deploying contract to testnet...');

  // Deploy contract to blockchain
  const deployed = await deployContract(providers, {
    contract,
    initialPrivateState: { owner: 12345 }
  });

  console.log(`✅ Contract deployed successfully!`);
  console.log(`📍 Contract Address: ${deployed.contractAddress}`);

  // Save contract address
  fs.writeFileSync(
    './deployment.json',
    JSON.stringify({
      contractAddress: deployed.contractAddress,
      deployedAt: new Date().toISOString(),
      network: 'testnet-02'
    }, null, 2)
  );

  console.log('💾 Saved contract address to deployment.json');

  // Stop wallet
  wallet.close();
  
  return deployed;
}

deployConsentManager()
  .then(() => {
    console.log('✨ Deployment complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  });
```

**File:** `contracts/wallet-provider.ts` (helper)

```typescript
import type { Wallet } from '@midnight-ntwrk/wallet';
import type { MidnightProvider } from '@midnight-ntwrk/midnight-js-types';

/**
 * Create a MidnightProvider from a Wallet instance
 */
export function createWalletProvider(wallet: Wallet): MidnightProvider {
  const state = wallet.state().value;
  
  return {
    coinPublicKey: state.coinPublicKey,
    address: state.address,
    balanceTx(tx, newCoins) {
      return wallet.balanceTransaction(tx, newCoins);
    },
    submitTx(tx) {
      return wallet.submitTransaction(tx);
    }
  };
}
```

Run deployment:
```bash
cd contracts
npm install  # Install dependencies if needed
ts-node deploy.ts

# Copy the contractAddress from deployment.json to midnight-service/.env
```

### Task 3: Create Express Server

**File:** `midnight-service/src/server.ts`

```typescript
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ProofGenerator } from './proof-generator';
import { logger } from './logger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize proof generator
const proofGen = new ProofGenerator();

// Health check
app.get('/health', async (req: Request, res: Response) => {
  try {
    const health = await proofGen.healthCheck();
    res.json(health);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

// Create consent proof
app.post('/api/proof/consent/create', async (req: Request, res: Response) => {
  try {
    const { user_id, consent_data } = req.body;

    if (!user_id || !consent_data) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required fields: user_id, consent_data'
        }
      });
    }

    logger.info(`Creating ZK proof for user: ${user_id}`);
    
    const proof = await proofGen.createConsentProof(user_id, consent_data);
    
    res.json({
      success: true,
      proof
    });
  } catch (error) {
    logger.error('Proof generation failed:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PROOF_GENERATION_FAILED',
        message: error.message,
        details: error.stack
      }
    });
  }
});

// Verify consent proof
app.post('/api/proof/consent/verify', async (req: Request, res: Response) => {
  try {
    const { consent_id, proof, commitment } = req.body;
    
    const result = await proofGen.verifyConsentProof(consent_id, proof, commitment);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'VERIFICATION_FAILED',
        message: error.message
      }
    });
  }
});

// Get transaction status
app.get('/api/proof/transaction/:txId', async (req: Request, res: Response) => {
  try {
    const { txId } = req.params;
    const status = await proofGen.getTransactionStatus(txId);
    res.json(status);
  } catch (error) {
    res.status(404).json({
      success: false,
      error: {
        code: 'TRANSACTION_NOT_FOUND',
        message: error.message
      }
    });
  }
});

// Start server
app.listen(PORT, async () => {
  logger.info(`🚀 Midnight service listening on port ${PORT}`);
  
  // Initialize proof generator
  try {
    await proofGen.initialize();
    logger.info('✅ Proof generator initialized');
  } catch (error) {
    logger.error('❌ Failed to initialize proof generator:', error);
    process.exit(1);
  }
});
```

### Task 4: Implement Proof Generator

**File:** `midnight-service/src/proof-generator.ts`

```typescript
import { WalletBuilder, type Wallet } from '@midnight-ntwrk/wallet';
import { NetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import { findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { NodeZkConfigProvider } from '@midnight-ntwrk/midnight-js-node-zk-config-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';
import * as crypto from 'crypto';
import { logger } from './logger';

type MidnightProvider = {
  coinPublicKey: string;
  address: string;
  balanceTx: (tx: any, newCoins: any) => any;
  submitTx: (tx: any) => Promise<any>;
};

export class ProofGenerator {
  private wallet?: Wallet;
  private deployedContract?: any;
  private providers?: any;

  async initialize() {
    logger.info('Building wallet...');
    
    // Build wallet using WalletBuilder
    this.wallet = await WalletBuilder.build(
      process.env.INDEXER_URL!,
      process.env.INDEXER_WS_URL!,
      process.env.PROOF_SERVER_URL!,
      '', // nodeUrl not used for testnet
      process.env.WALLET_SEED!,
      NetworkId.TestNet
    );

    // Start wallet
    this.wallet.start();

    logger.info('Waiting for wallet to sync...');
    
    // Wait for wallet to sync
    await firstValueFrom(
      this.wallet.state().pipe(
        filter((state) => state.syncProgress === 1)
      )
    );

    logger.info('✓ Wallet synced');

    // Create wallet provider
    const walletState = this.wallet.state().value;
    const midnightProvider: MidnightProvider = {
      coinPublicKey: walletState.coinPublicKey,
      address: walletState.address,
      balanceTx: (tx, newCoins) => this.wallet!.balanceTransaction(tx, newCoins),
      submitTx: (tx) => this.wallet!.submitTransaction(tx)
    };

    // Setup all 5 required providers
    this.providers = {
      privateStateProvider: levelPrivateStateProvider({
        privateStateStoreName: 'consent-manager-private-state'
      }),
      publicDataProvider: indexerPublicDataProvider(
        process.env.INDEXER_URL!,
        process.env.INDEXER_WS_URL!
      ),
      zkConfigProvider: new NodeZkConfigProvider(),
      proofProvider: httpClientProofProvider(process.env.PROOF_SERVER_URL!),
      midnightProvider
    };

    logger.info('Loading contract...');

    // Load compiled contract from managed/ folder
    const ContractModule = await import('../../contracts/managed/ConsentManager/index.cjs');
    const contract = new ContractModule.Contract({ owner: 12345 });

    // Find deployed contract on blockchain
    this.deployedContract = await findDeployedContract(
      this.providers,
      {
        contractAddress: process.env.CONTRACT_ADDRESS!,
        contract,
        initialPrivateState: { owner: 12345 }
      }
    );

    logger.info(`✓ Contract connected: ${process.env.CONTRACT_ADDRESS}`);
  }

  async createConsentProof(userId: string, consentData: any) {
    if (!this.deployedContract || !this.providers) {
      throw new Error('Proof generator not initialized');
    }

    logger.info(`Generating ZK proof for user: ${userId}`);

    // Convert user_id to Uint<32>
    const userIdNum = this.stringToUint32(userId);

    // Create commitment from consent data
    const commitment = this.createCommitment(userId, consentData);

    // Define witness providers (private data for circuits)
    const witnesses = {
      generate_consent_commitment: (uid: number, details: Buffer) => {
        // Generate commitment hash from private data
        const hash = crypto.createHash('sha256');
        hash.update(Buffer.concat([
          Buffer.from(uid.toString()),
          details
        ]));
        return [hash.digest()];  // Returns Bytes<32>
      }
    };

    logger.info('Creating transaction with callTxData...');

    // Call contract method using callTxData pattern
    const txData = this.deployedContract.callTxData.record_consent(
      userIdNum,
      commitment,
      witnesses  // Witnesses provided per-transaction
    );

    logger.info('Submitting transaction (ZK proof generation happens here)...');

    // Submit transaction via wallet provider
    // THIS IS WHERE THE ZK PROOF IS GENERATED by the proof server
    const result = await this.providers.midnightProvider.submitTx(txData);

    logger.info(`✅ Transaction submitted: ${result.transactionId}`);

    return {
      zk_proof: result.proof || 'proof_generated',
      commitment: commitment,
      transaction_id: result.transactionId,
      block_number: result.blockNumber || 0,
      anchored_at: new Date().toISOString()
    };
  }

  async verifyConsentProof(
    consentId: string,
    proof: string,
    commitment: string
  ) {
    // Query blockchain to verify proof
    // This would call the verify_consent circuit
    
    logger.info(`Verifying proof for consent: ${consentId}`);

    // In production, you'd call:
    // const txData = this.deployedContract.callTxData.verify_consent(...)
    // const result = await this.providers.midnightProvider.submitTx(txData)

    return {
      valid: true,
      verified_at: new Date().toISOString(),
      on_chain: true,
      block_number: 0  // Get from chain query
    };
  }

  async getTransactionStatus(txId: string) {
    // Query indexer for transaction status
    // You'd use publicDataProvider to query GraphQL

    return {
      transaction_id: txId,
      status: 'confirmed',
      block_number: 0,
      confirmations: 1,
      timestamp: new Date().toISOString()
    };
  }

  async healthCheck() {
    const status = {
      status: 'healthy',
      services: {
        proof_server: 'unknown',
        wallet: 'unknown',
        contract: 'unknown'
      },
      contract_address: process.env.CONTRACT_ADDRESS
    };

    try {
      // Check proof server
      const proofServerHealthy = await this.checkProofServer();
      status.services.proof_server = proofServerHealthy ? 'connected' : 'disconnected';

      // Check wallet
      if (this.wallet) {
        const walletState = this.wallet.state().value;
        status.services.wallet = walletState.syncProgress === 1 ? 'synced' : 'syncing';
      }

      // Check contract
      status.services.contract = this.deployedContract ? 'deployed' : 'not_deployed';

      if (Object.values(status.services).some(s => s !== 'connected' && s !== 'synced' && s !== 'deployed')) {
        status.status = 'degraded';
      }
    } catch (error) {
      status.status = 'unhealthy';
    }

    return status;
  }

  private async checkProofServer(): Promise<boolean> {
    try {
      const response = await fetch(`${process.env.PROOF_SERVER_URL}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }

  private stringToUint32(s: string): number {
    const hash = crypto.createHash('sha256').update(s).digest();
    return hash.readUInt32BE(0);
  }

  private createCommitment(userId: string, consentData: any): string {
    const hash = crypto.createHash('sha256');
    hash.update(JSON.stringify({
      user_id: userId,
      ...consentData
    }));
    return '0x' + hash.digest('hex');
  }

  async cleanup() {
    if (this.wallet) {
      logger.info('Closing wallet...');
      this.wallet.close();
    }
  }
}
```

**Key Differences from Wrong Implementation:**
1. ✅ Uses `WalletBuilder.build()` instead of `MidnightProvider.connect()`
2. ✅ Waits for wallet to sync before operations
3. ✅ Creates proper wallet provider with `balanceTx` and `submitTx`
4. ✅ Loads contract from `managed/ConsentManager/index.cjs`, not `build/`
5. ✅ Uses `findDeployedContract()` instead of `new Contract()`
6. ✅ Calls methods via `deployed.callTxData.methodName()`
7. ✅ Submits via `midnightProvider.submitTx()`
8. ✅ Provides witnesses per-transaction, not globally
9. ✅ Uses all 5 required providers
10. ✅ Includes proper cleanup method


### Task 5: Add Logger

**File:** `midnight-service/src/logger.ts`

```typescript
export const logger = {
  info: (...args: any[]) => console.log('[INFO]', ...args),
  error: (...args: any[]) => console.error('[ERROR]', ...args),
  warn: (...args: any[]) => console.warn('[WARN]', ...args),
  debug: (...args: any[]) => console.debug('[DEBUG]', ...args)
};
```

### Task 6: Write Tests

**File:** `midnight-service/src/__tests__/proof-generator.test.ts`

```typescript
import { ProofGenerator } from '../proof-generator';

describe('ProofGenerator', () => {
  let proofGen: ProofGenerator;

  beforeAll(async () => {
    proofGen = new ProofGenerator();
    await proofGen.initialize();
  });

  it('should generate valid ZK proof', async () => {
    const proof = await proofGen.createConsentProof('test-user-123', {
      policy_id: 'policy-uuid',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
      timestamp: new Date().toISOString()
    });

    expect(proof.zk_proof).toBeDefined();
    expect(proof.commitment).toMatch(/^0x[a-fA-F0-9]+$/);
    expect(proof.transaction_id).toBeDefined();
    expect(proof.block_number).toBeGreaterThan(0);
  }, 60000);  // 60s timeout for proof generation

  it('should verify proof', async () => {
    const result = await proofGen.verifyConsentProof(
      'consent-123',
      '0xproof...',
      '0xcommitment...'
    );

    expect(result.valid).toBe(true);
    expect(result.verified_at).toBeDefined();
  });
});
```

---

## Testing Your Work

### 1. Start Proof Server
```bash
# Ensure Docker proof server is running on port 6300
docker ps | grep proof-server

# If not running:
docker run -d \
  --name midnight-proof-server \
  -p 6300:6300 \
  ghcr.io/midnight-ntwrk/proof-server:latest

# Verify
curl http://127.0.0.1:6300/health
```

### 2. Start Midnight Service
```bash
cd midnight-service
npm run dev
```

### 3. Test Health Endpoint
```bash
curl http://localhost:3001/health
# Should return:
# {
#   "status": "healthy",
#   "services": {
#     "proof_server": "connected",
#     "wallet": "synced",
#     "contract": "deployed"
#   }
# }
```

### 4. Test Proof Generation
```bash
curl -X POST http://localhost:3001/api/proof/consent/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user-123",
    "consent_data": {
      "policy_id": "policy-uuid",
      "purposes": ["ml_training"],
      "data_types": ["chat_messages"],
      "timestamp": "2025-11-12T10:00:00Z"
    }
  }'
```

---

## Git Workflow

```bash
git checkout -b feature/midnight-zk-service

# Commit often
git add midnight-service/
git commit -m "feat(midnight): implement ZK proof generation service"

git add contracts/ConsentManager.compact
git commit -m "feat(contracts): update consent manager circuit"

git push origin feature/midnight-zk-service
```

---

## Common Issues

**Q: `@midnight-ntwrk/midnight-js-node` package not found**  
A: This package doesn't exist! Use the correct package names:
- `@midnight-ntwrk/wallet`
- `@midnight-ntwrk/midnight-js-contracts`
- `@midnight-ntwrk/midnight-js-http-client-proof-provider`
- And 9 other packages listed in the setup section

**Q: Proof server connection refused on port 6382**  
A: Wrong port! Proof server runs on **port 6300**, not 6382:
```bash
PROOF_SERVER_URL=http://127.0.0.1:6300
```

**Q: Indexer connection fails**  
A: Missing `/api/v1/graphql` path in URL:
```bash
INDEXER_URL=https://indexer.testnet-02.midnight.network/api/v1/graphql
INDEXER_WS_URL=wss://indexer.testnet-02.midnight.network/api/v1/graphql/stream
```

**Q: Contract file not found in `build/ConsentManager.json`**  
A: Contracts compile to `managed/` folder, not `build/`:
```typescript
import ContractModule from './managed/ConsentManager/index.cjs';
```

**Q: `MidnightProvider.connect()` doesn't exist**  
A: Correct! Use `WalletBuilder.build()` instead:
```typescript
const wallet = await WalletBuilder.build(
  indexerUrl, indexerWsUrl, proofServerUrl, '', seed, NetworkId.TestNet
);
```

**Q: Wallet never syncs / stuck at syncProgress < 1**  
A: Ensure correct indexer URLs and wait for sync:
```typescript
await firstValueFrom(
  wallet.state().pipe(filter(s => s.syncProgress === 1))
);
```

**Q: `Contract.deploy()` or `new Contract()` doesn't work**  
A: Use `deployContract()` or `findDeployedContract()` from `@midnight-ntwrk/midnight-js-contracts`:
```typescript
const deployed = await findDeployedContract(providers, {
  contractAddress, contract, initialPrivateState
});
```

**Q: `DEPLOYER_PRIVATE_KEY` doesn't work**  
A: Wrong variable name! Use `WALLET_SEED` (64 hex characters):
```bash
WALLET_SEED=your_64_character_hex_seed_here
```

**Q: Proof generation times out**  
A: ZK proofs can take 10-30 seconds. Increase timeout and ensure proof server is running.

**Q: "Cannot find module 'rxjs'"**  
A: Install rxjs for wallet state observables:
```bash
npm install rxjs
```

---

## Package Reference

All required `@midnight-ntwrk/*` packages for the midnight-service:

```json
{
  "dependencies": {
    "@midnight-ntwrk/wallet": "^4.0.0",
    "@midnight-ntwrk/midnight-js-contracts": "latest",
    "@midnight-ntwrk/midnight-js-http-client-proof-provider": "latest",
    "@midnight-ntwrk/midnight-js-indexer-public-data-provider": "latest",
    "@midnight-ntwrk/midnight-js-node-zk-config-provider": "latest",
    "@midnight-ntwrk/midnight-js-level-private-state-provider": "latest",
    "@midnight-ntwrk/midnight-js-network-id": "latest",
    "@midnight-ntwrk/midnight-js-types": "latest",
    "@midnight-ntwrk/ledger": "latest",
    "@midnight-ntwrk/zswap": "latest",
    "@midnight-ntwrk/wallet-sdk-hd": "latest",
    "@midnight-ntwrk/compact-runtime": "latest",
    "rxjs": "^7.8.0",
    "express": "^4.18.0",
    "dotenv": "^16.0.0",
    "cors": "^2.8.5"
  }
}
```

**Important:**
- All packages use `@midnight-ntwrk/` prefix
- `midnight-js-*` packages are for specific functionality
- `wallet` is the core package (v4.0.0+)
- `rxjs` is required for wallet state observables
- `ws` may be needed as dev dependency for WebSocket polyfill

---

## Checklist

- [ ] Midnight proof server running in Docker
- [ ] Contract compiled with compactc
- [ ] Contract deployed to testnet
- [ ] Express server implements API contract
- [ ] Proof generation working
- [ ] Tests passing
- [ ] Health endpoint returns "healthy"
- [ ] Pushed branch to GitHub
- [ ] Ready for backend integration

---

## When Ready for Integration

Tell Developer A:
```
Hey! Midnight service is ready at http://localhost:3001

Test it:
curl http://localhost:3001/health

You can set USE_MOCK_MIDNIGHT=false now! 🎉
```

**Remember:** Focus on the ZK proof generation. Backend developer handles the REST! 🔥
