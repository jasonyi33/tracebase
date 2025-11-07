# Specification: Midnight Blockchain Integration

## Goal

Replace the mock blockchain service with real Midnight blockchain testnet integration to enable actual on-chain consent anchoring, providing cryptographic proof that consent records cannot be backdated or tampered with.

## User Stories

- As a compliance officer, I want consent records anchored to a real blockchain so that I have cryptographically verifiable proof for regulatory audits
- As a data marketplace participant, I want to verify that consent proofs are genuinely on-chain and not simulated
- As a system administrator, I want the blockchain service to handle network failures gracefully with automatic retries
- As a developer, I want comprehensive logging of blockchain transactions for debugging and monitoring

## Core Requirements

- Connect to Midnight testnet via Ankr public RPC endpoint using HTTP JSON-RPC protocol
- Sign and submit transactions using private key from environment configuration
- Anchor Merkle roots to deployed smart contract at `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`
- Wait for transaction confirmation and return real blockchain transaction IDs
- Implement exponential backoff retry logic with maximum 5 attempts for failed transactions
- Check wallet balance before transaction submission to prevent gas-related failures
- Update consent records with real transaction IDs, block numbers, and Merkle proofs
- Maintain existing batch anchoring workflow (15-minute intervals, 100 consents per batch)
- Support toggling between mock and real blockchain via USE_MOCK_BLOCKCHAIN flag
- Mark consents as "anchor_failed" after retry exhaustion with detailed error logging

## Visual Design

No visual components - backend service only.

## Reusable Components

### Existing Code to Leverage

- **MerkleTreeService** (`backend/app/services/merkle_tree.py`) - Already implements Merkle tree building, proof generation, and serialization. Use as-is for batch processing.
- **AnchoringJob** (`backend/app/services/anchoring_job.py`) - Scheduler infrastructure runs every 15 minutes. No changes needed to job structure, only to underlying blockchain service.
- **BlockchainService facade** (`backend/app/services/blockchain_service.py`) - Factory pattern switches between mock and real implementation based on `USE_MOCK_BLOCKCHAIN` setting. Extend to instantiate updated `MidnightBlockchainService`.
- **ConsentRecord model** (`backend/app/models/consent.py`) - Existing fields support blockchain data: `status`, `blockchain_tx_id`, `merkle_path`, `anchored_at`. No schema changes required.
- **Configuration** (`backend/app/core/config.py`) - Already has `MIDNIGHT_*` settings defined. Add new environment variables for RPC, gas, and timeout configuration.
- **Libraries** (`requirements.txt`) - `web3==6.11.3` and `eth-account==0.9.0` already installed for transaction signing and ABI encoding.

### New Components Required

- **RPC Client Module** - Python requests-based HTTP client for JSON-RPC 2.0 communication with Midnight testnet (no official Python SDK available)
- **Transaction Manager** - Handles nonce management, gas price/limit configuration, transaction signing, submission, and receipt polling
- **Retry Handler** - Implements exponential backoff strategy with configurable max attempts and delays
- **Balance Checker** - Validates sufficient wallet funds before transaction submission
- **Error Classifier** - Categorizes blockchain errors (network, insufficient funds, reverted transactions) for appropriate handling

## Technical Approach

### RPC Communication Strategy

Use direct HTTP JSON-RPC 2.0 calls via Python `requests` library since no official Midnight Python SDK exists. Implement standard Ethereum-compatible RPC methods:
- `eth_sendRawTransaction` - Submit signed transactions
- `eth_getTransactionReceipt` - Check transaction status and confirmations
- `eth_blockNumber` - Get current block height
- `eth_getBalance` - Check wallet balance
- `eth_getTransactionCount` - Get nonce for transaction ordering

### Transaction Flow Architecture

1. Collect pending consents (status = "pending_anchor") in batches of up to 100
2. Generate Merkle root using existing MerkleTreeService
3. Check wallet balance covers gas costs (gasPrice * gasLimit)
4. Encode contract call: `anchor_batch(bytes32 merkleRoot, uint64 batchSize)`
5. Sign transaction with private key using eth-account library
6. Submit signed transaction via `eth_sendRawTransaction`
7. Poll for transaction receipt every 2 seconds with 120-second timeout
8. Verify receipt.status == 1 (success) and confirmations >= 1
9. Update all consents in batch with TX ID, Merkle proofs, and "anchored" status
10. On failure: retry with exponential backoff or mark as "anchor_failed"

### ABI Encoding Approach

Use web3.py library for Ethereum-compatible ABI encoding:
```python
from web3 import Web3

# Encode anchor_batch(bytes32,uint64) function call
function_signature = Web3.keccak(text="anchor_batch(bytes32,uint64)")[:4]
encoded_merkle_root = merkle_root.encode()  # bytes32
encoded_batch_size = batch_size.to_bytes(8, 'big')  # uint64
transaction_data = function_signature + encoded_merkle_root + encoded_batch_size
```

