# Midnight Service Implementation Action Plan

## Status: Ready to Implement Corrections

**Context:** Sequential analysis of official Midnight documentation (wallet.md, deploy.md, appinteract.md, compact-runtime.md) revealed that the entire midnight-service implementation was based on incorrect assumptions. DEVELOPER_B_QUICKSTART.md has been completely rewritten with correct patterns.

---

## Immediate Actions Required

### Priority 1: Update package.json (5 minutes)

**Location:** `midnight-service/package.json`

**Action:** Replace dependencies section with:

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
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/express": "^4.17.0",
    "@types/node": "^20.0.0",
    "ts-node": "^10.0.0",
    "nodemon": "^3.0.0",
    "jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "ts-jest": "^29.0.0",
    "ws": "^8.0.0"
  }
}
```

**Then run:**
```bash
cd midnight-service
rm -rf node_modules package-lock.json
npm install
```

**Verification:**
```bash
npm list @midnight-ntwrk/wallet
# Should show @midnight-ntwrk/wallet@4.x.x
```

---

### Priority 2: Update .env Configuration (2 minutes)

**Location:** `midnight-service/.env`

**Action:** Replace with:

```bash
# Midnight Testnet Endpoints (CORRECT URLS)
INDEXER_URL=https://indexer.testnet-02.midnight.network/api/v1/graphql
INDEXER_WS_URL=wss://indexer.testnet-02.midnight.network/api/v1/graphql/stream
PROOF_SERVER_URL=http://127.0.0.1:6300

# Contract (will be set after deployment)
CONTRACT_ADDRESS=

# Wallet seed (64 hex characters)
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
WALLET_SEED=

# Network configuration
NETWORK_ID=testnet-02

# Service
PORT=3001
NODE_ENV=development
```

**Generate wallet seed:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Copy output to WALLET_SEED in .env
```

**Verification:**
```bash
cat .env | grep PROOF_SERVER_URL
# Should show port 6300, not 6382
```

---

### Priority 3: Rewrite proof-generator.ts (15 minutes)

**Location:** `midnight-service/src/proof-generator.ts`

**Action:** Replace entire file with the corrected code from DEVELOPER_B_QUICKSTART.md (lines starting with "### Task 4: Implement Proof Generator")

**Key changes:**
- Import from `@midnight-ntwrk/wallet`, not `midnight-js-node`
- Use `WalletBuilder.build()` instead of `MidnightProvider.connect()`
- Wait for wallet sync with `firstValueFrom(wallet.state().pipe(...))`
- Create 5 providers (privateState, publicData, zkConfig, proof, midnight)
- Load contract from `managed/ConsentManager/index.cjs`
- Use `findDeployedContract()` instead of `new Contract()`
- Call methods via `deployed.callTxData.methodName()`
- Submit via `providers.midnightProvider.submitTx()`

**Verification:**
```bash
cd midnight-service/src
npx tsc --noEmit proof-generator.ts
# Should compile without errors
```

---

### Priority 4: Create Deployment Scripts (10 minutes)

**Location:** `contracts/deploy.ts`

**Action:** Create file with corrected deployment pattern from DEVELOPER_B_QUICKSTART.md (see "### Task 2: Deploy Contract to Testnet")

**Also create:** `contracts/wallet-provider.ts` helper

**Verification:**
```bash
cd contracts
npx tsc --noEmit deploy.ts
# Should compile without errors
```

---

### Priority 5: Start Proof Server (2 minutes)

**Action:**
```bash
docker pull ghcr.io/midnight-ntwrk/proof-server:latest

docker run -d \
  --name midnight-proof-server \
  -p 6300:6300 \
  ghcr.io/midnight-ntwrk/proof-server:latest

curl http://127.0.0.1:6300/health
# Should return 200 OK
```

**Verification:**
```bash
docker ps | grep proof-server
# Should show container running on port 6300
```

---

### Priority 6: Compile Contract (5 minutes)

**Action:**
```bash
cd /Users/amogh/Projects/tracebase/contracts

# Compile ConsentManager.compact
compactc compile ConsentManager.compact .

# Verify output
ls -la managed/ConsentManager/
# Should see: index.cjs, index.d.cts, zkir/, contract-info.json
```

**Verification:**
```bash
node -e "const c = require('./managed/ConsentManager/index.cjs'); console.log(typeof c.Contract)"
# Should output: function
```

---

### Priority 7: Deploy to Testnet (10 minutes)

**Prerequisites:**
- Proof server running on port 6300
- Wallet seed in .env
- Contract compiled to managed/ folder
- All packages installed

**Action:**
```bash
cd contracts
ts-node deploy.ts

# Should output:
# 📦 Building wallet...
# ⏳ Waiting for wallet to sync...
# ✓ Wallet synced
# 📄 Loading contract...
# 🔧 Setting up providers...
# 🚀 Deploying contract to testnet...
# ✅ Contract deployed successfully!
# 📍 Contract Address: midnight1...
# 💾 Saved contract address to deployment.json
```

