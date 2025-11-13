"""
Rate Limiting Configuration

Implements API rate limiting using SlowAPI with support for:
- Different limits per API key type (publishable vs secret)
- IP-based limiting for unauthenticated requests
- Redis backend for production (memory for development)
- Custom 429 response with retry information
"""

from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request
from typing import Callable
import time
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)


def get_api_key_from_request(request: Request) -> str:
    """
    Extract rate limit key from request.

    Uses API key if present for per-key rate limiting,
    falls back to IP address for unauthenticated requests.

    Args:
        request: FastAPI request object

    Returns:
        Rate limit key (either "key:{api_key}" or "ip:{ip_address}")
    """
    # Check Authorization header (Bearer token)
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        api_key = auth_header[7:]  # Remove "Bearer " prefix
        return f"key:{api_key}"

    # Check X-API-Key header (alternative)
    api_key = request.headers.get("X-API-Key")
    if api_key:
        return f"key:{api_key}"

    # Fall back to IP address for unauthenticated requests
    ip_address = get_remote_address(request)
    return f"ip:{ip_address}"


def get_rate_limit_string(key: str) -> str:
    """
    Determine rate limit based on API key type.

    Rate limits:
    - pk_* (publishable keys): 100 requests/minute
    - sk_* (secret keys): 1000 requests/minute
    - IP addresses: 20 requests/minute

    Args:
        key: Rate limit key from get_api_key_from_request

    Returns:
        Rate limit string (e.g., "100/minute")
    """
    if key.startswith("key:pk_"):
        return "100/minute"
    elif key.startswith("key:sk_"):
        return "1000/minute"
    else:
        # IP-based or unknown key type
        return "20/minute"


def dynamic_rate_limit(request: Request) -> str:
    """
    Dynamic rate limit function that determines limit based on request.

    This is used with SlowAPI's decorator: @limiter.limit(dynamic_rate_limit)

    Args:
        request: FastAPI request object

    Returns:
        Rate limit string for this request
    """
    key = get_api_key_from_request(request)
    limit_string = get_rate_limit_string(key)
    logger.debug(f"Rate limit for {key}: {limit_string}")
    return limit_string


# Determine storage backend
# Use Redis in production if configured, otherwise use in-memory storage
storage_uri = "memory://"  # Default to in-memory for development

if hasattr(settings, 'REDIS_URL') and settings.REDIS_URL:
    try:
        # Try to use Redis if configured
        storage_uri = settings.REDIS_URL
        logger.info(f"Using Redis for rate limiting: {storage_uri}")
    except Exception as e:
        logger.warning(f"Failed to configure Redis, falling back to memory: {e}")
        storage_uri = "memory://"
else:
    logger.info("Using in-memory storage for rate limiting (development mode)")

# Initialize the rate limiter
limiter = Limiter(
    key_func=get_api_key_from_request,
    default_limits=["1000/minute"],  # Default limit for internal endpoints
    storage_uri=storage_uri,
    strategy="fixed-window",  # Use fixed window strategy
    headers_enabled=True  # Add X-RateLimit-* headers to responses
)


def custom_rate_limit_handler(request: Request, exc: RateLimitExceeded) -> dict:
    """
    Custom handler for rate limit exceeded errors.

    Returns standardized 429 response with:
    - Descriptive error message
    - Retry-After header (seconds until limit resets)
    - X-RateLimit-* headers

    Args:
        request: FastAPI request object
        exc: RateLimitExceeded exception

    Returns:
        JSON response data (FastAPI will handle status code and headers)
    """
    # Extract rate limit info from exception
    retry_after = 60  # Default to 60 seconds

    if hasattr(exc, 'retry_after'):
        retry_after = int(exc.retry_after)

    # Get the key and limit for this request
    key = get_api_key_from_request(request)
    limit_string = get_rate_limit_string(key)

    # Parse limit (e.g., "100/minute" -> 100)
    try:
        limit_value = int(limit_string.split('/')[0])
    except:
        limit_value = 100

    # Log rate limit exceeded
    logger.warning(
        f"Rate limit exceeded for {key} "
        f"(limit: {limit_string}, retry after: {retry_after}s)"
    )

    # Determine key type for message
    key_type = "this API key"
    if key.startswith("key:pk_"):
        key_type = "publishable API keys"
    elif key.startswith("key:sk_"):
        key_type = "secret API keys"
    elif key.startswith("ip:"):
        key_type = "your IP address"

    return {
        "detail": f"Rate limit exceeded. Maximum {limit_value} requests per minute for {key_type}.",
        "retry_after": retry_after,
        "limit": limit_value,
        "window": "60 seconds"
    }


# Helper function to get rate limit headers for successful responses
def get_rate_limit_headers(request: Request, remaining: int = None) -> dict:
    """
    Generate rate limit headers for responses.

    Args:
        request: FastAPI request object
        remaining: Number of remaining requests (if known)

    Returns:
        Dictionary of headers to add to response
    """
    key = get_api_key_from_request(request)
    limit_string = get_rate_limit_string(key)

    # Parse limit
    try:
        limit_value = int(limit_string.split('/')[0])
    except:
        limit_value = 100

    # Calculate reset time (next minute boundary)
    current_time = int(time.time())
    reset_time = current_time + (60 - (current_time % 60))

    headers = {
        "X-RateLimit-Limit": str(limit_value),
        "X-RateLimit-Reset": str(reset_time)
    }

    if remaining is not None:
        headers["X-RateLimit-Remaining"] = str(remaining)

    return headers