### Gas and Fee Configuration

Use fixed gas parameters for testnet simplicity:
- Gas price: 20 gwei (configurable via `MIDNIGHT_GAS_PRICE`)
- Gas limit: 100,000 (configurable via `MIDNIGHT_GAS_LIMIT`)
- Calculate total cost: `gas_price * gas_limit`
- Validate wallet balance >= total cost before submission

### Retry and Error Recovery

Implement exponential backoff with these parameters:
- Max attempts: 5
- Base delay: 1 second
- Backoff multiplier: 2x
- Delays: 1s, 2s, 4s, 8s, 16s
- Retry on: network timeouts, RPC errors, nonce conflicts
- Do not retry: insufficient funds, reverted transactions, invalid signatures

## API & Service Design

### MidnightBlockchainService Implementation

Primary service class that replaces mock implementation:

**Constructor:**
- Load RPC URL, contract address, private key from environment
- Initialize web3 instance for ABI encoding
- Derive wallet address from private key
- Validate configuration on startup

**Key Methods:**

`async def anchor_batch(hashes: List[str]) -> Dict[str, Any]`
- Build Merkle root from hashes using MerkleTreeService
- Check wallet balance
- Encode contract call data
- Sign transaction
- Submit to RPC endpoint
- Wait for confirmation
- Return transaction details (tx_id, block_number, merkle_root, anchored_at)

`async def _check_balance() -> bool`
- Query wallet balance via `eth_getBalance` RPC call
- Compare against estimated transaction cost
- Return True if sufficient, False otherwise

`async def _send_transaction(data: bytes) -> str`
- Get current nonce via `eth_getTransactionCount`
- Build transaction object with gas, nonce, data, to, from
- Sign transaction using eth-account
- Submit via `eth_sendRawTransaction`
- Return transaction hash

`async def _wait_for_receipt(tx_hash: str, timeout: int = 120) -> Dict`
- Poll `eth_getTransactionReceipt` every 2 seconds
- Timeout after configured duration
- Verify receipt.status == 1 (success)
- Parse block number and timestamp from receipt
- Return receipt data

`async def _retry_with_backoff(operation: callable, max_attempts: int = 5) -> Any`
- Execute operation with exponential backoff
- Classify errors (retryable vs non-retryable)
- Log each attempt and error
- Raise final exception after max attempts

### Configuration Extensions

Add new settings to `backend/app/core/config.py`:

```python
# RPC and network configuration
MIDNIGHT_RPC_URL: str = os.getenv("MIDNIGHT_RPC_URL", "https://rpc.ankr.com/midnight_testnet")

# Transaction signing
MIDNIGHT_PRIVATE_KEY: str = os.getenv("MIDNIGHT_PRIVATE_KEY", "")  # Required for real blockchain

# Gas configuration
MIDNIGHT_GAS_PRICE: int = int(os.getenv("MIDNIGHT_GAS_PRICE", "20000000000"))  # 20 gwei in wei
MIDNIGHT_GAS_LIMIT: int = int(os.getenv("MIDNIGHT_GAS_LIMIT", "100000"))

# Confirmation and timeout settings
MIDNIGHT_TX_TIMEOUT: int = int(os.getenv("MIDNIGHT_TX_TIMEOUT", "120"))  # seconds
MIDNIGHT_MIN_CONFIRMATIONS: int = int(os.getenv("MIDNIGHT_MIN_CONFIRMATIONS", "1"))
MIDNIGHT_POLL_INTERVAL: int = int(os.getenv("MIDNIGHT_POLL_INTERVAL", "2"))  # seconds

# Retry configuration
MIDNIGHT_MAX_RETRIES: int = int(os.getenv("MIDNIGHT_MAX_RETRIES", "5"))
MIDNIGHT_RETRY_BASE_DELAY: float = float(os.getenv("MIDNIGHT_RETRY_BASE_DELAY", "1.0"))
```

## Configuration

### Required Environment Variables

**Mandatory for real blockchain (fail startup if missing when `USE_MOCK_BLOCKCHAIN=false`):**
- `MIDNIGHT_RPC_URL` - Ankr public RPC endpoint URL
- `MIDNIGHT_PRIVATE_KEY` - Private key for transaction signing (0x-prefixed hex string)
- `MIDNIGHT_CONTRACT_ADDRESS` - Already set to `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`

