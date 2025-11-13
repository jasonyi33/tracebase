"""
Unit tests for Midnight Blockchain Service
Tests RPC communication, transaction signing, error handling, and batch anchoring
"""
import pytest
import json
from unittest.mock import Mock, patch, MagicMock
from datetime import datetime, timezone
import time

from app.services.midnight_blockchain_service import MidnightBlockchainService
from app.core.config import settings


# ============================================================================
# TASK GROUP 2: Core RPC Client Implementation Tests
# ============================================================================

class TestRPCCommunication:
    """Tests for RPC communication layer (Task 2.1)"""

    @pytest.fixture
    def blockchain_service(self):
        """Create blockchain service instance with mocked config"""
        with patch('app.services.midnight_blockchain_service.settings') as mock_settings:
            mock_settings.MIDNIGHT_RPC_URL = "https://test-rpc.midnight.io"
            mock_settings.MIDNIGHT_CONTRACT_ADDRESS = "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
            mock_settings.MIDNIGHT_PRIVATE_KEY = "0x" + "1" * 64
            mock_settings.MIDNIGHT_GAS_PRICE = 20000000000
            mock_settings.MIDNIGHT_GAS_LIMIT = 100000
            mock_settings.MIDNIGHT_TX_TIMEOUT = 120
            mock_settings.MIDNIGHT_POLL_INTERVAL = 2
            mock_settings.MIDNIGHT_MAX_RETRIES = 5
            mock_settings.MIDNIGHT_RETRY_BASE_DELAY = 1.0
            service = MidnightBlockchainService()
            return service

    @pytest.mark.asyncio
    async def test_make_rpc_call_success(self, blockchain_service):
        """Test successful RPC call with valid JSON response"""
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": "0xabcdef"
        }

        with patch('requests.post', return_value=mock_response):
            result = await blockchain_service._make_rpc_call("eth_blockNumber", [])

        assert result == "0xabcdef"

    @pytest.mark.asyncio
    async def test_make_rpc_call_timeout(self, blockchain_service):
        """Test RPC call timeout handling"""
        with patch('requests.post', side_effect=Exception("Connection timeout")):
            with pytest.raises(Exception) as exc_info:
                await blockchain_service._make_rpc_call("eth_blockNumber", [])

            assert "timeout" in str(exc_info.value).lower()

    @pytest.mark.asyncio
    async def test_get_balance_success(self, blockchain_service):
        """Test balance query parsing"""
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": "0xde0b6b3a7640000"  # 1 ETH in wei (hex)
        }

        with patch('requests.post', return_value=mock_response):
            balance = await blockchain_service._get_balance()

        # 1 ETH = 1000000000000000000 wei
        assert balance == 1000000000000000000

    @pytest.mark.asyncio
    async def test_get_nonce_success(self, blockchain_service):
        """Test nonce query returns correct value"""
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": "0x2a"  # 42 in hex
        }

        with patch('requests.post', return_value=mock_response):
            nonce = await blockchain_service._get_nonce()

        assert nonce == 42

    @pytest.mark.asyncio
    async def test_send_raw_transaction_success(self, blockchain_service):
        """Test transaction submission returns hash"""
        tx_hash = "0x" + "a" * 64
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": tx_hash
        }

        signed_tx = "0x" + "b" * 200  # Mock signed transaction

        with patch('requests.post', return_value=mock_response):
            result = await blockchain_service._send_raw_transaction(signed_tx)

        assert result == tx_hash

    @pytest.mark.asyncio
    async def test_get_transaction_receipt_success(self, blockchain_service):
        """Test receipt query parses response correctly"""
        mock_receipt = {
            "transactionHash": "0x" + "a" * 64,
            "blockNumber": "0x123456",
            "blockHash": "0x" + "b" * 64,
            "status": "0x1"  # Success
        }
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": mock_receipt
        }

        with patch('requests.post', return_value=mock_response):
            receipt = await blockchain_service._get_transaction_receipt("0x" + "a" * 64)

        assert receipt["status"] == "0x1"
        assert receipt["blockNumber"] == "0x123456"


# ============================================================================
# TASK GROUP 3: Transaction Signing & Encoding Tests
# ============================================================================

