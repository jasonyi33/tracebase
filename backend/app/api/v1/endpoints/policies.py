from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
from app.schemas.policy import PolicyCreate, PolicyUpdate, PolicyResponse
from app.services.policy_service import PolicyService
from app.core.security import get_secret_key
from starlette import status

router = APIRouter()
policy_service = PolicyService()

@router.post("/policies", response_model=PolicyResponse, status_code=status.HTTP_201_CREATED)
async def create_policy(
    policy_data: PolicyCreate,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Create a new consent policy.
    
    This endpoint requires a secret API key.
    """
    try:
        policy = await policy_service.create_policy(policy_data.dict(), api_key_data["company_id"])
        return policy.to_dict()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create policy: {str(e)}"
        )

@router.get("/policies", response_model=dict)
async def list_policies(
    active_only: bool = False,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    List consent policies for a company.
    
    This endpoint requires a secret API key.
    """
    try:
        result = await policy_service.list_policies(
            company_id=api_key_data["company_id"],
            active_only=active_only,
            limit=limit,
            offset=offset
        )
        
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list policies: {str(e)}"
        )

@router.get("/policies/{policy_id}", response_model=PolicyResponse)
async def get_policy(
    policy_id: str,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Get details of a specific consent policy.
    
    This endpoint requires a secret API key.
    """
    try:
        policy = await policy_service.get_policy(policy_id, api_key_data["company_id"])
        if not policy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Policy with ID {policy_id} not found"
            )
        
        return policy.to_dict()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve policy: {str(e)}"
        )

@router.put("/policies/{policy_id}", response_model=PolicyResponse)
async def update_policy(
    policy_id: str,
    policy_data: PolicyUpdate,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Update an existing consent policy (creates a new version).
    
    This endpoint requires a secret API key.
    """
    try:
        updated_policy = await policy_service.update_policy(
            policy_id,
            policy_data.dict(),
            api_key_data["company_id"]
        )
        
        return updated_policy.to_dict()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update policy: {str(e)}"
        )

@router.delete("/policies/{policy_id}", response_model=PolicyResponse)
async def deactivate_policy(
    policy_id: str,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Deactivate a consent policy.
    
    This endpoint requires a secret API key.
    """
    try:
        deactivated_policy = await policy_service.deactivate_policy(
            policy_id,
            api_key_data["company_id"]
        )
        
        return deactivated_policy.to_dict()
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to deactivate policy: {str(e)}"
        )