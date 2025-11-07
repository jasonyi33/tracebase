from fastapi import APIRouter, Depends, HTTPException, Body
from typing import Optional
from starlette import status
from app.services.consent_service import ConsentService
from app.api.v1.deps import get_consent_service
from app.core.security import get_api_key

router = APIRouter()

@router.post("/ccpa/do-not-sell")
async def do_not_sell_request(
    user_id: str = Body(..., embed=True),
    api_key_data: dict = Depends(get_api_key),
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Handle a CCPA "Do Not Sell My Personal Information" request.
    
    This endpoint can be called with either publishable or secret API keys.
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
async def deletion_request(
    user_id: str = Body(..., embed=True),
    api_key_data: dict = Depends(get_api_key),
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Handle a CCPA deletion request.
    
    This endpoint can be called with either publishable or secret API keys.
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