**Optional with defaults:**
- `MIDNIGHT_NETWORK` - Network identifier (default: "testnet")
- `MIDNIGHT_GAS_PRICE` - Gas price in wei (default: 20000000000 = 20 gwei)
- `MIDNIGHT_GAS_LIMIT` - Gas limit for transactions (default: 100000)
- `MIDNIGHT_TX_TIMEOUT` - Transaction confirmation timeout in seconds (default: 120)
- `MIDNIGHT_MIN_CONFIRMATIONS` - Minimum block confirmations required (default: 1)
- `MIDNIGHT_POLL_INTERVAL` - Receipt polling interval in seconds (default: 2)
- `MIDNIGHT_MAX_RETRIES` - Maximum retry attempts (default: 5)
- `MIDNIGHT_RETRY_BASE_DELAY` - Base delay for exponential backoff (default: 1.0)

**Feature toggle:**
- `USE_MOCK_BLOCKCHAIN` - Set to "false" to use real Midnight blockchain (default: "true")

### Example .env.example Update

```bash
# Midnight Blockchain Configuration
USE_MOCK_BLOCKCHAIN=false
MIDNIGHT_NETWORK=testnet
MIDNIGHT_RPC_URL=https://rpc.ankr.com/midnight_testnet
MIDNIGHT_PRIVATE_KEY=0x1234567890abcdef...  # Your testnet private key
MIDNIGHT_CONTRACT_ADDRESS=0xdb7cac57b9c8dae8525216ce019347bfe71784a3

# Optional: Gas and timing configuration
MIDNIGHT_GAS_PRICE=20000000000
MIDNIGHT_GAS_LIMIT=100000
MIDNIGHT_TX_TIMEOUT=120
MIDNIGHT_MIN_CONFIRMATIONS=1
```

## Transaction Flow

### End-to-End Batch Anchoring Flow

**Step 1: Job Trigger (15-minute interval)**
- APScheduler triggers `AnchoringJob.run()`
- Job calls `BlockchainService.anchor_pending_consents()`

**Step 2: Collect Pending Consents**
- Query database for consents with status = "pending_anchor"
- Order by `created_at` ascending
- Limit to 100 consents per batch
- Extract proof_hash from each consent

**Step 3: Build Merkle Tree**
- Pass proof hashes to `MerkleTreeService.build_tree(hashes)`
- Service generates Merkle root hash
- Store tree in memory for proof generation

**Step 4: Pre-Transaction Validation**
- Check wallet balance via `eth_getBalance` RPC call
- Calculate required gas: `gas_price * gas_limit`
- Compare balance >= required gas
- If insufficient: log error, mark batch as failed, exit

**Step 5: Encode Contract Call**
- Function: `anchor_batch(bytes32 merkleRoot, uint64 batchSize)`
- Encode merkle_root as bytes32 (32-byte hex)
- Encode batch_size as uint64
- Build transaction data with function selector + parameters

**Step 6: Sign Transaction**
- Get current nonce via `eth_getTransactionCount`
- Build transaction object:
  - `to`: contract address
  - `from`: wallet address
  - `data`: encoded function call
  - `gas`: gas_limit
  - `gasPrice`: gas_price
  - `nonce`: current nonce
  - `chainId`: network chain ID
- Sign with private key using eth-account library

**Step 7: Submit Transaction**
- Call `eth_sendRawTransaction` with signed transaction
- Receive transaction hash immediately
- Log transaction hash for traceability

**Step 8: Wait for Confirmation**
- Poll `eth_getTransactionReceipt` every 2 seconds
- Timeout after 120 seconds (configurable)
- Check receipt fields:
  - `status`: 1 = success, 0 = reverted
  - `blockNumber`: block height of inclusion
  - `blockHash`: block hash
  - `transactionHash`: TX ID for storage

**Step 9: Update Database**
- Begin database transaction
- For each consent in batch:
  - Generate Merkle proof via `MerkleTreeService.get_proof(consent.proof_hash)`
  - Update consent fields:
    - `status` = "anchored"
    - `blockchain_tx_id` = transaction hash
    - `merkle_path` = JSON-serialized proof
    - `anchored_at` = current timestamp
- Commit database transaction
- Log success with consent count and TX ID

**Step 10: Error Handling**
- On any failure: rollback database transaction
- Classify error (network, funds, reverted, etc.)
- If retryable: wait with exponential backoff, retry
- If non-retryable or max retries exceeded:
  - Update consents with status = "anchor_failed"
  - Log detailed error with transaction context
  - Exit gracefully

## Error Handling & Resilience

### Error Categories

**Network Errors (Retryable):**
- RPC endpoint timeout
- Connection refused
- Temporary network unavailability
- Rate limiting (HTTP 429)

**Blockchain Errors (Retryable):**
- Nonce too low (transaction already processed)
- Replacement transaction underpriced
- Temporary node sync issues