**Copy contract address to midnight-service/.env:**
```bash
cat deployment.json | grep contractAddress
# Copy the address to CONTRACT_ADDRESS in midnight-service/.env
```

**Verification:**
```bash
cat deployment.json
# Should show contractAddress, deployedAt, network fields
```

---

### Priority 8: Start Midnight Service (2 minutes)

**Action:**
```bash
cd midnight-service
npm run dev

# Should output:
# Building wallet...
# Waiting for wallet to sync...
# ✓ Wallet synced
# Loading contract...
# ✓ Contract connected: midnight1...
# ✓ Proof generator initialized
# 🚀 Midnight service listening on port 3001
```

**Verification:**
```bash
curl http://localhost:3001/health

# Should return:
# {
#   "status": "healthy",
#   "services": {
#     "proof_server": "connected",
#     "wallet": "synced",
#     "contract": "deployed"
#   },
#   "contract_address": "midnight1..."
# }
```

---

### Priority 9: Test Proof Generation (5 minutes)

**Action:**
```bash
curl -X POST http://localhost:3001/api/proof/consent/create \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user-123",
    "consent_data": {
      "policy_id": "policy-uuid",
      "purposes": ["ml_training"],
      "data_types": ["chat_messages"],
      "timestamp": "2025-01-14T10:00:00Z"
    }
  }'

# Should return (after 10-30 seconds for ZK proof generation):
# {
#   "success": true,
#   "proof": {
#     "zk_proof": "...",
#     "commitment": "0x...",
#     "transaction_id": "...",
#     "block_number": 12345,
#     "anchored_at": "2025-01-14T10:00:05Z"
#   }
# }
```

**Verification:**
- Response received within 30 seconds
- `zk_proof` field is present
- `transaction_id` is a valid blockchain transaction ID
- No errors in midnight-service logs

---

## Troubleshooting Quick Reference

### Package Installation Fails
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Proof Server Not Responding
```bash
# Check Docker
docker ps | grep proof-server
docker logs midnight-proof-server

# Restart
docker restart midnight-proof-server
curl http://127.0.0.1:6300/health
```

### Wallet Sync Stuck
```bash
# Verify indexer URLs
curl https://indexer.testnet-02.midnight.network/api/v1/graphql

# Check logs for connection errors
# Ensure INDEXER_WS_URL is wss:// not https://
```

### Contract Not Found Error
```bash
# Verify contract compiled
ls -la contracts/managed/ConsentManager/index.cjs

# Recompile if needed
cd contracts
compactc compile ConsentManager.compact .
```

### "Cannot find module 'rxjs'"
```bash
cd midnight-service
npm install rxjs
```

---

## Success Criteria

All of the following must be true:

- [ ] ✅ All 12+ `@midnight-ntwrk/*` packages installed
- [ ] ✅ Proof server running on port 6300
- [ ] ✅ `.env` has correct URLs with /api/v1/graphql paths
- [ ] ✅ `WALLET_SEED` is 64 hex characters
- [ ] ✅ Contract compiled to `managed/ConsentManager/` folder
- [ ] ✅ Contract deployed to testnet (deployment.json exists)
- [ ] ✅ midnight-service starts without errors
- [ ] ✅ Health endpoint returns "healthy"
- [ ] ✅ Wallet state shows syncProgress === 1
- [ ] ✅ Test proof generation completes successfully
- [ ] ✅ Transaction ID appears on Midnight testnet explorer

---

## Timeline

| Task | Duration | Status |
|------|----------|--------|
| Update package.json | 5 min | ⏳ Pending |
| Update .env | 2 min | ⏳ Pending |
| Rewrite proof-generator.ts | 15 min | ⏳ Pending |
| Create deployment scripts | 10 min | ⏳ Pending |
| Start proof server | 2 min | ⏳ Pending |
| Compile contract | 5 min | ⏳ Pending |
| Deploy to testnet | 10 min | ⏳ Pending |
| Start midnight-service | 2 min | ⏳ Pending |
| Test proof generation | 5 min | ⏳ Pending |
| **TOTAL** | **~60 min** | ⏳ Not Started |

---

## After Completion

Once all actions are complete and tests pass:

1. ✅ Commit changes to blockchain branch
2. ✅ Update PR #38 with corrected implementation
3. ✅ Notify Developer A that midnight-service is ready
4. ✅ Backend can set `USE_MOCK_MIDNIGHT=false`
5. ✅ Begin integration testing between FastAPI backend and midnight-service

---

**Last Updated:** 2025-01-14  
**Status:** Ready for implementation  
**Blocker:** None - All corrections documented
