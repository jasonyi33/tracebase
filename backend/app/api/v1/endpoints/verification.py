from fastapi import APIRouter, Depends, HTTPException, Body
from typing import List, Optional
from starlette import status
from app.services.consent_service import ConsentService
from app.api.v1.deps import get_consent_service
from app.core.security import get_api_key, get_secret_key

router = APIRouter()

@router.get("/verify/{consent_id}")
async def verify_consent(
    consent_id: str,
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Public endpoint to verify a specific consent record.
    
    This endpoint does not require authentication.
    """
    try:
        result = await consent_service.verify_consent(consent_id)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Verification failed: {str(e)}"
        )

@router.post("/verify/dataset")
async def verify_dataset(
    user_ids: List[str] = Body(..., embed=True),
    required_purposes: List[str] = Body(..., embed=True),
    required_data_types: List[str] = Body(..., embed=True),
    api_key_data: dict = Depends(get_secret_key),  # Secret key required
    consent_service: ConsentService = Depends(get_consent_service)
):
    """
    Verify consent coverage for a dataset.
    
    This endpoint requires a secret API key.
    """
    try:
        # Limit the number of user IDs to prevent abuse
        if len(user_ids) > 10000:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum of 10,000 user IDs can be verified in a single request"
            )
        
        result = await consent_service.verify_dataset(
            user_ids=user_ids,
            required_purposes=required_purposes,
            required_data_types=required_data_types,
            company_id=api_key_data["company_id"]
        )
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Dataset verification failed: {str(e)}"
        )