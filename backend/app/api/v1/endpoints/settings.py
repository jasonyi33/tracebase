from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
import logging
from datetime import datetime

from app.db.database import get_supabase
from app.core.security import get_current_user, verify_password, get_password_hash

logger = logging.getLogger(__name__)
router = APIRouter()

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    domain: Optional[str] = None
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    country: Optional[str] = None
    team_size: Optional[str] = None
    industry: Optional[str] = None

class CompanyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: str
    domain: Optional[str] = None
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    country: Optional[str] = None
    team_size: Optional[str] = None
    industry: Optional[str] = None
    created_at: str
    updated_at: str

class AccountUpdate(BaseModel):
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None
    two_factor_enabled: Optional[bool] = None
    email_notifications: Optional[bool] = None
    security_alerts: Optional[bool] = None

@router.get("/company")
async def get_company_settings(
    current_user: dict = Depends(get_current_user)
):
    """
    Get current company settings.
    Requires JWT token authentication (dashboard only).
    """
    try:
        company = current_user.get("company")
        if not company:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found"
            )
        return company
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to fetch company settings: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch company settings: {str(e)}"
        )

@router.put("/company")
async def update_company_settings(
    updates: CompanyUpdate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update company settings.
    Requires JWT token authentication (dashboard only).
    """
    try:
        supabase = get_supabase()
        company_id = current_user.get("company_id")
        
        # Build update dict with only provided fields
        update_data = updates.dict(exclude_unset=True)
        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields to update"
            )
        
        # Add updated_at timestamp
        update_data["updated_at"] = datetime.utcnow().isoformat()
        
        # Update company record
        response = supabase.table("companies")\
            .update(update_data)\
            .eq("id", company_id)\
            .execute()
        
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found"
            )
        
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update company settings: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update company settings: {str(e)}"
        )

@router.get("/account")
async def get_account_settings(
    current_user: dict = Depends(get_current_user)
):
    """
    Get current user account settings.
    Returns basic account info and preferences.
    """
    try:
        company = current_user.get("company")
        return {
            "email": company.get("email") if company else None,
            "two_factor_enabled": False,  # TODO: implement 2FA
            "email_notifications": True,
            "security_alerts": True
        }
    except Exception as e:
        logger.error(f"Failed to fetch account settings: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch account settings: {str(e)}"
        )

@router.put("/account")
async def update_account_settings(
    updates: AccountUpdate,
    current_user: dict = Depends(get_current_user)
):
    """
    Update account settings.
    Supports email change and password change via Supabase Auth.
    """
    try:
        supabase = get_supabase()
        user_id = current_user.get("user_id")
        
        # Handle password change via Supabase Auth
        if updates.current_password and updates.new_password:
            try:
                # Update password in Supabase Auth
                supabase.auth.update_user({
                    "password": updates.new_password
                })
            except Exception as e:
                logger.error(f"Password change failed: {str(e)}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Password change failed. Please verify your current password."
                )
        
        # Handle email change
        if updates.email:
            company_id = current_user.get("company_id")
            update_data = {
                "email": updates.email,
                "updated_at": datetime.utcnow().isoformat()
            }
            supabase.table("companies")\
                .update(update_data)\
                .eq("id", company_id)\
                .execute()
        
        company = current_user.get("company")
        return {
            "email": updates.email if updates.email else (company.get("email") if company else None),
            "two_factor_enabled": updates.two_factor_enabled if updates.two_factor_enabled is not None else False,
            "email_notifications": updates.email_notifications if updates.email_notifications is not None else True,
            "security_alerts": updates.security_alerts if updates.security_alerts is not None else True
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update account settings: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update account settings: {str(e)}"
        )

@router.post("/account/delete")
async def delete_account(
    current_user: dict = Depends(get_current_user)
):
    """
    Delete account.
    This is a destructive action that should require additional verification.
    PRD: Support account deletion for GDPR/CCPA compliance.
    """
    # TODO: implement account deletion
    # should soft-delete company and all related data
    # should revoke all API keys
    # should anonymize or delete all consent records
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Account deletion not yet implemented"
    )
