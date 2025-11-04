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
        update_data = updates.model_dump(exclude_unset=True)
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
    Returns user-specific account info and preferences (not company data).
    """
    try:
        # Return user-specific email from auth, not company email
        user_email = (
            current_user.get("email")
            or current_user.get("user_metadata", {}).get("email")
            or current_user.get("company", {}).get("email")
        )
        return {
            "email": user_email,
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
    Updates user auth record, NOT company data.
    """
    try:
        supabase = get_supabase()
        user_id = current_user.get("user_id")
        company_id = current_user.get("company_id")
        
        # Handle password change via Supabase Auth
        if updates.current_password and updates.new_password:
            try:
                # SECURITY: Re-authenticate user before allowing password change
                # Get user's email for re-authentication
                user_email = (
                    current_user.get("email")
                    or current_user.get("user_metadata", {}).get("email")
                    or current_user.get("company", {}).get("email")
                )
                
                if not user_email:
                    # Fallback: fetch email from Supabase
                    user_response = supabase.table("companies").select("email").eq("id", company_id).execute()
                    if user_response.data:
                        user_email = user_response.data[0].get("email")
                
                if not user_email:
                    logger.error(f"Cannot verify password change: email not found for user {user_id}")
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Cannot verify password change: user email not found"
                    )
                
                # Re-authenticate by attempting sign-in with current password
                try:
                    auth_response = supabase.auth.sign_in_with_password({
                        "email": user_email,
                        "password": updates.current_password
                    })
                    
                    if not auth_response.user:
                        raise ValueError("Re-authentication failed")
                    
                    logger.info(f"User {user_id} successfully re-authenticated for password change")
                    
                except Exception as auth_error:
                    logger.warning(f"Re-authentication failed for user {user_id}: {str(auth_error)}")
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Current password is incorrect. Please verify your current password."
                    )
                
                # Update password in Supabase Auth (only after successful re-authentication)
                supabase.auth.update_user({
                    "password": updates.new_password
                })
                
                logger.info(f"Password successfully updated for user {user_id}")
                
            except HTTPException:
                raise
            except Exception as e:
                logger.error(f"Password change failed: {str(e)}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Password change failed. Please try again."
                )
        
        # Handle email change via Supabase Auth (not companies table)
        updated_email = None
        if updates.email:
            try:
                # Update email in Supabase Auth user record
                auth_response = supabase.auth.update_user({
                    "email": updates.email
                })
                updated_email = updates.email
                logger.info(f"Successfully updated email for user {user_id}")
            except Exception as e:
                logger.error(f"Email change failed for user {user_id}: {str(e)}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Email change failed: {str(e)}"
                )
        
        # Return updated account settings with user email (not company email)
        user_email = (
            updated_email
            or current_user.get("email")
            or current_user.get("user_metadata", {}).get("email")
            or current_user.get("company", {}).get("email")
        )
        return {
            "email": user_email,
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
