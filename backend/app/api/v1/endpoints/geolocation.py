"""
Geolocation endpoint for detecting user jurisdiction and recommending regulations.

This endpoint uses IP geolocation to automatically detect user location
and recommend appropriate privacy regulations.
"""

from fastapi import APIRouter, Request, HTTPException
from typing import Dict, Any
import logging
from app.services.geolocation_service import GeolocationService

logger = logging.getLogger(__name__)

router = APIRouter()
geolocation_service = GeolocationService()


@router.get("/geolocation/detect")
async def detect_jurisdiction(request: Request) -> Dict[str, Any]:
    """
    Detect user jurisdiction based on IP address.

    Automatically extracts IP from request headers and performs geolocation lookup.
    Results are cached for 24 hours.

    Headers checked (in order of priority):
    - X-Client-IP
    - X-Forwarded-For (first IP in list)
    - X-Real-IP
    - request.client.host

    Returns:
        Dict containing:
            - jurisdiction: Jurisdiction code (e.g., "US-CA", "EU-DE", "BR", "CA")
            - regulation_recommended: Recommended regulation (GDPR, CCPA, LGPD, PIPEDA, or null)
            - country: ISO country code
            - region: Region/state code (if applicable)
            - city: City name (if available)
            - confidence: Confidence level (high, medium, low)

    Example response:
        {
            "jurisdiction": "US-CA",
            "regulation_recommended": "CCPA",
            "country": "US",
            "region": "CA",
            "city": "San Francisco",
            "confidence": "high"
        }
    """
    try:
        # Extract IP address from request
        ip_address = _extract_ip_from_request(request)

        logger.debug(f"Detecting jurisdiction for IP: {ip_address}")

        # Perform geolocation lookup
        result = await geolocation_service.detect_jurisdiction(ip_address)

        return result

    except Exception as e:
        logger.exception("Error in geolocation detection")
        # Return graceful fallback instead of 500 error
        return {
            "jurisdiction": "UNKNOWN",
            "regulation_recommended": None,
            "country": "UNKNOWN",
            "region": None,
            "city": None,
            "confidence": "low",
            "error": f"Geolocation detection failed: {str(e)}"
        }


def _extract_ip_from_request(request: Request) -> str:
    """
    Extract IP address from request headers.

    Checks headers in order of priority:
    1. X-Client-IP (custom header)
    2. X-Forwarded-For (standard proxy header, takes first IP)
    3. X-Real-IP (nginx header)
    4. request.client.host (fallback to direct connection)

    Args:
        request: FastAPI Request object

    Returns:
        str: IP address

    Raises:
        ValueError: If IP cannot be extracted
    """
    # Check X-Client-IP (custom header for testing)
    if "X-Client-IP" in request.headers:
        return request.headers["X-Client-IP"]

    # Check X-Forwarded-For (standard proxy header)
    if "X-Forwarded-For" in request.headers:
        # Take the first IP in the comma-separated list
        forwarded_for = request.headers["X-Forwarded-For"]
        return forwarded_for.split(",")[0].strip()

    # Check X-Real-IP (nginx header)
    if "X-Real-IP" in request.headers:
        return request.headers["X-Real-IP"]

    # Fallback to direct connection
    if request.client and request.client.host:
        return request.client.host

    # If all else fails
    raise ValueError("Could not extract IP address from request")
