# Midnight Blockchain Integration Guide

## Overview

This guide provides comprehensive instructions for integrating with the Midnight blockchain testnet, including wallet setup, RPC configuration, and deployment procedures.

## Testnet Wallet Setup

### 1. Generate or Import Wallet

You have two options for obtaining a testnet wallet:

**Option A: Generate New Wallet**
```bash
# Using web3.py
python3 << EOF
from eth_account import Account
import secrets

# Generate random private key
priv_key = secrets.token_hex(32)
private_key = "0x" + priv_key
account = Account.from_key(private_key)

print(f"Private Key: {private_key}")
print(f"Address: {account.address}")
EOF
```

**Option B: Import Existing Wallet**
- Use your existing Ethereum-compatible wallet (MetaMask, etc.)
- Export private key from wallet settings
- Ensure private key has 0x prefix and is 66 characters long

### 2. Fund Wallet with Testnet Tokens

**IMPORTANT:** Only use testnet tokens (no real value)

1. Visit Midnight testnet faucet: `https://faucet.midnight.io`
2. Enter your wallet address
3. Request testnet tokens (minimum 0.1 ETH equivalent recommended)
4. Wait for transaction confirmation (usually 1-2 minutes)
5. Verify balance:

```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{
    "jsonrpc":"2.0",
    "method":"eth_getBalance",
    "params":["YOUR_WALLET_ADDRESS", "latest"],
    "id":1
  }' \
  https://rpc.ankr.com/midnight_testnet
```

### 3. Verify Wallet Configuration

Confirm wallet address derivation matches expected address:

```python
from eth_account import Account

private_key = "0x1234..."  # Your private key
account = Account.from_key(private_key)
print(f"Derived Address: {account.address}")
```

**Expected Output:**
- Address should be 42 characters (0x + 40 hex digits)
- Address should match the one you funded from the faucet

## RPC Endpoint Configuration

### Default RPC Endpoint

**Ankr Public RPC:**
- URL: `https://rpc.ankr.com/midnight_testnet`
- No authentication required
- Rate limits: ~100 requests/second
- Suitable for development and testing

### Verify RPC Connectivity

Test RPC endpoint accessibility:

```bash
# Get current block number
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://rpc.ankr.com/midnight_testnet
```

**Expected Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": "0xABCDEF"
}
```

### Test RPC Methods

```bash
# Test eth_getBalance
curl -X POST -H "Content-Type: application/json" \
  --data '{
    "jsonrpc":"2.0",
    "method":"eth_getBalance",
    "params":["0xYOUR_ADDRESS", "latest"],
    "id":1
  }' \
  https://rpc.ankr.com/midnight_testnet

# Test eth_gasPrice
curl -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_gasPrice","params":[],"id":1}' \
  https://rpc.ankr.com/midnight_testnet
```

## Smart Contract Verification

### Deployed Contract Details

**Contract Address:** `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`

**Contract ABI:**
- Function: `anchor_batch(bytes32 merkleRoot, uint64 batchSize)`
- Returns: Transaction hash
- Emits: `BatchAnchored` event

### Verify Contract Deployment

1. Check contract exists:
```bash
curl -X POST -H "Content-Type: application/json" \
  --data '{
    "jsonrpc":"2.0",
    "method":"eth_getCode",
    "params":["0xdb7cac57b9c8dae8525216ce019347bfe71784a3", "latest"],
    "id":1
  }' \
  https://rpc.ankr.com/midnight_testnet
```

**Expected:** Response contains non-empty bytecode (not "0x")

2. Verify in block explorer:
   - Navigate to: `https://explorer.midnight.io/address/0xdb7cac57b9c8dae8525216ce019347bfe71784a3`
   - Confirm contract is verified
   - Check contract has `anchor_batch` method

### Test Manual Contract Call

Test anchoring to contract manually (optional):

