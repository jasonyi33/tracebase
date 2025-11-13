from fastapi import APIRouter, Depends, HTTPException, Body, Query, Request
from typing import Optional
from starlette import status
from app.services.consent_service import ConsentService
from app.services.ccpa_service import CCPAService
from app.api.v1.deps import get_consent_service, get_ccpa_service
from app.core.security import get_api_key
from app.schemas.ccpa import CCPAUserDataExport, CCPAResponse
from app.core.rate_limit import limiter, dynamic_rate_limit

router = APIRouter()

@router.post("/ccpa/do-not-sell")
@limiter.limit(dynamic_rate_limit)
async def do_not_sell_request(
    request: Request,
    user_id: str = Body(..., embed=True),
    api_key_data: dict = Depends(get_api_key),
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Handle a CCPA "Do Not Sell My Personal Information" request.

    This endpoint can be called with either publishable or secret API keys.
    Rate limited based on API key type.
    """
    try:
        # This is equivalent to revoking all consents for this user
        # with the specific reason set to "ccpa_do_not_sell"
        result = await consent_service.batch_revoke_user_consents(
            user_id=user_id,
            company_id=api_key_data["company_id"],
            reason="ccpa_do_not_sell"
        )
        
        return {
            "success": True,
            "message": "CCPA Do Not Sell request processed successfully",
            "revoked_consents": result["revoked_count"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process CCPA Do Not Sell request: {str(e)}"
        )

@router.post("/ccpa/deletion-request")
@limiter.limit(dynamic_rate_limit)
async def deletion_request(
    request: Request,
    user_id: str = Body(..., embed=True),
    api_key_data: dict = Depends(get_api_key),
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Handle a CCPA deletion request.

    This endpoint can be called with either publishable or secret API keys.
    Rate limited based on API key type.
    """
    try:
        # This is equivalent to revoking all consents for this user
        # with the specific reason set to "ccpa_deletion_request"
        result = await consent_service.batch_revoke_user_consents(
            user_id=user_id,
            company_id=api_key_data["company_id"],
            reason="ccpa_deletion_request"
        )

        return {
            "success": True,
            "message": "CCPA Deletion request processed successfully",
            "revoked_consents": result["revoked_count"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process CCPA Deletion request: {str(e)}"
        )


@router.get("/ccpa/user-data/{user_id}", response_model=CCPAUserDataExport)
@limiter.limit(dynamic_rate_limit)
async def get_user_data(
    request: Request,
    user_id: str,
    include_policies: bool = Query(True, description="Include full policy details in export"),
    api_key_data: dict = Depends(get_api_key),
    ccpa_service: CCPAService = Depends(get_ccpa_service)
):
    """
    CCPA Right to Know - Export all user data.

    Implements CCPA Section 1798.110 requirement for businesses
    to disclose personal information collected about consumers.

    This endpoint returns:
    - All consent events for the user
    - Associated policy details (optional)
    - Data summary statistics
    - Information about CCPA rights

    Rate limited based on API key type:
    - Publishable keys (pk_*): 100 requests/minute
    - Secret keys (sk_*): 1000 requests/minute

    Args:
        user_id: The user ID to export data for
        include_policies: Whether to include full policy details (default: True)

    Returns:
        Complete JSON export of all user data

    Raises:
        404: User has no consent records
        401: Missing or invalid API key
        403: API key doesn't have permission for this user/company
        429: Rate limit exceeded
        500: Server error during export
    """
    try:
        export_data = await ccpa_service.get_user_data_export(
            user_id=user_id,
            company_id=api_key_data["company_id"],
            include_policies=include_policies
        )

        return export_data

    except ValueError as e:
        # User not found or no consent records
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate data export: {str(e)}"
        )