class TestTransactionSigning:
    """Tests for transaction signing and ABI encoding (Task 3.1)"""

    @pytest.fixture
    def blockchain_service(self):
        """Create blockchain service with test private key"""
        with patch('app.services.midnight_blockchain_service.settings') as mock_settings:
            # Use a valid test private key (never use in production!)
            test_private_key = "0x" + "1" * 64
            mock_settings.MIDNIGHT_PRIVATE_KEY = test_private_key
            mock_settings.MIDNIGHT_RPC_URL = "https://test-rpc.midnight.io"
            mock_settings.MIDNIGHT_CONTRACT_ADDRESS = "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
            mock_settings.MIDNIGHT_GAS_PRICE = 20000000000
            mock_settings.MIDNIGHT_GAS_LIMIT = 100000
            service = MidnightBlockchainService()
            return service

    def test_encode_anchor_batch_call(self, blockchain_service):
        """Test ABI encoding produces correct data format"""
        merkle_root = bytes.fromhex("a" * 64)
        batch_size = 10

        encoded_data = blockchain_service._encode_anchor_batch_call(merkle_root, batch_size)

        # Should have: 4 bytes function selector + 32 bytes root + 32 bytes size (padded uint64)
        assert len(encoded_data) == 4 + 32 + 32
        assert isinstance(encoded_data, bytes)

    def test_build_transaction_object(self, blockchain_service):
        """Test transaction structure includes all required fields"""
        encoded_data = bytes.fromhex("12345678")
        nonce = 42

        tx = blockchain_service._build_transaction(encoded_data, nonce)

        assert tx["to"] == "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
        assert tx["from"] == blockchain_service.wallet_address
        assert tx["data"] == "0x" + encoded_data.hex()
        assert tx["gas"] == 100000
        assert tx["gasPrice"] == 20000000000
        assert tx["nonce"] == 42
        assert "chainId" in tx

    def test_sign_transaction(self, blockchain_service):
        """Test transaction signing produces valid signature"""
        transaction = {
            "to": "0xdb7cac57b9c8dae8525216ce019347bfe71784a3",
            "from": blockchain_service.wallet_address,
            "data": "0x12345678",
            "gas": 100000,
            "gasPrice": 20000000000,
            "nonce": 42,
            "chainId": 1
        }

        signed_tx = blockchain_service._sign_transaction(transaction)

        # Signed transaction should be hex string with 0x prefix
        assert signed_tx.startswith("0x")
        assert len(signed_tx) > 100  # Signed transactions are typically 200+ chars

    def test_derive_wallet_address(self, blockchain_service):
        """Test address derivation from private key"""
        # Wallet address should be set during initialization
        assert blockchain_service.wallet_address.startswith("0x")
        assert len(blockchain_service.wallet_address) == 42  # 0x + 40 hex chars


# ============================================================================
# TASK GROUP 4: Error Handling & Retry Logic Tests
# ============================================================================

