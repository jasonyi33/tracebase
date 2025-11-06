"""
geolocation API endpoints for jurisdiction detection and regulation suggestions

provides endpoints to detect user location and recommend applicable regulations
"""

from fastapi import APIRouter, Request, HTTPException
from starlette import status
import logging

from app.services.geolocation import (
    detect_jurisdiction_from_ip,
    get_regulation_metadata,
    GeolocationService
)
from app.schemas.policy import RegulationType

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/geo/detect")
async def detect_jurisdiction(request: Request, ip: str = None):
    """
    detect user jurisdiction from IP address and suggest applicable regulation
    
    automatically uses request IP if not provided explicitly
    
    returns:
        - country_code: ISO 3166-1 alpha-2 country code
        - country_name: full country name
        - region: state/province name
        - city: city name
        - suggested_regulation: recommended regulation type
        - applicable_regulations: all regulations that may apply
        - regulation_info: metadata about suggested regulation
    """
    try:
        # get IP address from query param or request headers
        client_ip = ip
        
        if not client_ip:
            # try to get from request headers (behind proxy)
            client_ip = request.headers.get("X-Forwarded-For")
            if client_ip:
                # X-Forwarded-For can contain multiple IPs, take the first one
                client_ip = client_ip.split(",")[0].strip()
            else:
                # fallback to direct client IP
                client_ip = request.client.host if request.client else None
        
        if not client_ip or client_ip == "127.0.0.1" or client_ip == "localhost":
            # local development - return mock data
            logger.info("local IP detected, returning mock geolocation data")
            return {
                "success": True,
                "country_code": "US",
                "country_name": "United States",
                "region": "California",
                "region_code": "CA",
                "city": "San Francisco",
                "suggested_regulation": RegulationType.CPRA.value,
                "applicable_regulations": [RegulationType.CCPA.value, RegulationType.CPRA.value],
                "regulation_info": get_regulation_metadata(RegulationType.CPRA),
                "note": "mock data for local development"
            }
        
        # detect jurisdiction using geolocation service
        result = await detect_jurisdiction_from_ip(client_ip)
        
        if not result["success"]:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=result.get("error", "geolocation detection failed")
            )
        
        # add regulation metadata for suggested regulation
        suggested_reg = RegulationType(result["suggested_regulation"])
        result["regulation_info"] = get_regulation_metadata(suggested_reg)
        
        logger.info(f"detected jurisdiction: {result['country_code']} -> {suggested_reg.value}")
        
        return result
    
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("error detecting jurisdiction")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"failed to detect jurisdiction: {str(e)}"
        ) from e


@router.get("/geo/regulations/{regulation_type}")
async def get_regulation_info(regulation_type: str):
    """
    get detailed information about a specific regulation
    
    useful for UI display and educational purposes
    
    args:
        regulation_type: GDPR, CCPA, CPRA, LGPD, PIPEDA, or UNSPECIFIED
    
    returns:
        regulation metadata including name, jurisdictions, effective date, etc.
    """
    try:
        # validate and convert regulation type
        try:
            reg_type = RegulationType(regulation_type.upper())
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"invalid regulation type: {regulation_type}. must be one of: GDPR, CCPA, CPRA, LGPD, PIPEDA, UNSPECIFIED"
            )
        
        # get regulation metadata
        info = get_regulation_metadata(reg_type)
        
        logger.info(f"retrieved regulation info for: {reg_type.value}")
        
        return {
            "regulation_type": reg_type.value,
            **info
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("error retrieving regulation info")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"failed to retrieve regulation info: {str(e)}"
        ) from e


@router.get("/geo/validate")
async def validate_jurisdiction_for_regulation(
    country_code: str,
    regulation_type: str
):
    """
    validate if a jurisdiction matches a regulation
    
    useful for form validation before policy creation
    
    args:
        country_code: ISO 3166-1 alpha-2 country code (e.g., US, BR, CA)
        regulation_type: GDPR, CCPA, CPRA, LGPD, PIPEDA
    
    returns:
        - is_valid: whether the jurisdiction matches the regulation
        - message: explanation of the validation result
    """
    try:
        # validate regulation type
        try:
            reg_type = RegulationType(regulation_type.upper())
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"invalid regulation type: {regulation_type}"
            )
        
        # validate country code format
        if not (len(country_code) == 2 and country_code.isupper()):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"invalid country code format: {country_code}. must be 2-letter ISO code"
            )
        
        # check if jurisdiction is valid for regulation
        is_valid = GeolocationService.validate_jurisdiction_for_regulation(
            country_code,
            reg_type
        )
        
        if is_valid:
            message = f"{country_code} is a valid jurisdiction for {reg_type.value}"
        else:
            applicable_regs = GeolocationService.get_applicable_regulations(country_code)
            applicable_names = [r.value for r in applicable_regs]
            message = f"{country_code} is not typically subject to {reg_type.value}. applicable regulations: {', '.join(applicable_names)}"
        
        logger.info(f"validated jurisdiction: {country_code} for {reg_type.value} = {is_valid}")
        
        return {
            "is_valid": is_valid,
            "country_code": country_code,
            "regulation_type": reg_type.value,
            "message": message,
            "applicable_regulations": [r.value for r in GeolocationService.get_applicable_regulations(country_code)]
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("error validating jurisdiction")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"failed to validate jurisdiction: {str(e)}"
        ) from e
