# Spec Requirements: Midnight Blockchain Integration

## Initial Description

Replace the mock blockchain service with real Midnight blockchain integration to enable actual on-chain consent anchoring on testnet. The current implementation uses a mock blockchain service that generates fake transaction IDs. This feature will integrate with Midnight blockchain testnet to anchor consent hashes on-chain, handle transaction responses, errors, and retries, and enable end-to-end testing from SDK to backend to Midnight chain.

## Requirements Discussion

### Comprehensive Assumptions Provided by User

The user has provided the following comprehensive technical decisions and implementation approach:

**Q1: RPC Client Implementation**
**Answer:** Use direct HTTP JSON-RPC calls with Python `requests` library (no official Midnight Python SDK available for RPC communication)

**Q2: Smart Contract Address**
**Answer:** Use existing deployed contract at `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`

**Q3: RPC Provider**
**Answer:** Use Ankr public RPC endpoint for Midnight testnet

**Q4: Transaction Flow**
**Answer:** Standard flow - call contract method, sign with private key, wait for confirmation, return real TX ID

**Q5: Fee Handling Strategy**
**Answer:** Check balance before transactions, fail gracefully with clear error if insufficient funds

**Q6: Infrastructure Requirements**
**Answer:** Use public RPC endpoints (no local node infrastructure needed for testnet)

**Q7: Error Handling Approach**
**Answer:** Exponential backoff with max 5 retries, mark as "anchor_failed" after exhaustion

**Q8: Batch Strategy**
**Answer:** Use Merkle root anchoring with `anchor_batch()` for efficiency (multiple consents per transaction)

**Q9: Testing Strategy**
**Answer:** Both unit tests (mocked) and integration tests (real testnet)

**Q10: Migration Strategy**
**Answer:** Out of scope - only new consents use real blockchain

**Q11: Gas Handling**
**Answer:** Use fixed gas price/limit for testnet transactions

**Q12: Error Notifications**
**Answer:** Log errors and update consent status, no webhooks initially

### Implementation Approach

**Core Strategy:**
- Replace mock blockchain service with real RPC calls
- Maintain existing batch anchoring job structure (runs every 15 minutes)
- Use Merkle tree for efficient batch anchoring (one transaction per batch)
- Implement comprehensive error handling and retry logic
- Add detailed logging for debugging blockchain operations
- Ensure no breaking changes to existing API contracts

**Key Technical Components:**
- Web3/RPC interaction patterns (signing, sending, confirming transactions)
- ABI encoding for contract method calls
- Transaction receipt parsing
- Block confirmation waiting logic
- Gas estimation and fee calculation
- Wallet balance checking

### Existing Code to Reference

**Similar Features Identified:**

- **Mock Blockchain Service:** `backend/app/services/mock_blockchain_service.py` - Current mock implementation that needs to be replaced with real RPC calls
- **Blockchain Service Facade:** `backend/app/services/blockchain_service.py` - Factory pattern that switches between mock and real implementation based on `USE_MOCK_BLOCKCHAIN` setting
- **Midnight Blockchain Service (Stub):** `backend/app/services/midnight_blockchain_service.py` - Partially implemented service that currently returns mock data, needs real RPC integration
- **Merkle Tree Service:** `backend/app/services/merkle_tree.py` - Working implementation for batch processing, can be reused as-is
- **Anchoring Job:** `backend/app/services/anchoring_job.py` - Scheduled job that runs every 15 minutes, no changes needed to job structure
- **Smart Contract:** `contracts/consent_anchor.compact` - Deployed contract with `anchor_batch()` method that accepts merkle root and batch size
- **Configuration:** `backend/app/core/config.py` - Already has MIDNIGHT_* settings defined

**Backend Logic to Reference:**
- Batch anchoring flow in `blockchain_service.anchor_pending_consents()`
- Merkle tree generation and proof creation
- Database transaction handling with rollback on failure
- APScheduler integration for background jobs

### Follow-up Questions
None - user provided comprehensive technical decisions.

## Visual Assets

### Files Provided:
No visual assets provided.

### Visual Insights:
N/A

## Requirements Summary

### Functional Requirements

**Core Blockchain Integration:**
- Connect to Midnight testnet via Ankr public RPC endpoint using HTTP JSON-RPC
- Sign transactions using private key from environment variable
- Call deployed smart contract at `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`
- Invoke `anchor_batch(merkle_root, batch_size)` contract method with ABI encoding
- Wait for transaction confirmation and return real blockchain TX ID
- Parse transaction receipt for block number, timestamp, and confirmation status

**Batch Anchoring with Merkle Trees:**
- Collect pending consents (status = "pending_anchor") in batches
- Generate Merkle root from consent proof hashes using existing MerkleTreeService
- Submit single transaction per batch containing Merkle root
- Update all consents in batch with same TX ID and unique Merkle proofs
- Mark consents as "anchored" with blockchain_tx_id and anchored_at timestamp