**Critical Errors (Non-Retryable):**
- Insufficient funds in wallet
- Invalid signature
- Transaction reverted (receipt.status = 0)
- Invalid contract address
- Missing private key

**Configuration Errors (Fail Fast):**
- Missing required environment variables
- Invalid private key format
- Invalid RPC URL format

### Retry Strategy

**Exponential Backoff Implementation:**
```
Attempt 1: Immediate
Attempt 2: Wait 1 second
Attempt 3: Wait 2 seconds
Attempt 4: Wait 4 seconds
Attempt 5: Wait 8 seconds
Attempt 6: Wait 16 seconds (if max_retries=6)
```

**Retry Decision Logic:**
- Network timeouts: Retry
- RPC errors (500, 502, 503): Retry
- Rate limiting (429): Retry
- Nonce conflicts: Retry with updated nonce
- Insufficient funds: Do NOT retry, fail immediately
- Reverted transaction: Do NOT retry, investigate and fail
- Invalid signature: Do NOT retry, fail immediately

### Logging Strategy

**Transaction Lifecycle Logging:**
```
INFO: Starting batch anchoring for 47 consents
INFO: Generated Merkle root: 0xabcdef123...
INFO: Wallet balance check passed: 0.5 ETH available
INFO: Encoded transaction data: 0x1234...
INFO: Signed transaction with nonce: 42
INFO: Submitted transaction: 0x9876543...
INFO: Waiting for confirmation (timeout: 120s)
INFO: Transaction confirmed in block 1234567
INFO: Updated 47 consents with TX ID 0x9876543...
INFO: Batch anchoring completed successfully
```

**Error Logging:**
```
ERROR: Insufficient wallet balance: required 0.002 ETH, available 0.001 ETH
ERROR: RPC timeout after 30 seconds, attempt 1/5
WARNING: Retrying transaction after 2 second delay (attempt 2/5)
ERROR: Transaction reverted: insufficient gas or contract error
ERROR: Max retry attempts (5) exceeded, marking batch as failed
```

### Failure Modes and Recovery

**Scenario 1: RPC Endpoint Unavailable**
- Detection: Connection timeout or HTTP 503
- Recovery: Retry with exponential backoff up to 5 attempts
- Fallback: Mark batch as failed after max retries, alert operations

**Scenario 2: Insufficient Wallet Funds**
- Detection: Balance check before submission OR blockchain error
- Recovery: None - requires manual wallet funding
- Action: Log critical error, mark batch as failed, send alert

**Scenario 3: Transaction Reverted**
- Detection: Receipt status = 0
- Recovery: Investigate contract state, do NOT retry automatically
- Action: Log error with transaction hash for debugging, mark as failed

**Scenario 4: Nonce Conflict**
- Detection: "nonce too low" RPC error
- Recovery: Fetch updated nonce, rebuild and resubmit transaction
- Action: Retry automatically within retry limit

**Scenario 5: Confirmation Timeout**
- Detection: No receipt after 120 seconds
- Recovery: Transaction may still succeed later - query status on next job run
- Action: Log timeout, do NOT mark as failed (may confirm later)

## Testing Strategy

### Unit Tests (Mocked RPC)

**Test File:** `backend/tests/test_midnight_blockchain_service.py`

**Test Cases:**
- `test_anchor_batch_success` - Mock successful RPC responses, verify transaction flow
- `test_anchor_batch_insufficient_funds` - Mock balance check failure, verify error handling
- `test_anchor_batch_network_timeout` - Mock RPC timeout, verify retry logic
- `test_anchor_batch_reverted_transaction` - Mock failed receipt, verify failure handling
- `test_retry_exponential_backoff` - Verify retry delays follow exponential pattern
- `test_nonce_conflict_recovery` - Mock nonce error, verify retry with updated nonce
- `test_merkle_proof_generation` - Verify proof generation for each consent in batch
- `test_database_rollback_on_error` - Verify database transaction rollback on failure
- `test_max_retries_exceeded` - Verify failure after 5 retry attempts
- `test_configuration_validation` - Verify startup fails with missing required config

### Integration Tests (Real Testnet)

**Test File:** `backend/tests/integration/test_midnight_integration.py`

**Prerequisites:**
- Funded testnet wallet with private key
- Real RPC endpoint access
- Testnet contract deployed and accessible

**Test Cases:**
- `test_real_batch_anchoring` - Create consents, anchor to testnet, verify on-chain
- `test_transaction_confirmation` - Submit transaction, wait for receipt, verify block
- `test_merkle_proof_verification` - Verify generated proofs against on-chain root
- `test_balance_check_integration` - Test with low-balance wallet, verify failure
- `test_end_to_end_flow` - Complete flow from consent creation to blockchain verification

