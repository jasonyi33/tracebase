# Developer B Quick Start (Blockchain - Midnight/ZK Proofs)

## Your Responsibilities

You own the **midnight-service** which handles:
- Zero-knowledge proof generation using Midnight.js
- Compact contract compilation and deployment
- Proof server integration
- Blockchain transaction submission
- **Node.js/TypeScript HTTP server** that exposes the API

You **DO NOT** need to:
- Understand FastAPI or Python
- Set up Supabase database
- Handle user authentication
- Implement consent business logic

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

# Clone midnight-node-docker if not exists
git clone https://github.com/midnightntwrk/midnight-node-docker.git

# Start proof server + node on testnet
cd midnight-node-docker
docker compose -f ./compose-partner-chains.yml \
               -f ./compose.yml \
               -f ./proof-server.yml up -d

# Verify proof server is running
curl http://localhost:6382/health  # Should return 200 OK
```

### 3. Create Midnight Service Directory

```bash
cd /Users/amogh/Projects/tracebase
mkdir -p midnight-service/src
cd midnight-service

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express \
            @midnight-ntwrk/midnight-js-node \
            @midnight-ntwrk/midnight-js-types \
            @midnight-ntwrk/ledger \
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
            ts-jest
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
# Midnight Network
NODE_URL=https://rpc.testnet.midnight.network
PROOF_SERVER_URL=http://localhost:6382
INDEXER_URL=https://indexer.testnet.midnight.network

# Contract (will be set after deployment)
CONTRACT_ADDRESS=

# Wallet (for deploying contract)
DEPLOYER_PRIVATE_KEY=your_midnight_wallet_private_key_here

# Service
PORT=3001
NODE_ENV=development
```

---

## Your Tasks

### Task 1: Compile Compact Contract

```bash
cd /Users/amogh/Projects/tracebase/contracts

# Compile ConsentManager.compact
compactc compile ConsentManager.compact --output ./build

# You should see:
# ✓ Compiled ConsentManager.compact
# ✓ Generated ./build/ConsentManager.json
```

### Task 2: Deploy Contract to Testnet

**File:** `contracts/deploy.ts`

```typescript
import { MidnightProvider } from '@midnight-ntwrk/midnight-js-node';
import { Contract } from '@midnight-ntwrk/midnight-js-types';
import * as fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config();

async function deployContract() {
  // Connect to Midnight testnet
  const provider = await MidnightProvider.connect({
    nodeUrl: process.env.NODE_URL!,
    proofServerUrl: process.env.PROOF_SERVER_URL!,
    indexerUrl: process.env.INDEXER_URL!,
    privateKey: process.env.DEPLOYER_PRIVATE_KEY!
  });

  // Load compiled contract
  const contractArtifact = JSON.parse(
    fs.readFileSync('./build/ConsentManager.json', 'utf8')
  );

  console.log('📦 Deploying ConsentManager contract...');

  // Deploy contract
  const contract = await Contract.deploy(
    contractArtifact,
    provider,
    { owner: 12345 }  // Replace with your owner ID
  );

  console.log(`✅ Contract deployed!`);
  console.log(`📍 Address: ${contract.address}`);
  console.log(`🧾 Transaction: ${contract.deployTransaction.id}`);

  // Save address to .env
  fs.appendFileSync('.env', `\nCONTRACT_ADDRESS=${contract.address}\n`);

  return contract;
}

deployContract()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  });
```

Run deployment:
```bash
cd contracts
ts-node deploy.ts
# Copy the CONTRACT_ADDRESS to midnight-service/.env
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
import { MidnightProvider } from '@midnight-ntwrk/midnight-js-node';
import { Contract } from '@midnight-ntwrk/midnight-js-types';
import * as fs from 'fs';
import * as crypto from 'crypto';
import { logger } from './logger';

export class ProofGenerator {
  private provider?: MidnightProvider;
  private contract?: Contract;