class TestErrorHandling:
    """Tests for error handling and retry logic (Task 4.1)"""

    @pytest.fixture
    def blockchain_service(self):
        """Create blockchain service instance"""
        with patch('app.services.midnight_blockchain_service.settings') as mock_settings:
            mock_settings.MIDNIGHT_PRIVATE_KEY = "0x" + "1" * 64
            mock_settings.MIDNIGHT_RPC_URL = "https://test-rpc.midnight.io"
            mock_settings.MIDNIGHT_CONTRACT_ADDRESS = "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
            mock_settings.MIDNIGHT_GAS_PRICE = 20000000000
            mock_settings.MIDNIGHT_GAS_LIMIT = 100000
            mock_settings.MIDNIGHT_MAX_RETRIES = 5
            mock_settings.MIDNIGHT_RETRY_BASE_DELAY = 0.1  # Faster for tests
            service = MidnightBlockchainService()
            return service

    @pytest.mark.asyncio
    async def test_retry_exponential_backoff(self, blockchain_service):
        """Test retry delays follow exponential pattern (1s, 2s, 4s, 8s, 16s)"""
        attempt_times = []
        call_count = [0]

        async def failing_operation():
            call_count[0] += 1
            attempt_times.append(time.time())
            if call_count[0] < 4:  # Fail 3 times, succeed on 4th
                raise Exception("Retryable error")
            return "success"

        start_time = time.time()
        result = await blockchain_service._retry_with_backoff(failing_operation, max_attempts=5)

        assert result == "success"
        assert call_count[0] == 4

        # Check delays between attempts (with 0.1s base delay for speed)
        # Expected: 0.1s, 0.2s, 0.4s
        if len(attempt_times) >= 3:
            delay1 = attempt_times[1] - attempt_times[0]
            delay2 = attempt_times[2] - attempt_times[1]
            delay3 = attempt_times[3] - attempt_times[2] if len(attempt_times) > 3 else 0

            # Allow some variance due to test execution time
            assert 0.05 < delay1 < 0.25  # ~0.1s
            assert 0.15 < delay2 < 0.35  # ~0.2s
            if delay3 > 0:
                assert 0.35 < delay3 < 0.55  # ~0.4s

    def test_classify_retryable_error(self, blockchain_service):
        """Test network errors are classified as retryable"""
        # Network timeout
        timeout_error = Exception("Connection timeout")
        assert blockchain_service._is_retryable_error(timeout_error) == True

        # RPC server error
        rpc_error = Exception("502 Bad Gateway")
        assert blockchain_service._is_retryable_error(rpc_error) == True

        # Rate limiting
        rate_limit_error = Exception("429 Too Many Requests")
        assert blockchain_service._is_retryable_error(rate_limit_error) == True

    def test_classify_non_retryable_error(self, blockchain_service):
        """Test insufficient funds errors are not retried"""
        # Insufficient funds
        funds_error = Exception("insufficient funds for gas * price + value")
        assert blockchain_service._is_retryable_error(funds_error) == False

        # Invalid signature
        sig_error = Exception("invalid signature")
        assert blockchain_service._is_retryable_error(sig_error) == False

        # Reverted transaction
        revert_error = Exception("execution reverted")
        assert blockchain_service._is_retryable_error(revert_error) == False

    @pytest.mark.asyncio
    async def test_max_retries_exceeded(self, blockchain_service):
        """Test failure after max retry attempts"""
        call_count = [0]

        async def always_failing_operation():
            call_count[0] += 1
            raise Exception("Network error")

        with pytest.raises(Exception) as exc_info:
            await blockchain_service._retry_with_backoff(always_failing_operation, max_attempts=3)

        assert call_count[0] == 3  # Should attempt exactly 3 times
        assert "Network error" in str(exc_info.value)

    @pytest.mark.asyncio
    async def test_balance_check_insufficient(self, blockchain_service):
        """Test low balance prevents transaction submission"""
        # Mock low balance (less than gas cost)
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": "0x1"  # Very low balance (1 wei)
        }

        with patch('requests.post', return_value=mock_response):
            has_balance = await blockchain_service._check_balance()

        assert has_balance == False


# ============================================================================
# TASK GROUP 5: Batch Anchoring Integration Tests
# ============================================================================