**Error Handling and Retries:**
- Check wallet balance before transaction submission
- Fail gracefully with clear error message if insufficient funds
- Implement exponential backoff retry logic (max 5 attempts)
- Wait intervals: 1s, 2s, 4s, 8s, 16s between retries
- Mark consents as "anchor_failed" status after retry exhaustion
- Log all blockchain errors with transaction context for debugging
- Handle RPC errors: network timeouts, invalid responses, rate limiting
- Handle blockchain errors: nonce conflicts, gas estimation failures

**Transaction Management:**
- Use fixed gas price and gas limit for testnet (no dynamic estimation initially)
- Implement nonce management to prevent transaction conflicts
- Wait for transaction receipt with configurable timeout (default: 120 seconds)
- Require minimum confirmations before marking as successful (configurable, default: 1)
- Store transaction hash, block number, and timestamp in database

**Verification and Proof Generation:**
- Generate Merkle proof for each consent in batch
- Store proof path in consent.merkle_path as JSON array
- Provide verification method that validates Merkle proof against on-chain root
- Support public verification via proof URL (existing feature, no changes needed)

**Configuration and Environment:**
- Read Midnight network settings from environment variables
- Support testnet configuration (RPC URL, contract address, private key)
- Add validation for required environment variables on startup
- Document all required environment variables in .env.example

**Logging and Observability:**
- Log transaction submission with hash and batch size
- Log transaction confirmation with block number
- Log retry attempts with error messages
- Log final success/failure status for each batch
- Include transaction hash in all log messages for traceability

### Reusability Opportunities

**Components to Reuse Directly:**
- `MerkleTreeService` - Working implementation for building trees and generating proofs
- `AnchoringJob` - Scheduler and job runner, only needs to use updated blockchain service
- `BlockchainService` facade - Factory pattern already supports switching between mock and real
- Existing database models and status enum values
- Contract ABI and method signatures from deployed smart contract
- Error handling patterns from existing FastAPI endpoints

**Backend Patterns to Follow:**
- Database session management with context managers
- Async/await patterns for I/O operations
- Logging with structured context (logger.info, logger.error)
- Configuration via Pydantic Settings
- Exception handling with try/except and database rollback
- JSON serialization for complex data types (Merkle proofs)

**Testing Patterns to Model:**
- Pytest fixtures for database and blockchain client setup
- Mocked vs. integration tests separation
- httpx TestClient for endpoint testing
- Async test support with pytest-asyncio

### Scope Boundaries

**In Scope:**
- Replace mock blockchain service with real Midnight RPC integration
- Implement transaction signing, submission, and confirmation waiting
- Add comprehensive error handling with exponential backoff retries
- Support batch anchoring via smart contract's `anchor_batch()` method
- Update existing consents with real blockchain TX IDs and Merkle proofs
- Add detailed logging for all blockchain operations
- Create both unit tests (mocked RPC) and integration tests (real testnet)
- Document environment variables and configuration requirements
- Validate sufficient wallet balance before transactions
- Handle common blockchain errors (insufficient funds, network issues, nonce conflicts)

**Out of Scope:**
- Migrating existing mock-anchored consents to real blockchain (only new consents use real chain)
- Dynamic gas price estimation (use fixed values for testnet)
- Webhook notifications for anchoring failures (log only)
- Multi-signature wallet support
- Custom RPC endpoint rotation or failover
- Advanced transaction optimization (batching across multiple transactions)
- Mainnet deployment (testnet only for this phase)
- Local Midnight node setup (use public RPC only)
- Smart contract deployment or upgrades (contract already deployed)
- Zero-knowledge proof generation (contract handles this)
- Indexer integration for historical transaction queries

### Technical Considerations

**RPC Integration:**
- Use Python `requests` library for HTTP JSON-RPC calls (no official Midnight Python SDK)
- Implement standard JSON-RPC 2.0 request/response format
- Method calls: eth_sendRawTransaction, eth_getTransactionReceipt, eth_blockNumber, eth_getBalance
- Handle JSON-RPC error responses and HTTP status codes
- Set reasonable timeout for RPC calls (default: 30 seconds)

**Transaction Signing:**
- Use eth-account library (already in requirements.txt) for transaction signing
- Load private key from MIDNIGHT_PRIVATE_KEY environment variable
- Derive public address from private key for balance checks
- Sign raw transaction data before submission
- Never log or expose private key in error messages

**ABI Encoding:**
- Use web3.py (already in requirements.txt) for ABI encoding/decoding
- Encode `anchor_batch(bytes32 merkleRoot, uint64 batchSize)` method call
- Contract address: `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`
- Function signature: `anchor_batch(bytes32,uint64)`
- Encode Merkle root as bytes32 (32-byte hex string)
- Encode batch size as uint64

**Gas Configuration:**
- Fixed gas price: 20 gwei (configurable via MIDNIGHT_GAS_PRICE env var)
- Fixed gas limit: 100,000 (configurable via MIDNIGHT_GAS_LIMIT env var)
- Calculate total transaction cost: gasPrice * gasLimit
- Check wallet balance covers transaction cost before submission

