"""
geolocation service for detecting user jurisdiction and suggesting regulations

uses ip-api.com free tier to detect country from IP address.
maps country codes to applicable data protection regulations.
"""

import httpx
from typing import Optional, Dict, Any, List
from app.schemas.policy import RegulationType


# country code to regulation mapping
REGULATION_JURISDICTION_MAP = {
    # GDPR - EU/EEA countries
    "GDPR": [
        "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
        "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
        "PL", "PT", "RO", "SK", "SI", "ES", "SE",
        # EEA countries
        "IS", "LI", "NO"
    ],
    
    # CCPA/CPRA - California, USA
    "CCPA": ["US"],  # state-level regulation, needs additional state detection
    
    # LGPD - Brazil
    "LGPD": ["BR"],
    
    # PIPEDA - Canada
    "PIPEDA": ["CA"]
}


class GeolocationService:
    """service for detecting user location and suggesting regulations"""
    
    BASE_URL = "http://ip-api.com/json"
    TIMEOUT = 5.0  # seconds
    
    @staticmethod
    async def detect_jurisdiction(ip_address: str) -> Dict[str, Any]:
        """
        detect user jurisdiction from IP address
        
        args:
            ip_address: user's IP address
        
        returns:
            dict with country_code, country_name, region, city, and suggested_regulation
        
        raises:
            httpx.HTTPError: if geolocation API request fails
        """
        try:
            async with httpx.AsyncClient(timeout=GeolocationService.TIMEOUT) as client:
                # ip-api.com free tier format: http://ip-api.com/json/{ip}?fields=status,message,country,countryCode,region,regionName,city
                response = await client.get(
                    f"{GeolocationService.BASE_URL}/{ip_address}",
                    params={
                        "fields": "status,message,country,countryCode,region,regionName,city"
                    }
                )
                response.raise_for_status()
                data = response.json()
                
                if data.get("status") == "fail":
                    return {
                        "success": False,
                        "error": data.get("message", "geolocation failed"),
                        "country_code": None,
                        "suggested_regulation": RegulationType.UNSPECIFIED
                    }
                
                country_code = data.get("countryCode")
                region = data.get("regionName", "")
                
                # determine suggested regulation
                suggested_regulation = GeolocationService.suggest_regulation(
                    country_code, 
                    region
                )
                
                return {
                    "success": True,
                    "country_code": country_code,
                    "country_name": data.get("country"),
                    "region": region,
                    "region_code": data.get("region"),
                    "city": data.get("city"),
                    "suggested_regulation": suggested_regulation,
                    "applicable_regulations": GeolocationService.get_applicable_regulations(country_code)
                }
        
        except httpx.TimeoutException:
            return {
                "success": False,
                "error": "geolocation request timeout",
                "country_code": None,
                "suggested_regulation": RegulationType.UNSPECIFIED
            }
        except httpx.HTTPError as e:
            return {
                "success": False,
                "error": f"geolocation API error: {str(e)}",
                "country_code": None,
                "suggested_regulation": RegulationType.UNSPECIFIED
            }
    
    @staticmethod
    def suggest_regulation(country_code: str, region: Optional[str] = None) -> RegulationType:
        """
        suggest regulation based on country code and optional region
        
        args:
            country_code: ISO 3166-1 alpha-2 country code
            region: state/province/region name (optional)
        
        returns:
            suggested RegulationType
        """
        if not country_code:
            return RegulationType.UNSPECIFIED
        
        # GDPR - EU/EEA countries
        if country_code in REGULATION_JURISDICTION_MAP["GDPR"]:
            return RegulationType.GDPR
        
        # LGPD - Brazil
        if country_code == "BR":
            return RegulationType.LGPD
        
        # PIPEDA - Canada
        if country_code == "CA":
            return RegulationType.PIPEDA
        
        # CCPA/CPRA - California, USA
        if country_code == "US":
            # check if region is California
            if region and "california" in region.lower():
                return RegulationType.CPRA  # CPRA is the enhanced version of CCPA
            # for other US states, suggest CCPA as best practice
            return RegulationType.CCPA
        
        # default to unspecified for other countries
        return RegulationType.UNSPECIFIED
    
    @staticmethod
    def get_applicable_regulations(country_code: str) -> List[RegulationType]:
        """
        get all applicable regulations for a country
        
        some jurisdictions may need to comply with multiple regulations
        
        args:
            country_code: ISO 3166-1 alpha-2 country code
        
        returns:
            list of applicable RegulationType values
        """
        regulations = []
        
        # check each regulation's jurisdiction map
        if country_code in REGULATION_JURISDICTION_MAP["GDPR"]:
            regulations.append(RegulationType.GDPR)
        
        if country_code == "BR":
            regulations.append(RegulationType.LGPD)
        
        if country_code == "CA":
            regulations.append(RegulationType.PIPEDA)
        
        if country_code == "US":
            regulations.append(RegulationType.CCPA)
            regulations.append(RegulationType.CPRA)
        
        # if no specific regulation found, return UNSPECIFIED
        if not regulations:
            regulations.append(RegulationType.UNSPECIFIED)
        
        return regulations
    
    @staticmethod
    def validate_jurisdiction_for_regulation(
        country_code: str, 
        regulation_type: RegulationType
    ) -> bool:
        """
        validate if a jurisdiction matches the selected regulation
        
        args:
            country_code: ISO 3166-1 alpha-2 country code
            regulation_type: selected regulation
        
        returns:
            True if jurisdiction is valid for regulation
        """
        if regulation_type == RegulationType.UNSPECIFIED:
            return True  # unspecified regulation can apply anywhere
        
        applicable_regulations = GeolocationService.get_applicable_regulations(country_code)
        return regulation_type in applicable_regulations
    
    @staticmethod
    def get_regulation_info(regulation_type: RegulationType) -> Dict[str, Any]:
        """
        get information about a specific regulation
        
        returns metadata useful for UI display
        """
        regulation_info = {
            RegulationType.GDPR: {
                "name": "General Data Protection Regulation",
                "abbreviation": "GDPR",
                "jurisdictions": REGULATION_JURISDICTION_MAP["GDPR"],
                "jurisdiction_name": "European Union & EEA",
                "color": "blue",
                "emoji": "🇪🇺",
                "effective_date": "2018-05-25",
                "url": "https://gdpr-info.eu/"
            },
            RegulationType.CCPA: {
                "name": "California Consumer Privacy Act",
                "abbreviation": "CCPA",
                "jurisdictions": ["US"],
                "jurisdiction_name": "California, United States",
                "color": "green",
                "emoji": "🇺🇸",
                "effective_date": "2020-01-01",
                "url": "https://oag.ca.gov/privacy/ccpa"
            },
            RegulationType.CPRA: {
                "name": "California Privacy Rights Act",
                "abbreviation": "CPRA",
                "jurisdictions": ["US"],
                "jurisdiction_name": "California, United States",
                "color": "green",
                "emoji": "🇺🇸",
                "effective_date": "2023-01-01",
                "url": "https://oag.ca.gov/privacy/ccpa"
            },
            RegulationType.LGPD: {
                "name": "Lei Geral de Proteção de Dados",
                "abbreviation": "LGPD",
                "jurisdictions": ["BR"],
                "jurisdiction_name": "Brazil",
                "color": "yellow",
                "emoji": "🇧🇷",
                "effective_date": "2020-09-18",
                "url": "https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd"
            },
            RegulationType.PIPEDA: {
                "name": "Personal Information Protection and Electronic Documents Act",
                "abbreviation": "PIPEDA",
                "jurisdictions": ["CA"],
                "jurisdiction_name": "Canada",
                "color": "purple",
                "emoji": "🇨🇦",
                "effective_date": "2001-01-01",
                "url": "https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/"
            },
            RegulationType.UNSPECIFIED: {
                "name": "Unspecified Regulation",
                "abbreviation": "N/A",
                "jurisdictions": [],
                "jurisdiction_name": "Any",
                "color": "gray",
                "emoji": "🌍",
                "effective_date": None,
                "url": None
            }
        }
        
        return regulation_info.get(regulation_type, regulation_info[RegulationType.UNSPECIFIED])


# convenience function for API endpoints
async def detect_jurisdiction_from_ip(ip_address: str) -> Dict[str, Any]:
    """
    detect jurisdiction and suggest regulation from IP address
    
    convenience wrapper for API endpoints
    """
    return await GeolocationService.detect_jurisdiction(ip_address)


def get_regulation_metadata(regulation_type: RegulationType) -> Dict[str, Any]:
    """
    get regulation metadata for UI display
    
    convenience wrapper for API endpoints
    """
    return GeolocationService.get_regulation_info(regulation_type)