```python
from web3 import Web3
from eth_account import Account

# Connect to RPC
w3 = Web3(Web3.HTTPProvider('https://rpc.ankr.com/midnight_testnet'))

# Load account
private_key = "0x..."
account = Account.from_key(private_key)

# Build transaction
contract_address = "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
merkle_root = "0x" + "0" * 64  # Test merkle root
batch_size = 1

# Encode function call
function_signature = w3.keccak(text="anchor_batch(bytes32,uint64)")[:4]
encoded_root = bytes.fromhex(merkle_root[2:])
encoded_size = batch_size.to_bytes(8, 'big')
data = function_signature + encoded_root + encoded_size

# Build and send transaction
tx = {
    'to': contract_address,
    'from': account.address,
    'data': data.hex(),
    'gas': 100000,
    'gasPrice': w3.to_wei('20', 'gwei'),
    'nonce': w3.eth.get_transaction_count(account.address),
    'chainId': 1  # Adjust for Midnight testnet
}

signed_tx = account.sign_transaction(tx)
tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
print(f"Transaction Hash: {tx_hash.hex()}")
```

## Environment Configuration

### Required Environment Variables

Add to your `.env` file:

```bash
# Enable real blockchain
USE_MOCK_BLOCKCHAIN=false

# RPC Configuration
MIDNIGHT_RPC_URL=https://rpc.ankr.com/midnight_testnet

# Private Key (SECURITY: Never commit to git!)
MIDNIGHT_PRIVATE_KEY=0x1234567890abcdef...

# Contract Address (pre-deployed)
MIDNIGHT_CONTRACT_ADDRESS=0xdb7cac57b9c8dae8525216ce019347bfe71784a3

# Gas Configuration
MIDNIGHT_GAS_PRICE=20000000000  # 20 gwei
MIDNIGHT_GAS_LIMIT=100000

# Confirmation Settings
MIDNIGHT_TX_TIMEOUT=120
MIDNIGHT_MIN_CONFIRMATIONS=1
MIDNIGHT_POLL_INTERVAL=2

# Retry Configuration
MIDNIGHT_MAX_RETRIES=5
MIDNIGHT_RETRY_BASE_DELAY=1.0
```

### Configuration Validation

Validate configuration on startup:

```python
from app.core.config import settings

# This will raise ValueError if configuration is invalid
print(f"Using blockchain: {settings.MIDNIGHT_NETWORK}")
print(f"RPC URL: {settings.MIDNIGHT_RPC_URL}")
print(f"Contract: {settings.MIDNIGHT_CONTRACT_ADDRESS}")
```

## Deployment Checklist

### Pre-Deployment Verification

- [ ] Testnet wallet generated or imported
- [ ] Wallet funded with minimum 0.1 ETH equivalent
- [ ] Wallet address verified against private key
- [ ] RPC endpoint accessible (test with curl)
- [ ] RPC methods respond with valid data
- [ ] Smart contract verified at expected address
- [ ] Contract has correct `anchor_batch` method
- [ ] Environment variables configured in `.env`
- [ ] `USE_MOCK_BLOCKCHAIN=false` set
- [ ] `MIDNIGHT_PRIVATE_KEY` set with valid key
- [ ] Configuration validation passes on startup

### Deployment Steps

1. **Set Environment Variables**
   ```bash
   # In production environment
   export USE_MOCK_BLOCKCHAIN=false
   export MIDNIGHT_PRIVATE_KEY=0x...
   export MIDNIGHT_RPC_URL=https://rpc.ankr.com/midnight_testnet
   ```

2. **Restart Application**
   ```bash
   # Restart backend service
   systemctl restart tracebase-backend
   # OR
   docker-compose restart backend
   ```

3. **Verify Service Started**
   ```bash
   # Check logs for blockchain initialization
   tail -f /var/log/tracebase/backend.log | grep "Midnight"
   ```

   **Expected Output:**
   ```
   INFO: Using Midnight blockchain service on testnet
   INFO: Using contract at 0xdb7cac57b9c8dae8525216ce019347bfe71784a3
   INFO: Wallet address: 0xYOUR_ADDRESS
   INFO: Wallet balance: 0.15 ETH
   ```

