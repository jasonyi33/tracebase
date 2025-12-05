# Midnight Service - ZK Proof Generation

Microservice for generating zero-knowledge proofs using Midnight Network.

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Midnight wallet private key and contract address

# Start development server
npm run dev
```

## Requirements

- **Node.js** 18+ with TypeScript
- **Docker** for proof server
- **Midnight Wallet** with testnet tokens
- **Deployed Contract** (ConsentManager.compact)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Proof Server

```bash
# Clone midnight-node-docker (if not exists)
cd ..
git clone https://github.com/midnightntwrk/midnight-node-docker.git

# Start proof server
cd midnight-node-docker
docker compose -f ./compose-partner-chains.yml \
               -f ./compose.yml \
               -f ./proof-server.yml up -d
```

### 3. Deploy Contract

```bash
# Compile contract (already done if build/ exists)
cd ../contracts
compactc compile ConsentManager.compact --output ./build

# Deploy to testnet
ts-node deploy.ts
# Copy CONTRACT_ADDRESS from output to midnight-service/.env
```

### 4. Configure Environment

Edit `midnight-service/.env`:

```bash
NODE_URL=https://rpc.testnet.midnight.network
PROOF_SERVER_URL=http://localhost:6382
INDEXER_URL=https://indexer.testnet.midnight.network

# From deployed contract
CONTRACT_ADDRESS=your_contract_address_here

# From your Midnight wallet
DEPLOYER_PRIVATE_KEY=your_private_key_here

PORT=3001
NODE_ENV=development
```

### 5. Start Service

```bash
npm run dev
```

## API Endpoints

### Health Check
```bash
GET /health

Response:
{
  "status": "healthy",
  "services": {
    "proof_server": "connected",
    "midnight_node": "connected",
    "contract": "deployed"
  },
  "contract_address": "0x...",
  "timestamp": "2025-11-12T10:00:00Z"
}
```

### Create Consent Proof
```bash
POST /api/proof/consent/create

Body:
{
  "user_id": "user-123",
  "consent_data": {
    "policy_id": "policy-uuid",
    "purposes": ["ml_training"],
    "data_types": ["chat_messages"],
    "timestamp": "2025-11-12T10:00:00Z"
  }
}

Response:
{
  "success": true,
  "proof": {
    "zk_proof": "0x...",
    "commitment": "0x...",
    "transaction_id": "tx-123",
    "block_number": 12345,
    "anchored_at": "2025-11-12T10:00:00Z"
  }
}
```

### Verify Consent Proof
```bash
POST /api/proof/consent/verify

Body:
{
  "consent_id": "consent-uuid",
  "proof": "0x...",
  "commitment": "0x..."
}

Response:
{
  "success": true,
  "valid": true,
  "verified_at": "2025-11-12T10:00:00Z",
  "on_chain": true,
  "block_number": 12345
}
```

### Get Transaction Status
```bash
GET /api/proof/transaction/:txId

Response:
{
  "success": true,
  "transaction_id": "tx-123",
  "status": "confirmed",
  "block_number": 12345,
  "confirmations": 10,
  "timestamp": "2025-11-12T10:00:00Z"
}
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Note: Tests require proof server running
```

## Architecture

```
midnight-service/
├── src/
│   ├── server.ts           # Express API server
│   ├── proof-generator.ts  # ZK proof generation logic
│   ├── logger.ts          # Logging utility
│   └── __tests__/
│       └── proof-generator.test.ts
├── package.json
├── tsconfig.json
├── jest.config.js
└── .env
```

## Integration with Backend

The backend (Python/FastAPI) calls this service via HTTP:

```python
# backend/app/services/midnight_client.py
async def create_consent_proof(user_id, consent_data):
    response = await httpx.post(
        "http://localhost:3001/api/proof/consent/create",
        json={"user_id": user_id, "consent_data": consent_data}
    )
    return response.json()
```

## Troubleshooting

### Proof server not connecting
```bash
# Check Docker containers
docker ps | grep proof-server

# Check logs
docker logs <container_id>

# Restart proof server
docker compose -f ./proof-server.yml restart
```

### Contract not deployed
```bash
# Deploy contract first
cd contracts
ts-node deploy.ts

# Copy CONTRACT_ADDRESS to .env
```

### ZK proof generation timeout
- ZK proofs can take 10-30 seconds to generate
- Increase timeout in proof generator if needed
- Check proof server logs for errors

## Development

```bash
# Start with auto-reload
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## Documentation

See also:
- [DEVELOPER_B_QUICKSTART.md](../DEVELOPER_B_QUICKSTART.md) - Complete setup guide
- [api-contract.yaml](../api-contract.yaml) - API specification
- [MIDNIGHT_ZK_INTEGRATION.md](../MIDNIGHT_ZK_INTEGRATION.md) - ZK proof concepts

## License

MIT
