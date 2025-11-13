"""
Unit tests for rate limiting functionality
Tests the rate limit configuration and helper functions
"""

import pytest
from unittest.mock import Mock, patch
from fastapi import Request
from app.core.rate_limit import (
    get_api_key_from_request,
    get_rate_limit_string,
    dynamic_rate_limit,
    get_rate_limit_headers
)


@pytest.fixture
def mock_request_with_bearer_token():
    """Mock request with Bearer token"""
    request = Mock(spec=Request)
    request.headers = {
        "Authorization": "Bearer sk_test_12345",
        "X-API-Key": None
    }
    request.client = Mock()
    request.client.host = "192.168.1.1"
    return request


@pytest.fixture
def mock_request_with_publishable_key():
    """Mock request with publishable key"""
    request = Mock(spec=Request)
    request.headers = {
        "Authorization": "Bearer pk_test_12345"
    }
    request.client = Mock()
    request.client.host = "192.168.1.1"
    return request


@pytest.fixture
def mock_request_with_x_api_key():
    """Mock request with X-API-Key header"""
    request = Mock(spec=Request)
    request.headers = {
        "Authorization": "",
        "X-API-Key": "sk_test_67890"
    }
    request.client = Mock()
    request.client.host = "192.168.1.2"
    return request


@pytest.fixture
def mock_request_no_auth():
    """Mock request without authentication"""
    request = Mock(spec=Request)
    request.headers = {
        "Authorization": "",
        "X-API-Key": None
    }
    request.client = Mock()
    request.client.host = "192.168.1.3"
    return request


class TestGetApiKeyFromRequest:
    """Test API key extraction from requests"""

    def test_extract_bearer_token(self, mock_request_with_bearer_token):
        """Test extracting API key from Authorization Bearer header"""
        key = get_api_key_from_request(mock_request_with_bearer_token)

        assert key == "key:sk_test_12345"
        assert key.startswith("key:")

    def test_extract_x_api_key_header(self, mock_request_with_x_api_key):
        """Test extracting API key from X-API-Key header"""
        key = get_api_key_from_request(mock_request_with_x_api_key)

        assert key == "key:sk_test_67890"
        assert key.startswith("key:")

    def test_fallback_to_ip_address(self, mock_request_no_auth):
        """Test falling back to IP address when no API key"""
        key = get_api_key_from_request(mock_request_no_auth)

        assert key.startswith("ip:")
        assert "192.168.1.3" in key

    def test_bearer_takes_precedence_over_x_api_key(self):
        """Test that Authorization header takes precedence"""
        request = Mock(spec=Request)
        request.headers = {
            "Authorization": "Bearer sk_test_priority",
            "X-API-Key": "sk_test_fallback"
        }
        request.client = Mock()
        request.client.host = "192.168.1.1"

        key = get_api_key_from_request(request)

        assert key == "key:sk_test_priority"


class TestGetRateLimitString:
    """Test rate limit string generation"""

    def test_publishable_key_limit(self):
        """Test 100/minute limit for publishable keys"""
        limit = get_rate_limit_string("key:pk_test_12345")

        assert limit == "100/minute"

    def test_secret_key_limit(self):
        """Test 1000/minute limit for secret keys"""
        limit = get_rate_limit_string("key:sk_test_12345")

        assert limit == "1000/minute"

    def test_ip_address_limit(self):
        """Test 20/minute limit for IP addresses"""
        limit = get_rate_limit_string("ip:192.168.1.1")

        assert limit == "20/minute"

    def test_unknown_key_format(self):
        """Test fallback limit for unknown key format"""
        limit = get_rate_limit_string("unknown:format")

        assert limit == "20/minute"  # Should fallback to IP limit

    def test_publishable_key_with_live_prefix(self):
        """Test publishable key with live prefix"""
        limit = get_rate_limit_string("key:pk_live_12345")

        assert limit == "100/minute"

    def test_secret_key_with_live_prefix(self):
        """Test secret key with live prefix"""
        limit = get_rate_limit_string("key:sk_live_12345")

        assert limit == "1000/minute"


class TestDynamicRateLimit:
    """Test dynamic rate limit function"""

    def test_dynamic_limit_for_publishable_key(self, mock_request_with_publishable_key):
        """Test dynamic rate limit returns correct limit for publishable key"""
        limit = dynamic_rate_limit(mock_request_with_publishable_key)

        assert limit == "100/minute"

    def test_dynamic_limit_for_secret_key(self, mock_request_with_bearer_token):
        """Test dynamic rate limit returns correct limit for secret key"""
        limit = dynamic_rate_limit(mock_request_with_bearer_token)

        assert limit == "1000/minute"

    def test_dynamic_limit_for_ip(self, mock_request_no_auth):
        """Test dynamic rate limit returns correct limit for IP address"""
        limit = dynamic_rate_limit(mock_request_no_auth)

        assert limit == "20/minute"


class TestGetRateLimitHeaders:
    """Test rate limit header generation"""

    def test_headers_for_publishable_key(self, mock_request_with_publishable_key):
        """Test rate limit headers for publishable key"""
        headers = get_rate_limit_headers(mock_request_with_publishable_key, remaining=50)

        assert "X-RateLimit-Limit" in headers
        assert headers["X-RateLimit-Limit"] == "100"

        assert "X-RateLimit-Remaining" in headers
        assert headers["X-RateLimit-Remaining"] == "50"

        assert "X-RateLimit-Reset" in headers
        assert int(headers["X-RateLimit-Reset"]) > 0

    def test_headers_for_secret_key(self, mock_request_with_bearer_token):
        """Test rate limit headers for secret key"""
        headers = get_rate_limit_headers(mock_request_with_bearer_token, remaining=500)

        assert headers["X-RateLimit-Limit"] == "1000"
        assert headers["X-RateLimit-Remaining"] == "500"

    def test_headers_without_remaining(self, mock_request_with_bearer_token):
        """Test rate limit headers when remaining count not provided"""
        headers = get_rate_limit_headers(mock_request_with_bearer_token)

        assert "X-RateLimit-Limit" in headers
        assert "X-RateLimit-Reset" in headers
        # Remaining should not be included when not provided
        assert "X-RateLimit-Remaining" not in headers

    def test_reset_time_is_future(self, mock_request_with_bearer_token):
        """Test that reset time is in the future"""
        import time

        headers = get_rate_limit_headers(mock_request_with_bearer_token)
        reset_time = int(headers["X-RateLimit-Reset"])
        current_time = int(time.time())

        assert reset_time > current_time
        assert reset_time <= current_time + 60  # Within next minute


class TestRateLimitIntegration:
    """Integration tests for rate limit configuration"""

    def test_limiter_initialization(self):
        """Test that limiter is properly initialized"""
        from app.core.rate_limit import limiter

        assert limiter is not None
        assert hasattr(limiter, 'limit')

    def test_storage_uri_configuration(self):
        """Test storage URI configuration"""
        from app.core.rate_limit import storage_uri

        # In test mode, should default to memory
        assert storage_uri == "memory://" or storage_uri.startswith("redis://")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
