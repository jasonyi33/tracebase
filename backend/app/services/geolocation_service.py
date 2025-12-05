"""
Geolocation service for detecting user jurisdiction and recommending privacy regulations.

Uses IP geolocation to map user location to jurisdiction codes and
recommend appropriate privacy regulations (GDPR, CCPA, LGPD, PIPEDA).
"""

import httpx
import logging
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
import hashlib

logger = logging.getLogger(__name__)


class GeolocationCache:
    """Simple in-memory cache for geolocation results."""

    def __init__(self, ttl_hours: int = 24):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._ttl_hours = ttl_hours

    def get(self, ip_hash: str) -> Optional[Dict[str, Any]]:
        """Get cached result for IP hash."""
        if ip_hash in self._cache:
            cached = self._cache[ip_hash]
            # Check if cache is still valid
            from datetime import UTC
            if datetime.now(UTC) < cached["expires_at"]:
                return cached["result"]
            else:
                # Remove expired entry
                del self._cache[ip_hash]
        return None

    def set(self, ip_hash: str, result: Dict[str, Any]):
        """Cache result for IP hash."""
        self._cache[ip_hash] = {
            "result": result,
            from datetime import UTC
            "expires_at": datetime.now(UTC) + timedelta(hours=self._ttl_hours)
        }

    def clear(self):
        """Clear all cached results."""
        self._cache.clear()


class GeolocationService:
    """
    Service for detecting user jurisdiction based on IP address.

    Uses ipapi.co free API for IP geolocation lookup.
    Results are cached for 24 hours to reduce API calls.
    """

    # EU country codes (ISO 3166-1 alpha-2)
    EU_COUNTRIES = {
        'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
        'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
        'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'
    }

    def __init__(self):
        self._cache = GeolocationCache(ttl_hours=24)

    async def detect_jurisdiction(self, ip_address: str) -> Dict[str, Any]:
        """
        Detect jurisdiction and recommend regulation based on IP address.

        Args:
            ip_address: User's IP address

        Returns:
            Dict with keys:
                - jurisdiction: Jurisdiction code (e.g., "US-CA", "EU-DE", "BR", "CA")
                - regulation_recommended: Recommended regulation (GDPR, CCPA, LGPD, PIPEDA, or null)
                - country: ISO country code
                - region: Region/state code (if applicable)
                - city: City name (if available)
                - confidence: Confidence level (high, medium, low)
        """
        # Hash IP for privacy in cache key
        ip_hash = hashlib.sha256(ip_address.encode()).hexdigest()

        # Check cache first
        cached_result = self._cache.get(ip_hash)
        if cached_result:
            logger.debug(f"Returning cached geolocation for IP hash {ip_hash[:8]}...")
            return cached_result

        try:
            # Call ipapi.co API
            result = await self._lookup_ip(ip_address)

            # Cache the result
            self._cache.set(ip_hash, result)

            logger.info(
                f"Detected jurisdiction {result['jurisdiction']} "
                f"for IP (hash: {ip_hash[:8]}...), "
                f"recommending {result['regulation_recommended']}"
            )

            return result

        except Exception as e:
            logger.error(f"Geolocation lookup failed for IP {ip_address}: {str(e)}")
            # Return fallback with low confidence
            return {
                "jurisdiction": "UNKNOWN",
                "regulation_recommended": None,
                "country": "UNKNOWN",
                "region": None,
                "city": None,
                "confidence": "low",
                "error": str(e)
            }

    async def _lookup_ip(self, ip_address: str) -> Dict[str, Any]:
        """
        Lookup IP address using ipapi.co API.

        Args:
            ip_address: IP address to lookup

        Returns:
            Dict with geolocation data
        """
        # Handle special cases (localhost, private IPs)
        if ip_address in ["127.0.0.1", "::1", "localhost"]:
            return {
                "jurisdiction": "UNKNOWN",
                "regulation_recommended": None,
                "country": "UNKNOWN",
                "region": None,
                "city": None,
                "confidence": "low",
                "note": "Localhost IP detected"
            }

        # Call ipapi.co
        url = f"https://ipapi.co/{ip_address}/json/"

        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()

        # Check if API returned error
        if "error" in data and data["error"]:
            raise ValueError(f"IP lookup API error: {data.get('reason', 'Unknown error')}")

        # Extract location data
        country = data.get("country_code", "UNKNOWN")
        region = data.get("region_code")
        city = data.get("city")

        # Map to jurisdiction and regulation
        jurisdiction, regulation, confidence = self._map_to_regulation(country, region)

        return {
            "jurisdiction": jurisdiction,
            "regulation_recommended": regulation,
            "country": country,
            "region": region,
            "city": city,
            "confidence": confidence
        }

    def _map_to_regulation(
        self,
        country: str,
        region: Optional[str]
    ) -> tuple[str, Optional[str], str]:
        """
        Map country/region to jurisdiction code and recommended regulation.

        Args:
            country: ISO country code
            region: Region/state code

        Returns:
            Tuple of (jurisdiction, regulation, confidence)
        """
        # EU countries -> GDPR
        if country in self.EU_COUNTRIES:
            jurisdiction = f"EU-{country}"
            regulation = "GDPR"
            confidence = "high"

        # United States -> check for California
        elif country == "US":
            if region == "CA":
                jurisdiction = "US-CA"
                regulation = "CCPA"
                confidence = "high"
            else:
                jurisdiction = f"US-{region}" if region else "US"
                regulation = None  # Other states don't have specific regulation
                confidence = "medium"

        # Brazil -> LGPD
        elif country == "BR":
            jurisdiction = "BR"
            regulation = "LGPD"
            confidence = "high"

        # Canada -> PIPEDA
        elif country == "CA":
            # Note: Some Canadian provinces have their own laws (e.g., Quebec)
            jurisdiction = f"CA-{region}" if region else "CA"
            regulation = "PIPEDA"
            confidence = "high"

        # Other countries -> no specific recommendation
        else:
            jurisdiction = country
            regulation = None
            confidence = "medium"

        return jurisdiction, regulation, confidence

    def clear_cache(self):
        """Clear the geolocation cache."""
        self._cache.clear()
        logger.info("Geolocation cache cleared")
