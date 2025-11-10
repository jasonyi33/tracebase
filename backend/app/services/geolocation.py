"""
geolocation service for detecting user jurisdiction and suggesting regulations

uses ip-api.com free tier to detect country from IP address.
maps country codes to applicable data protection regulations.
"""

import requests
import httpx
import asyncio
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
    
    def detect_jurisdiction(self, ip_address: str) -> Dict[str, Any]:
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
            # Use requests so tests can patch `app.services.geolocation.requests.get`
            resp = requests.get(
                f"{GeolocationService.BASE_URL}/{ip_address}",
                params={
                    "fields": "status,message,country,countryCode,region,regionName,city"
                },
                timeout=GeolocationService.TIMEOUT,
            )

            # requests does not raise by default for non-200, so check status
            resp.raise_for_status()
            data = resp.json()

            # ip-api returns a status field when successful or fail
            if data.get("status") == "fail":
                return {
                    "success": False,
                    "error": data.get("message", "geolocation failed"),
                    "country_code": None,
                    "suggested_regulation": None,
                }

            country_code = data.get("countryCode")
            region_name = data.get("regionName", "")
            region_code = data.get("region")

            # determine suggested regulation (enum) and convert to simple string
            suggested = GeolocationService.suggest_regulation(country_code, region_name)
            suggested_str = suggested.value if suggested and suggested != RegulationType.UNSPECIFIED else None

            # build jurisdictions list (tests expect things like 'EU' or 'US-CA')
            jurisdictions: List[str] = []
            if suggested == RegulationType.GDPR:
                jurisdictions.append("EU")
                if country_code:
                    jurisdictions.append(country_code)
            elif country_code == "US" and region_code:
                jurisdictions.append(f"US-{region_code}")
            elif country_code:
                jurisdictions.append(country_code)

            return {
                "success": True,
                "country_code": country_code,
                "country": data.get("country"),
                "region": region_code or region_name,
                "region_code": region_code,
                "city": data.get("city"),
                "suggested_regulation": suggested_str,
                "jurisdictions": jurisdictions,
            }

        except requests.Timeout:
            return {
                "success": False,
                "error": "geolocation request timeout",
                "country_code": None,
                "suggested_regulation": None,
            }
        except requests.RequestException as e:
            return {
                "success": False,
                "error": f"geolocation API error: {str(e)}",
                "country_code": None,
                "suggested_regulation": None,
            }
        except Exception as e:
            # catch-all for unexpected errors (including mocks raising generic Exception)
            return {
                "success": False,
                "error": f"geolocation API error: {str(e)}",
                "country_code": None,
                "suggested_regulation": None,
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
                # suggest CCPA as base guidance for California
                return RegulationType.CCPA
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
        
        # accept inputs like 'US-CA'
        country = country_code
        region = None
        if "-" in country_code:
            parts = country_code.split("-", 1)
            country = parts[0]
            region = parts[1]

        # check each regulation's jurisdiction map
        if country in REGULATION_JURISDICTION_MAP.get("GDPR", []):
            regulations.append(RegulationType.GDPR)

        if country == "BR":
            regulations.append(RegulationType.LGPD)

        if country == "CA":
            regulations.append(RegulationType.PIPEDA)

        if country == "US":
            # for US, include state-level CPRA/CCPA where appropriate
            regulations.append(RegulationType.CCPA)
            # include CPRA as a possible enhancement
            regulations.append(RegulationType.CPRA)

        # if no specific regulation found, return empty list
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

    @staticmethod
    def get_regulation_requirements(reg_abbrev: str) -> Dict[str, Any]:
        """
        return a minimal set of requirements/metadata for a regulation abbreviation
        used by tests to surface required fields and helpful UI hints
        """
        if not reg_abbrev:
            return {}

        reg = reg_abbrev.upper()

        if reg == "GDPR":
            return {
                "required_fields": {
                    "dpo_contact": "email",
                    "data_retention_policy": "string",
                },
                "legal_basis_options": [
                    "consent",
                    "contract",
                    "legal_obligation",
                    "legitimate_interests",
                ],
            }

        if reg == "CCPA" or reg == "CPRA":
            return {
                "required_fields": {
                    "do_not_sell_link": "url",
                    "opt_out_link": "url",
                },
                "notes": "CCPA/CPRA require opt-out/disclosure mechanisms",
            }

        if reg == "LGPD":
            return {
                "required_fields": {
                    "dpo_email": "email",
                    "security_measures": "string",
                }
            }

        if reg == "PIPEDA":
            return {
                "required_fields": {
                    "privacy_officer_contact": "email",
                    "access_request_process": "string",
                }
            }

        return {}


# convenience function for API endpoints
async def detect_jurisdiction_from_ip(ip_address: str) -> Dict[str, Any]:
    """
    detect jurisdiction and suggest regulation from IP address
    
    convenience wrapper for API endpoints
    """
    # run the synchronous detection in a thread to avoid blocking the event loop
    return await asyncio.to_thread(GeolocationService().detect_jurisdiction, ip_address)


def get_regulation_metadata(regulation_type: RegulationType) -> Dict[str, Any]:
    """
    get regulation metadata for UI display
    
    convenience wrapper for API endpoints
    """
    return GeolocationService.get_regulation_info(regulation_type)