**Test Execution:**
```bash
# Unit tests (always run)
pytest backend/tests/test_midnight_blockchain_service.py

# Integration tests (requires testnet access)
MIDNIGHT_RPC_URL=https://rpc.ankr.com/midnight_testnet \
MIDNIGHT_PRIVATE_KEY=0x... \
USE_MOCK_BLOCKCHAIN=false \
pytest backend/tests/integration/test_midnight_integration.py
```

### Verification Methods

**Manual Verification:**
1. Check transaction in Midnight testnet block explorer
2. Verify Merkle root matches database record
3. Verify batch_size parameter matches consent count
4. Verify timestamp and block number accuracy

**Automated Verification:**
- Query `eth_getTransactionReceipt` with stored TX ID
- Verify receipt exists and status = 1
- Parse logs/events for `BatchAnchored` event
- Verify event parameters match database records

## Files to Modify

### Primary Implementation Files

**`backend/app/services/midnight_blockchain_service.py`**
- Replace mock implementation with real RPC client
- Add RPC communication methods
- Implement transaction signing and submission
- Add retry logic with exponential backoff
- Add balance checking
- Add comprehensive error handling and logging

**`backend/app/core/config.py`**
- Add new environment variables for RPC, gas, timeout configuration
- Add validation for required settings when `USE_MOCK_BLOCKCHAIN=false`
- Convert string environment values to appropriate types (int, float)

**`backend/app/services/blockchain_service.py`**
- Update factory logic to properly instantiate `MidnightBlockchainService` with real implementation
- Ensure facade correctly delegates to real vs mock based on configuration

### Configuration Files

**`.env.example`**
- Document all new environment variables
- Provide example values for testnet configuration
- Include security warnings for private key handling

**`backend/requirements.txt`**
- Already contains `web3==6.11.3` and `eth-account==0.9.0` - no changes needed

### Test Files (New)

**`backend/tests/test_midnight_blockchain_service.py`**
- Unit tests with mocked RPC responses
- Test all error scenarios and retry logic
- Test Merkle proof generation and storage

**`backend/tests/integration/test_midnight_integration.py`**
- Integration tests with real testnet
- End-to-end flow verification
- On-chain proof validation

**`backend/tests/fixtures/blockchain_fixtures.py`**
- Shared fixtures for mocked RPC responses
- Test data generators for transactions and receipts

### Documentation Files (New)

**`docs/midnight-integration.md`**
- Setup instructions for testnet wallet
- RPC endpoint configuration guide
- Troubleshooting common errors
- Block explorer links for verification

## Implementation Steps

### Phase 1: Core RPC Client (Day 1)

1. Implement RPC communication methods in `MidnightBlockchainService`:
   - `_make_rpc_call(method: str, params: list) -> dict`
   - `_get_balance() -> int`
   - `_get_nonce() -> int`
   - `_send_raw_transaction(signed_tx: str) -> str`
   - `_get_transaction_receipt(tx_hash: str) -> dict`

2. Add configuration validation in `config.py`:
   - Validate required variables when `USE_MOCK_BLOCKCHAIN=false`
   - Add new settings with type conversion
   - Add default values for optional settings

3. Write unit tests for RPC methods with mocked responses

### Phase 2: Transaction Signing (Day 2)

4. Implement transaction building and signing:
   - Load private key and derive address
   - Build transaction object with gas, nonce, data
   - Sign using eth-account library
   - Encode contract call with web3.py

5. Implement ABI encoding for `anchor_batch` function:
   - Function signature hash
   - Parameter encoding (bytes32, uint64)
   - Transaction data construction

6. Write unit tests for transaction signing

### Phase 3: Retry and Error Handling (Day 3)

7. Implement retry logic with exponential backoff:
   - `_retry_with_backoff()` decorator/method
   - Error classification (retryable vs non-retryable)
   - Delay calculation with exponential multiplier

8. Implement comprehensive error handling:
   - Network error catching and logging
   - Balance check before submission
   - Receipt status validation
   - Nonce conflict resolution

9. Write unit tests for retry logic and error scenarios

### Phase 4: Integration and Testing (Day 4)

10. Update `anchor_batch()` method to use real RPC:
    - Remove mock transaction ID generation
    - Add balance check
    - Build, sign, and submit transaction
    - Wait for confirmation
    - Return real receipt data

11. Update database operations:
    - Store real transaction hashes
    - Store actual block numbers and timestamps
    - Generate and store Merkle proofs

12. Write integration tests with real testnet

### Phase 5: Documentation and Deployment (Day 5)

13. Update configuration documentation:
    - Update `.env.example`
    - Document environment variables in README
    - Create troubleshooting guide

