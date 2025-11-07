"""
Standalone test for geolocation service.
Tests the geolocation service logic without requiring full API setup.
"""

import asyncio
import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from app.services.geolocation_service import GeolocationService


async def test_jurisdiction_mapping():
    """Test jurisdiction mapping logic"""
    service = GeolocationService()

    # Test EU country mapping
    jurisdiction, regulation, confidence = service._map_to_regulation("DE", None)
    assert jurisdiction == "EU-DE", f"Expected EU-DE, got {jurisdiction}"
    assert regulation == "GDPR", f"Expected GDPR, got {regulation}"
    assert confidence == "high", f"Expected high confidence, got {confidence}"
    print("✓ EU country mapping works (Germany -> GDPR)")

    # Test US-CA mapping
    jurisdiction, regulation, confidence = service._map_to_regulation("US", "CA")
    assert jurisdiction == "US-CA", f"Expected US-CA, got {jurisdiction}"
    assert regulation == "CCPA", f"Expected CCPA, got {regulation}"
    assert confidence == "high", f"Expected high confidence, got {confidence}"
    print("✓ US-CA mapping works (California -> CCPA)")

    # Test Brazil mapping
    jurisdiction, regulation, confidence = service._map_to_regulation("BR", None)
    assert jurisdiction == "BR", f"Expected BR, got {jurisdiction}"
    assert regulation == "LGPD", f"Expected LGPD, got {regulation}"
    assert confidence == "high", f"Expected high confidence, got {confidence}"
    print("✓ Brazil mapping works (BR -> LGPD)")

    # Test Canada mapping
    jurisdiction, regulation, confidence = service._map_to_regulation("CA", "ON")
    assert jurisdiction == "CA-ON", f"Expected CA-ON, got {jurisdiction}"
    assert regulation == "PIPEDA", f"Expected PIPEDA, got {regulation}"
    assert confidence == "high", f"Expected high confidence, got {confidence}"
    print("✓ Canada mapping works (CA -> PIPEDA)")

    # Test unknown country
    jurisdiction, regulation, confidence = service._map_to_regulation("XX", None)
    assert jurisdiction == "XX", f"Expected XX, got {jurisdiction}"
    assert regulation is None, f"Expected None, got {regulation}"
    assert confidence == "medium", f"Expected medium confidence, got {confidence}"
    print("✓ Unknown country mapping works (returns None regulation)")


async def test_localhost_handling():
    """Test localhost IP handling"""
    service = GeolocationService()

    result = await service._lookup_ip("127.0.0.1")
    assert result["jurisdiction"] == "UNKNOWN", "Localhost should return UNKNOWN"
    assert result["regulation_recommended"] is None, "Localhost should not recommend regulation"
    assert result["confidence"] == "low", "Localhost should have low confidence"
    print("✓ Localhost IP handling works")


async def test_cache():
    """Test geolocation caching"""
    service = GeolocationService()

    # Mock result
    mock_result = {
        "jurisdiction": "EU-DE",
        "regulation_recommended": "GDPR",
        "country": "DE",
        "region": None,
        "city": "Berlin",
        "confidence": "high"
    }

    # Set cache
    ip_hash = "test_hash_123"
    service._cache.set(ip_hash, mock_result)

    # Get from cache
    cached = service._cache.get(ip_hash)
    assert cached is not None, "Cache should return result"
    assert cached["jurisdiction"] == "EU-DE", "Cached result should match"
    print("✓ Cache works correctly")

    # Clear cache
    service._cache.clear()
    cached_after_clear = service._cache.get(ip_hash)
    assert cached_after_clear is None, "Cache should be empty after clear"
    print("✓ Cache clear works correctly")


async def main():
    """Run all tests"""
    print("\n=== Testing Geolocation Service ===\n")

    try:
        await test_jurisdiction_mapping()
        await test_localhost_handling()
        await test_cache()

        print("\n✅ All geolocation service tests passed!\n")
        return 0
    except AssertionError as e:
        print(f"\n❌ Test failed: {e}\n")
        return 1
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}\n")
        import traceback
        traceback.print_exc()
        return 1


if __name__ == "__main__":
    exit_code = asyncio.run(main())
    sys.exit(exit_code)