4. **Trigger Manual Anchoring Job**
   ```bash
   # Via API endpoint (if available)
   curl -X POST http://localhost:8000/api/v1/admin/trigger-anchoring \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

5. **Monitor First Transaction**
   - Check application logs for transaction hash
   - Verify transaction in block explorer
   - Confirm transaction succeeded (status = 1)
   - Verify Merkle root and batch size in transaction data

### Post-Deployment Verification

- [ ] First batch anchored successfully
- [ ] Transaction visible in block explorer
- [ ] Merkle root matches database record
- [ ] Batch size matches consent count
- [ ] Database updated with real TX IDs
- [ ] Consents marked as "anchored"
- [ ] No errors in application logs
- [ ] Wallet balance decreased by gas cost
- [ ] Monitoring alerts configured

## Rollback Procedure

If issues occur, immediately rollback to mock blockchain:

1. **Stop Application**
   ```bash
   systemctl stop tracebase-backend
   ```

2. **Update Environment**
   ```bash
   export USE_MOCK_BLOCKCHAIN=true
   ```

3. **Restart Application**
   ```bash
   systemctl start tracebase-backend
   ```

4. **Verify Rollback**
   ```bash
   # Check logs confirm mock mode
   tail -f /var/log/tracebase/backend.log | grep "mock"
   ```

   **Expected:** "Using mock blockchain service for development"

5. **Data Integrity**
   - Consents in "pending_anchor" status will retry on next job run
   - No data loss occurs from rollback
   - Previously anchored consents remain valid with real TX IDs

## Troubleshooting

### Common Issues

**Issue:** "MIDNIGHT_PRIVATE_KEY is required when USE_MOCK_BLOCKCHAIN=false"
- **Solution:** Set valid private key in environment variables
- Verify private key format: 0x + 64 hex characters

**Issue:** "RPC endpoint timeout"
- **Solution:** Check RPC URL is accessible
- Test with curl command
- Consider using alternative RPC endpoint

**Issue:** "Insufficient funds for gas * price + value"
- **Solution:** Fund wallet with more testnet tokens
- Check wallet balance: `eth_getBalance` RPC call
- Verify gas price and limit are not too high

**Issue:** "Transaction reverted"
- **Solution:** Verify contract address is correct
- Check contract is not paused
- Verify function signature matches contract ABI
- Review transaction data encoding

**Issue:** "Nonce too low"
- **Solution:** Service automatically retries with updated nonce
- If persists, manually reset nonce tracking

### Monitoring and Alerts

**Set Up Alerts:**
- Critical: Wallet balance below 0.01 ETH
- Critical: Transaction revert rate above 5%
- Warning: RPC error rate above 10%
- Warning: Retry exhaustion rate above 1%
- Info: Transaction confirmation time exceeds 60 seconds

**Monitor Metrics:**
- Transaction submission rate (transactions/hour)
- Transaction confirmation time (p50, p95, p99)
- Retry attempt frequency and success rate
- Batch size distribution
- Wallet balance trends

## Block Explorer Links

**Testnet Explorer:** `https://explorer.midnight.io`

**Verify Transaction:**
```
https://explorer.midnight.io/tx/0xTRANSACTION_HASH
```

**Verify Contract:**
```
https://explorer.midnight.io/address/0xdb7cac57b9c8dae8525216ce019347bfe71784a3
```

**Verify Wallet:**
```
https://explorer.midnight.io/address/YOUR_WALLET_ADDRESS
```

## Security Best Practices

1. **Private Key Storage**
   - Use secure secrets manager (AWS Secrets Manager, HashiCorp Vault)
   - Never commit private keys to version control
   - Never log private keys in application logs
   - Rotate keys periodically (every 90 days recommended)

2. **Access Control**
   - Limit access to production private keys
   - Use separate wallets for development/staging/production
   - Implement audit logging for key access

3. **Transaction Monitoring**
   - Monitor all outgoing transactions
   - Alert on unexpected transaction activity
   - Implement transaction whitelisting if possible

4. **Wallet Security**
   - Use testnet wallets only (no real value)
   - Maintain minimum balance (avoid over-funding)
   - Monitor balance and set low-balance alerts

## Support and Resources

**Documentation:**
- Midnight Official Docs: `https://docs.midnight.io`
- Ethereum JSON-RPC Spec: `https://ethereum.org/en/developers/docs/apis/json-rpc/`

**Community:**
- Midnight Discord: `https://discord.gg/midnight`
- GitHub Issues: `https://github.com/midnight-network/issues`

**Contact:**
- Technical Support: `support@tracebase.io`
- Security Issues: `security@tracebase.io`