14. Add comprehensive logging:
    - Transaction lifecycle logs
    - Error logs with context
    - Performance metrics (duration, gas used)

15. Perform end-to-end testing:
    - Test with real testnet wallet
    - Verify transactions in block explorer
    - Validate Merkle proofs

16. Create deployment checklist:
    - Testnet wallet funding verification
    - RPC endpoint accessibility check
    - Configuration validation
    - Rollback procedure documentation

## Verification & Acceptance Criteria

### Functional Acceptance Criteria

**AC-1: Real Blockchain Transaction Submission**
- GIVEN a batch of pending consents
- WHEN the anchoring job runs
- THEN a real transaction is submitted to Midnight testnet
- AND the transaction hash is verifiable in a block explorer

**AC-2: Transaction Confirmation Waiting**
- GIVEN a submitted transaction
- WHEN waiting for confirmation
- THEN the service polls for receipt every 2 seconds
- AND times out after 120 seconds if no receipt
- AND verifies receipt.status = 1 before marking as successful

**AC-3: Balance Check Before Submission**
- GIVEN insufficient wallet balance
- WHEN attempting to anchor a batch
- THEN the service checks balance before submission
- AND fails gracefully with clear error message
- AND does NOT submit the transaction

**AC-4: Exponential Backoff Retry**
- GIVEN a retryable network error
- WHEN transaction submission fails
- THEN the service retries with delays: 1s, 2s, 4s, 8s, 16s
- AND logs each retry attempt
- AND marks as failed after 5 attempts

**AC-5: Merkle Proof Storage**
- GIVEN a successful batch anchoring
- WHEN consents are updated
- THEN each consent has a unique Merkle proof stored
- AND the proof can verify the consent against the on-chain root

**AC-6: Database Integrity**
- GIVEN a transaction failure
- WHEN the error occurs
- THEN all database changes are rolled back
- AND consents remain in "pending_anchor" status for retry

**AC-7: Error Classification**
- GIVEN different error types
- WHEN errors occur
- THEN retryable errors (network, nonce) trigger retry
- AND non-retryable errors (insufficient funds, reverted) fail immediately
- AND appropriate error messages are logged

### Technical Acceptance Criteria

**TAC-1: Configuration Validation**
- Service fails to start if `USE_MOCK_BLOCKCHAIN=false` and `MIDNIGHT_PRIVATE_KEY` is missing
- Service fails to start if `MIDNIGHT_RPC_URL` is invalid or missing
- All optional configurations have documented defaults

**TAC-2: RPC Communication**
- All RPC calls use standard JSON-RPC 2.0 format
- RPC timeouts are configurable (default 30 seconds)
- HTTP errors are caught and logged with context

**TAC-3: Transaction Signing**
- Transactions are signed with private key using eth-account library
- Signatures are valid and verifiable on-chain
- Private key is never logged or exposed in error messages

**TAC-4: ABI Encoding**
- Contract function calls are correctly ABI-encoded
- Merkle root is encoded as bytes32 (32 bytes)
- Batch size is encoded as uint64 (8 bytes)
- Function selector matches contract signature

**TAC-5: Test Coverage**
- Unit tests cover all RPC methods with mocked responses
- Unit tests cover all error scenarios (network, funds, reverted, etc.)
- Integration tests successfully anchor to real testnet
- Test coverage exceeds 80% for blockchain service module

**TAC-6: Logging and Observability**
- Every RPC call is logged with method name and parameters
- Every transaction submission is logged with hash
- Every retry attempt is logged with attempt number and delay
- Transaction confirmation is logged with block number

**TAC-7: Backward Compatibility**
- Existing API endpoints return unchanged response formats
- Mock blockchain mode still works when `USE_MOCK_BLOCKCHAIN=true`
- No changes required to SDK or frontend
- Existing mock-anchored consents remain valid

### Performance Acceptance Criteria

**PAC-1: Batch Anchoring Duration**
- 95th percentile batch anchoring completes within 5 minutes
- Includes consent collection, Merkle tree building, transaction submission, and confirmation

**PAC-2: Transaction Confirmation Time**
- Transaction confirms within 120 seconds under normal network conditions
- Configurable timeout allows adjustment for network congestion

**PAC-3: Retry Overhead**
- Maximum total retry time is 31 seconds (1+2+4+8+16)
- Does not significantly impact overall batch processing time

**PAC-4: Database Performance**
- Batch updates complete within 10 seconds for 100 consents
- No database lock contention during batch updates

### Security Acceptance Criteria

**SAC-1: Private Key Protection**
- Private key is loaded from environment variable only
- Private key is never logged in any log level
- Private key is not included in error messages or stack traces

**SAC-2: RPC Response Validation**
- All RPC responses are validated before processing
- Invalid JSON responses trigger errors
- Unexpected response structures are caught and logged

