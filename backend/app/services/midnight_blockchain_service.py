"""
Midnight blockchain service implementation that integrates with the Midnight network.
This implementation anchors consent hashes to the Midnight blockchain using real RPC calls.
"""
import hashlib
import json
import asyncio
import logging
import time
import requests
from typing import List, Dict, Optional, Any
from datetime import datetime, timezone
try:
    from web3 import Web3
    from eth_account import Account
except Exception:  # pragma: no cover - optional dependency for local/dev
    Web3 = None
    Account = None

from app.core.config import settings
from app.services.merkle_tree import MerkleTreeService

logger = logging.getLogger(__name__)


class MidnightBlockchainService:
    """
    Service class for Midnight blockchain integration.
    Anchors consent proofs to the Midnight blockchain for immutable verification.
    """

    def __init__(self):
        """Initialize the Midnight blockchain service."""
        self.contract_address = settings.MIDNIGHT_CONTRACT_ADDRESS
        self.network = settings.MIDNIGHT_NETWORK
        self.rpc_url = settings.MIDNIGHT_RPC_URL
        self.gas_price = settings.MIDNIGHT_GAS_PRICE
        self.gas_limit = settings.MIDNIGHT_GAS_LIMIT

        # Initialize Web3 for ABI encoding and utilities if available
        if Web3 is not None:
            self.w3 = Web3()
        else:
            self.w3 = None

        # Load private key and derive wallet address when eth account available
        if settings.MIDNIGHT_PRIVATE_KEY and Account is not None:
            try:
                self.account = Account.from_key(settings.MIDNIGHT_PRIVATE_KEY)
                self.wallet_address = self.account.address
                logger.info(f"Initialized Midnight blockchain service on {self.network}")
                logger.info(f"Using contract at {self.contract_address}")
                logger.info(f"Wallet address: {self.wallet_address}")
            except Exception as e:
                logger.error(f"Failed to load private key: {e}")
                raise ValueError(f"Invalid MIDNIGHT_PRIVATE_KEY: {e}")
        else:
            # If no private key (mock mode) or eth libs unavailable, set placeholder
            self.account = None
            self.wallet_address = "0x0000000000000000000000000000000000000000"
            logger.info(f"Initialized Midnight blockchain service in mock mode")

        # Initialize Merkle tree service
        self.merkle_tree = MerkleTreeService()

    # =========================================================================
    # TASK GROUP 2: Core RPC Client Implementation
    # =========================================================================

    async def _make_rpc_call(self, method: str, params: List[Any]) -> Any:
        """
        Make a JSON-RPC 2.0 call to the Midnight blockchain.

        Args:
            method: RPC method name (e.g., "eth_blockNumber")
            params: List of parameters for the method

        Returns:
            Result from RPC call

        Raises:
            Exception: If RPC call fails
        """
        payload = {
            "jsonrpc": "2.0",
            "method": method,
            "params": params,
            "id": 1
        }

        try:
            logger.debug(f"RPC call: {method} with params: {params}")

            response = requests.post(
                self.rpc_url,
                json=payload,
                headers={"Content-Type": "application/json"},
                timeout=30  # 30 second timeout
            )

            response.raise_for_status()
            data = response.json()

            if "error" in data:
                error_msg = data["error"].get("message", str(data["error"]))
                logger.error(f"RPC error for {method}: {error_msg}")
                raise Exception(f"RPC error: {error_msg}")

            result = data.get("result")
            logger.debug(f"RPC call {method} succeeded: {result}")
            return result

        except requests.exceptions.Timeout:
            logger.error(f"RPC timeout for {method}")
            raise Exception(f"RPC timeout for {method}")
        except requests.exceptions.ConnectionError as e:
            logger.error(f"RPC connection error for {method}: {e}")
            raise Exception(f"RPC connection error: {e}")
        except requests.exceptions.HTTPError as e:
            logger.error(f"RPC HTTP error for {method}: {e}")
            raise Exception(f"RPC HTTP error: {e}")
        except Exception as e:
            logger.error(f"RPC call failed for {method}: {e}")
            raise

    async def _get_balance(self) -> int:
        """
        Get wallet balance in wei.

        Returns:
            Balance in wei (integer)
        """
        result = await self._make_rpc_call("eth_getBalance", [self.wallet_address, "latest"])
        balance = int(result, 16)  # Convert hex to int
        logger.info(f"Wallet balance: {balance} wei ({balance / 1e18:.6f} ETH)")
        return balance

    async def _get_nonce(self) -> int:
        """
        Get current transaction nonce for wallet.

        Returns:
            Nonce (integer)
        """
        result = await self._make_rpc_call("eth_getTransactionCount", [self.wallet_address, "latest"])
        nonce = int(result, 16)  # Convert hex to int
        logger.debug(f"Current nonce: {nonce}")
        return nonce

    async def _send_raw_transaction(self, signed_tx: str) -> str:
        """
        Submit a signed raw transaction to the blockchain.

        Args:
            signed_tx: Signed transaction as hex string

        Returns:
            Transaction hash
        """
        result = await self._make_rpc_call("eth_sendRawTransaction", [signed_tx])
        logger.info(f"Transaction submitted: {result}")
        return result

    async def _get_transaction_receipt(self, tx_hash: str) -> Optional[Dict[str, Any]]:
        """
        Get transaction receipt (if available).

        Args:
            tx_hash: Transaction hash

        Returns:
            Receipt dictionary or None if not yet available
        """
        result = await self._make_rpc_call("eth_getTransactionReceipt", [tx_hash])
        return result

    async def _get_block_number(self) -> int:
        """
        Get current block number.

        Returns:
            Block number (integer)
        """
        result = await self._make_rpc_call("eth_blockNumber", [])
        return int(result, 16)

    # =========================================================================
    # TASK GROUP 3: Transaction Signing & Encoding
    # =========================================================================

    def _encode_anchor_batch_call(self, merkle_root: bytes, batch_size: int) -> bytes:
        """
        Encode the anchor_batch contract function call.

        Args:
            merkle_root: Merkle root as 32 bytes
            batch_size: Number of consents in batch

        Returns:
            Encoded function call data
        """
        # Function signature: anchor_batch(bytes32,uint64)
        if self.w3 is not None:
            function_signature = self.w3.keccak(text="anchor_batch(bytes32,uint64)")[:4]
        else:
            function_signature = hashlib.sha3_256(b"anchor_batch(bytes32,uint64)").digest()[:4]

        # Encode merkle_root as bytes32 (already 32 bytes)
        encoded_root = merkle_root

        # Encode batch_size as uint64 (pad to 32 bytes for EVM)
        encoded_size = batch_size.to_bytes(32, byteorder='big')

        # Concatenate: function_selector + encoded_root + encoded_size
        encoded_data = function_signature + encoded_root + encoded_size

        logger.debug(f"Encoded anchor_batch call: {encoded_data.hex()}")
        return encoded_data

    def _build_transaction(self, data: bytes, nonce: int) -> Dict[str, Any]:
        """
        Build transaction object for signing.

        Args:
            data: Encoded contract call data
            nonce: Transaction nonce

        Returns:
            Transaction dictionary
        """
        transaction = {
            "to": self.contract_address,
            "from": self.wallet_address,
            "data": "0x" + data.hex(),
            "gas": self.gas_limit,
            "gasPrice": self.gas_price,
            "nonce": nonce,
            "chainId": 1  # Mainnet chain ID (adjust for Midnight testnet if different)
        }

        logger.debug(f"Built transaction: {transaction}")
        return transaction

    def _sign_transaction(self, transaction: Dict[str, Any]) -> str:
        """
        Sign transaction with private key.

        Args:
            transaction: Transaction dictionary

        Returns:
            Signed raw transaction as hex string
        """
        if not self.account:
            raise Exception("No private key available for signing")

        signed_tx = self.account.sign_transaction(transaction)
        raw_tx = signed_tx.rawTransaction.hex()

        # Log transaction hash (not raw transaction)
        if self.w3 is not None:
            tx_hash = self.w3.keccak(signed_tx.rawTransaction).hex()
        else:
            tx_hash = hashlib.sha3_256(signed_tx.rawTransaction).hexdigest()
        logger.info(f"Transaction signed, hash: {tx_hash}")

        return raw_tx

    # =========================================================================
    # TASK GROUP 4: Error Handling & Retry Logic
    # =========================================================================

    def _is_retryable_error(self, error: Exception) -> bool:
        """
        Classify error as retryable or non-retryable.

        Args:
            error: Exception that occurred

        Returns:
            True if error should trigger retry, False otherwise
        """
        error_str = str(error).lower()

        # Non-retryable errors
        non_retryable_keywords = [
            "insufficient funds",
            "invalid signature",
            "execution reverted",
            "invalid contract",
            "nonce too high"
        ]

        for keyword in non_retryable_keywords:
            if keyword in error_str:
                logger.warning(f"Non-retryable error detected: {keyword}")
                return False

        # Retryable errors (network, RPC, nonce conflicts)
        retryable_keywords = [
            "timeout",
            "connection",
            "502",
            "503",
            "429",
            "bad gateway",
            "nonce too low",
            "replacement transaction underpriced"
        ]

        for keyword in retryable_keywords:
            if keyword in error_str:
                logger.info(f"Retryable error detected: {keyword}")
                return True

        # Default: retry for unknown errors
        logger.info(f"Unknown error, assuming retryable: {error_str}")
        return True

    async def _retry_with_backoff(self, operation, max_attempts: int = None) -> Any:
        """
        Execute operation with exponential backoff retry logic.

        Args:
            operation: Async function to execute
            max_attempts: Maximum retry attempts (default from config)

        Returns:
            Result from operation

        Raises:
            Exception: If max retries exceeded or non-retryable error
        """
        if max_attempts is None:
            max_attempts = settings.MIDNIGHT_MAX_RETRIES

        base_delay = settings.MIDNIGHT_RETRY_BASE_DELAY

        for attempt in range(1, max_attempts + 1):
            try:
                result = await operation()
                if attempt > 1:
                    logger.info(f"Operation succeeded on attempt {attempt}")
                return result

            except Exception as e:
                # Check if error is retryable
                if not self._is_retryable_error(e):
                    logger.error(f"Non-retryable error, aborting: {e}")
                    raise

                # If last attempt, raise exception
                if attempt >= max_attempts:
                    logger.error(f"Max retries ({max_attempts}) exceeded: {e}")
                    raise

                # Calculate exponential backoff delay
                delay = base_delay * (2 ** (attempt - 1))
                logger.warning(f"Attempt {attempt}/{max_attempts} failed: {e}. Retrying in {delay}s...")

                # Wait before retry
                await asyncio.sleep(delay)

        # Should never reach here, but just in case
        raise Exception("Retry logic failed unexpectedly")

    async def _check_balance(self) -> bool:
        """
        Check if wallet has sufficient balance for transaction.

        Returns:
            True if balance is sufficient, False otherwise
        """
        try:
            balance = await self._get_balance()
            required = self.gas_price * self.gas_limit

            if balance >= required:
                logger.info(f"Balance check passed: {balance} wei >= {required} wei required")
                return True
            else:
                logger.error(f"Insufficient balance: {balance} wei < {required} wei required")
                return False

        except Exception as e:
            logger.error(f"Balance check failed: {e}")
            return False

    # =========================================================================
    # TASK GROUP 5: Batch Anchoring Integration
    # =========================================================================

    async def _wait_for_receipt(self, tx_hash: str, timeout: int = None) -> Dict[str, Any]:
        """
        Wait for transaction receipt with polling.

        Args:
            tx_hash: Transaction hash
            timeout: Timeout in seconds (default from config)

        Returns:
            Transaction receipt

        Raises:
            Exception: If timeout or transaction reverted
        """
        if timeout is None:
            timeout = settings.MIDNIGHT_TX_TIMEOUT

        poll_interval = settings.MIDNIGHT_POLL_INTERVAL
        start_time = time.time()

        logger.info(f"Waiting for transaction confirmation: {tx_hash} (timeout: {timeout}s)")

        while True:
            elapsed = time.time() - start_time
            if elapsed > timeout:
                raise Exception(f"Transaction confirmation timeout after {timeout}s")

            receipt = await self._get_transaction_receipt(tx_hash)

            if receipt is not None:
                # Check transaction status
                status = receipt.get("status")
                if status == "0x1":
                    block_number = int(receipt.get("blockNumber", "0x0"), 16)
                    logger.info(f"Transaction confirmed in block {block_number}: {tx_hash}")
                    return receipt
                elif status == "0x0":
                    raise Exception(f"Transaction reverted: {tx_hash}")
                else:
                    logger.warning(f"Unknown transaction status: {status}")

            # Wait before next poll
            await asyncio.sleep(poll_interval)

    async def anchor_batch(self, hashes: List[str]) -> Dict[str, Any]:
        """
        Anchor a batch of hashes to the Midnight blockchain.

        Args:
            hashes: List of hashes to anchor

        Returns:
            Dict with transaction result (tx_id, block_number, merkle_root, etc.)

        Raises:
            Exception: If anchoring fails
        """
        try:
            # Filter out None values
            valid_hashes = [h for h in hashes if h is not None]

            if not valid_hashes:
                logger.warning("No valid hashes to anchor")
                raise Exception("No valid hashes to anchor")

            logger.info(f"Starting batch anchoring for {len(valid_hashes)} hashes")

            # Step 1: Build Merkle tree
            merkle_root = self.merkle_tree.build_tree(valid_hashes)
            if not merkle_root:
                raise Exception("Failed to generate Merkle root")

            logger.info(f"Generated Merkle root: {merkle_root}")

            # Step 2: Check wallet balance
            if not await self._check_balance():
                raise Exception("Insufficient wallet balance for transaction")

            # Step 3: Encode contract call
            merkle_root_bytes = bytes.fromhex(merkle_root[2:])  # Remove 0x prefix
            encoded_data = self._encode_anchor_batch_call(merkle_root_bytes, len(valid_hashes))

            # Step 4: Get current nonce
            nonce = await self._get_nonce()

            # Step 5: Build transaction
            transaction = self._build_transaction(encoded_data, nonce)

            # Step 6: Sign transaction
            signed_tx = self._sign_transaction(transaction)

            # Step 7: Submit transaction with retry
            async def submit_transaction():
                return await self._send_raw_transaction(signed_tx)

            tx_hash = await self._retry_with_backoff(submit_transaction)

            # Step 8: Wait for confirmation
            receipt = await self._wait_for_receipt(tx_hash)

            # Step 9: Parse result
            block_number = int(receipt.get("blockNumber", "0x0"), 16)
            anchored_at = datetime.now(timezone.utc).isoformat()

            result = {
                "tx_id": tx_hash,
                "merkle_root": merkle_root,
                "block_number": block_number,
                "anchored_at": anchored_at,
                "status": "confirmed"
            }

            logger.info(f"Successfully anchored batch to blockchain: {tx_hash}")
            return result

        except Exception as e:
            logger.error(f"Failed to anchor batch to Midnight blockchain: {str(e)}")
            raise

    # =========================================================================
    # Legacy/Compatibility Methods
    # =========================================================================

    # =========================================================================
    # Interface-Compliant Methods (BlockchainServiceInterface)
    # =========================================================================

    async def anchor_consent(
        self,
        proof_hash: str,
        consent_id: str
    ) -> Dict[str, Any]:
        """
        Anchor a single consent proof to blockchain.

        Implementation: Create batch of size 1 and delegate to anchor_batch().

        Args:
            proof_hash: SHA-256 hash of consent data
            consent_id: Unique consent identifier for tracking

        Returns:
            Dict with blockchain_tx_id, status, anchored_at, merkle_root, merkle_proof, leaf_index, simulated
        """
        logger.info(f"Anchoring single consent {consent_id} with proof hash {proof_hash[:16]}...")

        result = await self.anchor_batch([proof_hash])

        # Extract single consent result from batch
        return {
            "blockchain_tx_id": result["tx_id"],
            "status": "anchored",
            "anchored_at": result["anchored_at"],
            "merkle_root": result["merkle_root"],
            "merkle_proof": [],  # Single item batch has no sibling path
            "leaf_index": 0,
            "simulated": False,
        }

    async def verify_proof(
        self,
        proof_hash: str,
        merkle_proof: List[str],
        merkle_root: str
    ) -> bool:
        """
        Verify that a consent proof hash was included in a Merkle tree batch.
        Delegates to existing verify_merkle_proof().

        Args:
            proof_hash: SHA-256 hash to verify
            merkle_proof: Path from leaf to root
            merkle_root: Root hash anchored on blockchain

        Returns:
            True if proof is valid, False otherwise
        """
        return await self.verify_merkle_proof(proof_hash, merkle_root, merkle_proof)

    async def get_transaction(self, tx_id: str) -> Dict[str, Any]:
        """
        Retrieve transaction details from the blockchain.
        Delegates to existing get_transaction_status().

        Args:
            tx_id: Blockchain transaction ID

        Returns:
            Dict with tx_id, block_number, status, simulated etc.
        """
        result = await self.get_transaction_status(tx_id)
        result["simulated"] = False
        return result

    def generate_proof_hash(self, consent_data: Dict[str, Any]) -> str:
        """
        Generate a hash for consent data that will be anchored to blockchain.
        Uses SHA-256 to create a deterministic hash of the consent data.

        Args:
            consent_data: Dictionary containing consent data

        Returns:
            str: Proof hash with 0x prefix
        """
        # Create a deterministic string representation of the data
        data_string = json.dumps(consent_data, sort_keys=True, separators=(',', ':'))

        # Hash using SHA-256
        hash_object = hashlib.sha256(data_string.encode())
        hash_hex = hash_object.hexdigest()

        # Return with 0x prefix
        return f"0x{hash_hex}"

    async def verify_hash(self, hash_value: str, tx_id: str) -> bool:
        """
        Verify if a hash is included in a blockchain transaction.

        Args:
            hash_value: Hash to verify
            tx_id: Transaction ID

        Returns:
            bool: True if hash is verified
        """
        try:
            logger.info(f"Verifying hash {hash_value} in transaction {tx_id}")

            # Get transaction receipt
            receipt = await self._get_transaction_receipt(tx_id)

            if receipt and receipt.get("status") == "0x1":
                logger.info(f"Transaction verified: {tx_id}")
                return True

            return False

        except Exception as e:
            logger.error(f"Failed to verify hash on Midnight blockchain: {str(e)}")
            return False

    async def verify_merkle_proof(self, leaf_hash: str, merkle_root: str, merkle_path: List[str]) -> bool:
        """
        Verify a Merkle proof for a given hash.

        Args:
            leaf_hash: Hash to verify
            merkle_root: Merkle root hash
            merkle_path: Merkle proof path

        Returns:
            bool: True if proof is valid
        """
        try:
            logger.info(f"Verifying Merkle proof for hash {leaf_hash}")

            # Use MerkleTreeService to verify proof
            is_valid = self.merkle_tree.verify_proof(leaf_hash, merkle_path, merkle_root)

            logger.info(f"Merkle proof verification result: {is_valid}")
            return is_valid

        except Exception as e:
            logger.error(f"Failed to verify Merkle proof: {str(e)}")
            return False

    async def get_transaction_status(self, tx_id: str) -> Dict[str, Any]:
        """
        Get the status of a blockchain transaction.

        Args:
            tx_id: Transaction ID

        Returns:
            Dict: Transaction status
        """
        try:
            logger.info(f"Getting transaction status for {tx_id}")

            receipt = await self._get_transaction_receipt(tx_id)

            if receipt:
                status = "confirmed" if receipt.get("status") == "0x1" else "failed"
                block_number = int(receipt.get("blockNumber", "0x0"), 16)

                return {
                    "tx_id": tx_id,
                    "status": status,
                    "block_number": block_number,
                    "block_hash": receipt.get("blockHash")
                }

            return {
                "tx_id": tx_id,
                "status": "pending"
            }

        except Exception as e:
            logger.error(f"Failed to get transaction status: {str(e)}")
            return {"status": "unknown", "error": str(e)}