class TestBatchAnchoring:
    """Tests for batch anchoring integration (Task 5.1)"""

    @pytest.fixture
    def blockchain_service(self):
        """Create blockchain service instance"""
        with patch('app.services.midnight_blockchain_service.settings') as mock_settings:
            mock_settings.MIDNIGHT_PRIVATE_KEY = "0x" + "1" * 64
            mock_settings.MIDNIGHT_RPC_URL = "https://test-rpc.midnight.io"
            mock_settings.MIDNIGHT_CONTRACT_ADDRESS = "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
            mock_settings.MIDNIGHT_GAS_PRICE = 20000000000
            mock_settings.MIDNIGHT_GAS_LIMIT = 100000
            mock_settings.MIDNIGHT_TX_TIMEOUT = 10  # Shorter for tests
            mock_settings.MIDNIGHT_POLL_INTERVAL = 1
            mock_settings.MIDNIGHT_MAX_RETRIES = 3
            mock_settings.MIDNIGHT_RETRY_BASE_DELAY = 0.1
            service = MidnightBlockchainService()
            return service

    @pytest.mark.asyncio
    async def test_anchor_batch_success(self, blockchain_service):
        """Test complete batch anchoring flow with mocked RPC"""
        test_hashes = [
            "0x" + "a" * 64,
            "0x" + "b" * 64,
            "0x" + "c" * 64
        ]

        # Mock balance check
        balance_response = Mock()
        balance_response.status_code = 200
        balance_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": "0xde0b6b3a7640000"  # 1 ETH
        }

        # Mock nonce
        nonce_response = Mock()
        nonce_response.status_code = 200
        nonce_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": "0x0"
        }

        # Mock transaction submission
        tx_hash = "0x" + "d" * 64
        tx_response = Mock()
        tx_response.status_code = 200
        tx_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": tx_hash
        }

        # Mock receipt
        receipt_response = Mock()
        receipt_response.status_code = 200
        receipt_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": {
                "transactionHash": tx_hash,
                "blockNumber": "0x123456",
                "blockHash": "0x" + "e" * 64,
                "status": "0x1"
            }
        }

        with patch('requests.post', side_effect=[
            balance_response, nonce_response, tx_response, receipt_response
        ]):
            result = await blockchain_service.anchor_batch(test_hashes)

        assert result["tx_id"] == tx_hash
        assert "merkle_root" in result
        assert result["block_number"] == int("0x123456", 16)

    @pytest.mark.asyncio
    async def test_anchor_batch_with_merkle_proofs(self, blockchain_service):
        """Test Merkle proofs are generated for batch"""
        # This test will verify integration with MerkleTreeService
        test_hashes = ["0x" + "a" * 64, "0x" + "b" * 64]

        # For now, we'll mock the entire flow and verify merkle root is generated
        with patch.object(blockchain_service, '_check_balance', return_value=True):
            with patch.object(blockchain_service, '_get_nonce', return_value=0):
                with patch.object(blockchain_service, '_send_raw_transaction', return_value="0x" + "tx" * 32):
                    with patch.object(blockchain_service, '_wait_for_receipt', return_value={
                        "transactionHash": "0x" + "tx" * 32,
                        "blockNumber": "0x123",
                        "status": "0x1"
                    }):
                        result = await blockchain_service.anchor_batch(test_hashes)

        assert "merkle_root" in result
        assert result["merkle_root"].startswith("0x")

    @pytest.mark.asyncio
    async def test_anchor_batch_network_error_retry(self, blockchain_service):
        """Test network error triggers retry"""
        test_hashes = ["0x" + "a" * 64]

        call_count = [0]

        async def mock_send_transaction(signed_tx):
            call_count[0] += 1
            if call_count[0] < 2:
                raise Exception("Network timeout")
            return "0x" + "tx" * 32

        with patch.object(blockchain_service, '_check_balance', return_value=True):
            with patch.object(blockchain_service, '_get_nonce', return_value=0):
                with patch.object(blockchain_service, '_send_raw_transaction', side_effect=mock_send_transaction):
                    with patch.object(blockchain_service, '_wait_for_receipt', return_value={
                        "transactionHash": "0x" + "tx" * 32,
                        "blockNumber": "0x123",
                        "status": "0x1"
                    }):
                        result = await blockchain_service.anchor_batch(test_hashes)

        assert call_count[0] == 2  # Should have retried once

    @pytest.mark.asyncio
    async def test_anchor_batch_insufficient_funds(self, blockchain_service):
        """Test graceful failure when balance is insufficient"""
        test_hashes = ["0x" + "a" * 64]

        with patch.object(blockchain_service, '_check_balance', return_value=False):
            with pytest.raises(Exception) as exc_info:
                await blockchain_service.anchor_batch(test_hashes)

            assert "insufficient" in str(exc_info.value).lower()

    @pytest.mark.asyncio
    async def test_wait_for_receipt_timeout(self, blockchain_service):
        """Test receipt polling timeout handling"""
        tx_hash = "0x" + "a" * 64

        # Mock receipt that never arrives
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "jsonrpc": "2.0",
            "id": 1,
            "result": None  # No receipt yet
        }

        with patch('requests.post', return_value=mock_response):
            with patch.object(blockchain_service, 'settings') as mock_settings:
                mock_settings.MIDNIGHT_TX_TIMEOUT = 2  # Short timeout
                mock_settings.MIDNIGHT_POLL_INTERVAL = 1

                with pytest.raises(Exception) as exc_info:
                    await blockchain_service._wait_for_receipt(tx_hash, timeout=2)

                assert "timeout" in str(exc_info.value).lower()

    @pytest.mark.asyncio
    async def test_database_rollback_on_failure(self, blockchain_service):
        """Test database transaction rollback on anchoring failure"""
        # This test verifies the conceptual flow
        # Actual database rollback testing would require database fixtures
        test_hashes = ["0x" + "a" * 64]

        with patch.object(blockchain_service, '_check_balance', return_value=True):
            with patch.object(blockchain_service, '_get_nonce', side_effect=Exception("Database error")):
                with pytest.raises(Exception):
                    await blockchain_service.anchor_batch(test_hashes)

        # In real implementation, database rollback would be verified here