**SAC-3: Transaction Validation**
- Transaction receipts are validated for status = 1
- Block numbers and hashes are verified against expected format
- Transaction hashes match submission response

**SAC-4: Input Sanitization**
- Merkle root hashes are validated for correct format (0x-prefixed 32 bytes)
- Batch size is validated as positive integer
- Contract address format is validated before submission

## Deployment Considerations

### Pre-Deployment Checklist

**Testnet Wallet Setup:**
- [ ] Generate or import testnet wallet
- [ ] Fund wallet with testnet tokens (minimum 0.1 ETH equivalent)
- [ ] Verify wallet address matches derived address from private key
- [ ] Test wallet can submit transactions manually

**RPC Endpoint Verification:**
- [ ] Verify Ankr RPC endpoint is accessible
- [ ] Test RPC calls with curl or Postman
- [ ] Verify RPC endpoint returns valid JSON-RPC 2.0 responses
- [ ] Check RPC rate limits and quotas

**Smart Contract Verification:**
- [ ] Verify contract deployed at `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`
- [ ] Verify contract ABI matches expected `anchor_batch` function
- [ ] Test contract call manually to verify accessibility
- [ ] Confirm contract is not paused or restricted

**Configuration Setup:**
- [ ] Set `USE_MOCK_BLOCKCHAIN=false` in production environment
- [ ] Set `MIDNIGHT_PRIVATE_KEY` with testnet wallet key
- [ ] Set `MIDNIGHT_RPC_URL` to Ankr endpoint
- [ ] Verify all required environment variables are set
- [ ] Test configuration validation on startup

### Monitoring Requirements

**Application Metrics:**
- Transaction submission rate (transactions per hour)
- Transaction confirmation time (p50, p95, p99)
- Retry attempt frequency and success rate
- Batch size distribution
- Wallet balance alerts (below minimum threshold)

**Error Monitoring:**
- RPC error frequency by type
- Transaction revert rate
- Retry exhaustion frequency
- Database rollback frequency

**Alerting Thresholds:**
- Critical: Wallet balance below 0.01 ETH
- Critical: Transaction revert rate above 5%
- Warning: RPC error rate above 10%
- Warning: Retry exhaustion rate above 1%
- Info: Transaction confirmation time exceeds 60 seconds

### Rollback Procedure

**Immediate Rollback Triggers:**
- High transaction revert rate (>10% of batches)
- RPC endpoint unavailability (>50% error rate)
- Wallet drained or compromised
- Critical bugs in transaction signing

**Rollback Steps:**
1. Set `USE_MOCK_BLOCKCHAIN=true` to switch to mock mode
2. Restart application to apply configuration change
3. Verify mock mode is active via logs
4. Investigate root cause of rollback trigger
5. Fix issues in development/staging environment
6. Re-test with real testnet before re-enabling

**Data Integrity After Rollback:**
- Consents in "pending_anchor" status will retry on next job run
- No data loss occurs from rollback
- Previously anchored consents remain valid with real TX IDs
- Mock-anchored consents after rollback are clearly flagged

### Gradual Rollout Strategy

**Phase 1: Shadow Mode (Week 1)**
- Enable real blockchain in parallel with mock
- Submit real transactions but don't update database
- Compare mock vs real results
- Verify transaction success rate

**Phase 2: Canary Deployment (Week 2)**
- Enable real blockchain for 10% of batches
- Monitor error rates and performance
- Verify on-chain anchoring correctness
- Gradually increase to 50% of batches

**Phase 3: Full Rollout (Week 3)**
- Enable real blockchain for 100% of batches
- Set `USE_MOCK_BLOCKCHAIN=false` globally
- Monitor for 48 hours with close oversight
- Declare success or rollback based on metrics

## Risks & Mitigation

### Risk 1: RPC Endpoint Rate Limiting

**Impact:** High - Could block all batch anchoring operations
**Likelihood:** Medium - Public RPC endpoints often have rate limits
**Mitigation:**
- Use exponential backoff to reduce request frequency on rate limit errors
- Monitor rate limit headers in RPC responses
- Consider upgrading to paid RPC service with higher limits
- Implement request throttling on application side

### Risk 2: Wallet Fund Depletion

**Impact:** High - Batch anchoring stops until wallet is refunded
**Likelihood:** Medium - Depends on transaction volume and funding schedule
**Mitigation:**
- Implement low-balance alerts (critical at 0.01 ETH)
- Automate wallet funding from treasury
- Maintain reserve balance of 0.1 ETH minimum
- Track gas usage trends to predict funding needs

### Risk 3: Smart Contract Bug or Pause

