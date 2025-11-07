# Raw Idea: Midnight Blockchain Integration

**Date:** 2025-10-29
**Priority:** HIGH - Core feature for blockchain-verified consent management

## Feature Description

Replace the mock blockchain service with real Midnight blockchain integration to enable actual on-chain consent anchoring on testnet.

## Problem

- Current implementation uses mock blockchain service that generates fake transaction IDs
- No actual blockchain verification or immutability
- Cannot provide real cryptographic proof of consent

## Solution

Integrate with Midnight blockchain testnet to:
1. Set up connection to Midnight testnet via RPC (e.g., Ankr)
2. Replace mock blockchain logic with real Midnight integration in FastAPI backend
3. Implement functionality to anchor consent hashes on-chain
4. Handle transaction responses, errors, and retries
5. Test end-to-end: SDK → backend → Midnight chain

## Scope - Developer A (Backend & Blockchain Integration)

### 1. Midnight Testnet Connection
- Configure RPC endpoint (Ankr or direct Midnight RPC)
- Obtain test credentials and tokens
- Set up wallet/account for signing transactions
- Use standard JSON-RPC methods for blockchain calls

### 2. Backend Integration
- Replace `MockBlockchainService` with `MidnightBlockchainService`
- Implement consent hash anchoring on Midnight
- Store transaction IDs, block numbers, timestamps
- Update batch anchoring job to use real blockchain

### 3. Configuration & Environment
- Add Midnight network config (RPC URL, credentials, API keys)
- Handle test tokens and transaction fees
- Configure retry logic and error handling
- Set up logging for blockchain operations

### 4. Error Handling & Resilience
- Transaction retry on failure (exponential backoff)
- Network error handling
- Insufficient funds detection
- Transaction confirmation waiting

### 5. End-to-End Testing
- Create consent via SDK
- Verify backend anchors to Midnight
- Confirm transaction on-chain (TX ID, timestamp)
- Validate Merkle proof generation works with real blockchain

## Affected Files

- `backend/app/services/midnight_blockchain_service.py` (new or update)
- `backend/app/services/blockchain_service.py` (update facade)
- `backend/app/services/anchoring_job.py` (update to use real service)
- `backend/app/core/config.py` (add Midnight config)
- `backend/.env.example` (add Midnight environment variables)
- `backend/requirements.txt` (add any Midnight SDK dependencies)

## Key Requirements

- Must work on Midnight testnet (not mainnet)
- Must generate real transaction IDs and block numbers
- Must maintain existing API contracts (no breaking changes)
- Must handle blockchain failures gracefully
- Should support batch anchoring via Merkle trees
- Must provide verifiable on-chain proof

## Deliverable

A functioning backend module that records consents on actual Midnight blockchain testnet, validated by at least one successful on-chain transaction with verifiable TX ID.