**Confirmation Strategy:**
- Wait for transaction receipt after submission
- Poll eth_getTransactionReceipt every 2 seconds
- Timeout after 120 seconds (configurable via MIDNIGHT_TX_TIMEOUT env var)
- Require minimum 1 confirmation (transaction included in block)
- Mark as failed if transaction reverted (receipt.status = 0)

**Database Updates:**
- Use existing ConsentRecord model (no schema changes needed)
- Update fields: status, blockchain_tx_id, merkle_path, anchored_at
- Status transitions: "pending_anchor" → "anchored" (success) or "anchor_failed" (failure)
- Store Merkle proof as JSON string in merkle_path field
- Use database transactions with rollback on failure

**Backward Compatibility:**
- Maintain existing API endpoints and response formats
- No changes to SDK or frontend (purely backend update)
- Support USE_MOCK_BLOCKCHAIN flag to toggle between mock and real
- Existing proof verification URLs continue to work
- No migration required for historical mock-anchored consents

**Environment Variables Required:**
- MIDNIGHT_RPC_URL - Ankr public RPC endpoint (e.g., https://rpc.ankr.com/midnight_testnet)
- MIDNIGHT_PRIVATE_KEY - Private key for transaction signing (hex string with 0x prefix)
- MIDNIGHT_CONTRACT_ADDRESS - Already set to `0xdb7cac57b9c8dae8525216ce019347bfe71784a3`
- MIDNIGHT_NETWORK - Set to "testnet"
- USE_MOCK_BLOCKCHAIN - Set to "false" to use real blockchain
- MIDNIGHT_GAS_PRICE - Optional, default 20 gwei
- MIDNIGHT_GAS_LIMIT - Optional, default 100,000
- MIDNIGHT_TX_TIMEOUT - Optional, default 120 seconds
- MIDNIGHT_MIN_CONFIRMATIONS - Optional, default 1

**Testing Strategy:**
- Unit tests with mocked RPC responses (mock requests.post)
- Test error handling: insufficient funds, network timeout, reverted transaction
- Test retry logic: exponential backoff, max attempts
- Test Merkle proof generation and storage
- Integration tests with real Midnight testnet (requires funded wallet)
- Test end-to-end flow: record consent → batch job runs → verify on-chain
- Test concurrent batch anchoring prevention

**Performance Targets:**
- Batch anchoring completes within 5 minutes (p95)
- RPC call timeout: 30 seconds
- Transaction confirmation timeout: 120 seconds
- Batch size: 100 consents per transaction (consistent with existing limit)
- Retry backoff max delay: 16 seconds

**Security Considerations:**
- Never log private key in any logs or error messages
- Validate all RPC responses before processing
- Sanitize user input before encoding in transactions
- Use environment variables for sensitive configuration
- Validate contract address format before submission
- Check transaction receipt status before marking as successful

**Monitoring and Debugging:**
- Log every RPC call with method name and parameters (excluding private key)
- Log transaction hash immediately after submission
- Log retry attempts with error details
- Log final batch result (success/failure, count, TX ID)
- Include consent IDs in batch logs for traceability
- Add transaction hash to database for manual verification via block explorer

**Contract Integration:**
- Contract already deployed at specified address
- Method: `anchor_batch(bytes32 merkleRoot, uint64 batchSize)`
- Returns: transaction hash (string)
- Emits: `BatchAnchored` event with company, root, batch_size, timestamp
- No contract deployment or compilation needed
- Reference contract code in `contracts/consent_anchor.compact` for understanding

**Alignment with Product Mission:**
- Enables blockchain-verified consent proofs (core value proposition)
- Provides cryptographic proof that consents cannot be backdated or tampered
- Creates immutable audit trail for regulatory compliance
- Supports data marketplace verification with on-chain proof
- Maintains sub-10-minute integration time (no SDK/frontend changes)
- Delivers on promise of "blockchain-anchored immutable proof" differentiator

**Alignment with Roadmap:**
- This is roadmap item #11: "Midnight Blockchain Integration"
- Roadmap noted "XL" complexity due to full node infrastructure requirement
- User decision to use public RPC reduces complexity from XL to L/M
- Mock blockchain integration (item #6) already complete and working
- Dashboard and API features (#7-10) already support blockchain TX display
- This enables production readiness milestone (#12)

**Tech Stack Alignment:**
- Uses Python 3.11+ with FastAPI (consistent with backend stack)
- Uses web3.py and eth-account (already in requirements.txt)
- Uses requests library (already in requirements.txt)
- Maintains SQLAlchemy models and Alembic migrations approach
- Follows async/await patterns (consistent with FastAPI)
- Uses APScheduler for background jobs (consistent with existing anchoring job)
- Maintains pytest testing approach with fixtures

**Standards Compliance:**
- Follow error handling patterns per `agent-os/standards/global/error-handling.md`
- Follow coding style per `agent-os/standards/global/coding-style.md`
- Follow commenting guidelines per `agent-os/standards/global/commenting.md`
- Follow backend API patterns per `agent-os/standards/backend/api.md`
- Follow validation patterns per `agent-os/standards/global/validation.md`
- Write tests per `agent-os/standards/testing/test-writing.md`
