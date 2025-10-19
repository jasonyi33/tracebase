from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
import uuid
from app.schemas.consent import ConsentCreate, ConsentResponse, ConsentDetail, ConsentRevoke, ConsentBatchRevoke, ConsentBatchRevokeResponse
from app.services.consent_service import ConsentService
from app.core.security import get_api_key, get_secret_key

router = APIRouter()
consent_service = ConsentService()

@router.post("/consent", response_model=ConsentResponse, status_code=status.HTTP_201_CREATED)
async def create_consent(
    consent_data: ConsentCreate,
    api_key_data: dict = Depends(get_api_key)
):
    """
    Record a new consent event.
    
    This endpoint can be called with either publishable or secret API keys.
    """
    try:
        consent = await consent_service.create_consent(consent_data.dict(), api_key_data["company_id"])
        return {
            "consent_id": consent.consent_id,
            "status": consent.status,
            "created_at": consent.created_at
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create consent: {str(e)}"
        )

@router.get("/consent/{consent_id}", response_model=ConsentDetail)
async def get_consent(
    consent_id: str,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Get details of a specific consent record.
    
    This endpoint requires a secret API key.
    """
    try:
        consent = await consent_service.get_consent(consent_id)
        if not consent:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Consent record with ID {consent_id} not found"
            )
        
        # Verify that the consent belongs to the company
        if consent.company_id != api_key_data["company_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this consent record"
            )
        
        return consent.to_dict()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve consent: {str(e)}"
        )

@router.delete("/consent/{consent_id}", response_model=ConsentDetail)
async def revoke_consent(
    consent_id: str,
    revoke_data: ConsentRevoke,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Revoke a specific consent record.
    
    This endpoint requires a secret API key.
    """
    try:
        # First, get the consent to verify it belongs to this company
        consent = await consent_service.get_consent(consent_id)
        if not consent:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Consent record with ID {consent_id} not found"
            )
        
        if consent.company_id != api_key_data["company_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to revoke this consent record"
            )
        
        # Revoke the consent
        revoked_consent = await consent_service.revoke_consent(consent_id, revoke_data.reason)
        return revoked_consent.to_dict()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to revoke consent: {str(e)}"
        )

@router.post("/consent/batch-revoke", response_model=ConsentBatchRevokeResponse)
async def batch_revoke_consents(
    revoke_data: ConsentBatchRevoke,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Revoke all consent records for a specific user.
    
    This endpoint requires a secret API key.
    """
    try:
        result = await consent_service.batch_revoke_user_consents(
            revoke_data.user_id,
            api_key_data["company_id"],
            revoke_data.reason
        )
        
        # Convert UUID objects to strings if needed
        consent_ids = [str(cid) if not isinstance(cid, str) else cid for cid in result["consent_ids"]]
        
        return {
            "revoked_count": result["revoked_count"],
            "consent_ids": consent_ids
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to batch revoke consents: {str(e)}"
        )

@router.get("/consent", response_model=dict)
async def list_consents(
    user_id: Optional[str] = None,
    policy_id: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
    cursor: Optional[int] = None,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    List consent records with optional filtering.
    
    This endpoint requires a secret API key.
    """
    try:
        result = await consent_service.list_consents(
            company_id=api_key_data["company_id"],
            user_id=user_id,
            policy_id=policy_id,
            status=status,
            limit=limit,
            cursor=cursor
        )
        
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list consents: {str(e)}"
        )