**Impact:** Critical - All transactions would fail or revert
**Likelihood:** Low - Contract already deployed and tested
**Mitigation:**
- Implement contract health check before batch submission
- Monitor revert rate for sudden spikes
- Have contract upgrade path documented
- Maintain mock mode as immediate fallback

### Risk 4: Network Congestion and High Gas Fees

**Impact:** Medium - Transactions may take longer or cost more
**Likelihood:** Medium - Testnet is generally stable but can congest
**Mitigation:**
- Use fixed gas price for testnet (acceptable cost)
- Increase timeout configuration during known congestion periods
- Monitor block times and adjust polling interval
- Consider dynamic gas pricing in future iteration

### Risk 5: Nonce Conflicts from Concurrent Operations

**Impact:** Medium - Transaction failures requiring retry
**Likelihood:** Low - Single-threaded batch job prevents most conflicts
**Mitigation:**
- Fetch nonce immediately before transaction signing
- Implement nonce tracking and increment on each submission
- Detect nonce errors and retry with updated nonce
- Add concurrency lock to prevent parallel job execution

### Risk 6: Private Key Compromise

**Impact:** Critical - Unauthorized transactions and wallet drainage
**Likelihood:** Low - Proper secret management reduces risk
**Mitigation:**
- Store private key in secure environment variable or secrets manager
- Never log or expose private key in code or errors
- Use testnet wallet with limited funds
- Implement transaction monitoring for unauthorized activity
- Rotate keys periodically

### Risk 7: Database Transaction Failures

**Impact:** Medium - Consents not updated with blockchain data
**Likelihood:** Low - Database transactions are well-tested
**Mitigation:**
- Implement robust rollback on any database error
- Verify transaction atomicity in tests
- Monitor database connection health
- Implement retry logic for database operations
- Keep transaction scope minimal

### Risk 8: Incorrect Merkle Proof Generation

**Impact:** High - Consents cannot be verified on-chain
**Likelihood:** Low - MerkleTreeService already tested
**Mitigation:**
- Maintain existing MerkleTreeService without changes
- Add integration tests for proof verification
- Manually verify proofs in block explorer
- Implement proof validation in verification endpoint

### Risk 9: Transaction Timeout Without Confirmation

**Impact:** Medium - Uncertain transaction state
**Likelihood:** Medium - Network delays can cause timeouts
**Mitigation:**
- Increase timeout to 120 seconds (2 minutes)
- On timeout, do NOT mark as failed (may confirm later)
- Query transaction status on next job run
- Implement transaction status reconciliation job

### Risk 10: Backward Compatibility Breaking Changes

**Impact:** High - SDK and frontend may break
**Likelihood:** Low - Changes are backend-only
**Mitigation:**
- Maintain existing API response formats
- Keep mock mode functional for development
- No schema changes to database
- Test SDK integration after deployment
- Document any API behavior changes

## Out of Scope

- Migrating existing mock-anchored consents to real blockchain (only new consents use real chain)
- Dynamic gas price estimation based on network conditions (use fixed testnet values)
- Webhook notifications for anchoring failures (logging only)
- Multi-signature wallet support for transaction approval
- Custom RPC endpoint rotation or automatic failover
- Advanced transaction optimization (batching across multiple transactions)
- Mainnet deployment (testnet only for this phase)
- Local Midnight node infrastructure setup (use public RPC only)
- Smart contract deployment, upgrades, or modifications (contract already deployed)
- Zero-knowledge proof generation (contract handles this internally)
- Blockchain indexer integration for historical transaction queries
- Transaction fee optimization or gas price prediction
- Frontend UI changes or new dashboard features
- SDK modifications or new SDK methods
- Real-time transaction status websocket updates
- Cross-chain anchoring or multi-chain support

## Success Criteria

**Primary Success Metrics:**
- 100% of new consents anchored to real Midnight testnet blockchain
- Real transaction IDs visible and verifiable in block explorer
- Transaction confirmation time under 120 seconds for 95% of batches
- Zero data loss or corruption during blockchain integration
- Retry success rate above 80% for retryable errors

**Quality Metrics:**
- Zero critical bugs in first week of production
- Test coverage above 80% for blockchain service module
- All integration tests pass against real testnet
- Zero security vulnerabilities in private key handling
- Documentation complete and accurate

**Operational Metrics:**
- Wallet balance never drops below critical threshold
- RPC endpoint uptime above 99%
- No emergency rollbacks required
- On-call incidents related to blockchain < 2 per week
- Mean time to resolution for blockchain errors < 1 hour

**Business Metrics:**
- Compliance officers can verify consents in block explorer
- Data marketplace participants trust on-chain proofs
- Zero audit findings related to consent anchoring
- Customer confidence in blockchain verification increased
- Differentiation from competitors using mock or no blockchain