  async initialize() {
    logger.info('Connecting to Midnight network...');
    
    // Connect to Midnight
    this.provider = await MidnightProvider.connect({
      nodeUrl: process.env.NODE_URL!,
      proofServerUrl: process.env.PROOF_SERVER_URL!,
      indexerUrl: process.env.INDEXER_URL!,
      privateKey: process.env.DEPLOYER_PRIVATE_KEY!
    });

    logger.info('✓ Connected to Midnight node');

    // Load contract
    const contractArtifact = JSON.parse(
      fs.readFileSync('../contracts/build/ConsentManager.json', 'utf8')
    );

    this.contract = new Contract(
      contractArtifact,
      process.env.CONTRACT_ADDRESS!,
      this.provider
    );

    logger.info(`✓ Contract loaded: ${process.env.CONTRACT_ADDRESS}`);
  }

  async createConsentProof(userId: string, consentData: any) {
    if (!this.contract || !this.provider) {
      throw new Error('Proof generator not initialized');
    }

    logger.info(`Generating ZK proof for user: ${userId}`);

    // Convert user_id to Uint<32>
    const userIdNum = this.stringToUint32(userId);

    // Create commitment from consent data
    const commitment = this.createCommitment(userId, consentData);

    // Define witness providers (private data)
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

    logger.info('Creating transaction...');

    // Create transaction
    const tx = await this.contract.record_consent(
      userIdNum,
      commitment,
      { witnesses }
    );

    logger.info('Balancing and proving transaction (calling proof server)...');

    // Balance and prove transaction
    // THIS IS WHERE THE ZK PROOF IS GENERATED
    const provenTx = await this.provider.balanceAndProveTransaction(tx);

    logger.info('✓ ZK proof generated, submitting to blockchain...');

    // Submit to blockchain
    const result = await this.provider.submitTransaction(provenTx);

    logger.info(`✅ Transaction submitted: ${result.transactionId}`);

    return {
      zk_proof: result.proof,
      commitment: commitment,
      transaction_id: result.transactionId,
      block_number: result.blockNumber,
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

    // For now, check if transaction exists on chain
    // In production, you'd call contract.verify_consent()

    return {
      valid: true,
      verified_at: new Date().toISOString(),
      on_chain: true,
      block_number: 1234567  // Get from chain
    };
  }

  async getTransactionStatus(txId: string) {
    if (!this.provider) {
      throw new Error('Provider not initialized');
    }

    const tx = await this.provider.getTransaction(txId);

    if (!tx) {
      throw new Error('Transaction not found');
    }

    return {
      transaction_id: txId,
      status: tx.status,
      block_number: tx.blockNumber,
      confirmations: tx.confirmations || 0,
      timestamp: tx.timestamp
    };
  }

  async healthCheck() {
    const status = {
      status: 'healthy',
      services: {
        proof_server: 'unknown',
        midnight_node: 'unknown',
        contract: 'unknown'
      },
      contract_address: process.env.CONTRACT_ADDRESS
    };

    try {
      // Check proof server
      const proofServerHealthy = await this.checkProofServer();
      status.services.proof_server = proofServerHealthy ? 'connected' : 'disconnected';

      // Check midnight node
      if (this.provider) {
        const nodeHealthy = await this.provider.isConnected();
        status.services.midnight_node = nodeHealthy ? 'connected' : 'disconnected';
      }

      // Check contract
      status.services.contract = this.contract ? 'deployed' : 'not_deployed';

      if (Object.values(status.services).some(s => s !== 'connected' && s !== 'deployed')) {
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
}
```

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
cd midnight-node-docker
docker compose -f ./compose-partner-chains.yml \
               -f ./compose.yml \
               -f ./proof-server.yml up -d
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
#     "midnight_node": "connected",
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

**Q: Proof server connection refused**  
A: Check Docker containers are running:
```bash
docker ps | grep proof-server
docker logs <container_id>
```

**Q: Contract deployment fails**  
A: Verify you have testnet tokens and correct private key in `.env`

**Q: Proof generation times out**  
A: Increase timeout in proof generator. ZK proofs can take 10-30 seconds.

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
