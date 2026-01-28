from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr
from typing import Optional
import logging
from datetime import datetime
try:
    from gotrue.errors import AuthApiError
except ImportError:
    from supabase import AuthApiError

from app.core.security import create_access_token
from app.db.database import get_supabase

logger = logging.getLogger(__name__)

router = APIRouter()

# Request/Response models
class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    company_name: str
    full_name: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict
    company: dict

class RefreshRequest(BaseModel):
    refresh_token: str

@router.post("/auth/signup", response_model=AuthResponse)
def signup(request: SignupRequest):
    """
    Register a new company account with Supabase Auth
    
    PRD FR-37, FR-38: Use Supabase Auth with email/password authentication
    """
    try:
        supabase = get_supabase()
        
        # Create auth user in Supabase
        auth_response = supabase.auth.sign_up({
            "email": request.email,
            "password": request.password,
            "options": {
                "data": {
                    "full_name": request.full_name,
                    "company_name": request.company_name
                }
            }
        })
        
        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create account"
            )
        
        # Create company record
        company_data = {
            "id": auth_response.user.id,  # Use auth user ID as company ID
            "name": request.company_name,
            "email": request.email,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
        
        company_response = supabase.table("companies").insert(company_data).execute()
        
        if not company_response.data:
            # Rollback auth user if company creation fails
            logger.error(f"Failed to create company record for user {auth_response.user.id}")
            
            # Attempt to delete the orphaned auth user
            if auth_response and auth_response.user and auth_response.user.id:
                try:
                    supabase.auth.admin.delete_user(auth_response.user.id)
                    logger.info(f"Successfully rolled back auth user {auth_response.user.id}")
                except Exception as rollback_error:
                    logger.error(f"Failed to rollback auth user {auth_response.user.id}: {str(rollback_error)}")
            
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create company record"
            )
        
        # Generate access token
        access_token = create_access_token(subject=auth_response.user.id)
        
        return AuthResponse(
            access_token=access_token,
            user={
                "id": auth_response.user.id,
                "email": auth_response.user.email,
                "full_name": request.full_name
            },
            company=company_response.data[0]
        )
        
    except Exception as e:
        # Log full exception with stack trace for internal diagnostics
        logger.exception("Signup error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Signup failed"
        ) from e

@router.post("/auth/login", response_model=AuthResponse)
def login(request: LoginRequest):
    """
    Authenticate user with email/password via Supabase Auth
    
    PRD FR-37: Dashboard MUST use Supabase Auth with email/password authentication
    """
    try:
        supabase = get_supabase()
        
        # Authenticate with Supabase
        auth_response = supabase.auth.sign_in_with_password({
            "email": request.email,
            "password": request.password
        })
        
        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Get company record
        company_response = supabase.table("companies").select("*").eq("id", auth_response.user.id).execute()
        
        if not company_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company record not found"
            )
        
        # Generate access token
        access_token = create_access_token(subject=auth_response.user.id)
        
        # Safely extract full_name from user_metadata
        full_name = None
        if auth_response.user.user_metadata and isinstance(auth_response.user.user_metadata, dict):
            full_name = auth_response.user.user_metadata.get("full_name")
        
        return AuthResponse(
            access_token=access_token,
            user={
                "id": auth_response.user.id,
                "email": auth_response.user.email,
                "full_name": full_name
            },
            company=company_response.data[0]
        )
        
    except HTTPException:
        raise
    except AuthApiError as auth_err:
        if auth_err.status in (status.HTTP_400_BAD_REQUEST, status.HTTP_401_UNAUTHORIZED):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            ) from auth_err
        logger.exception("Supabase login failure")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable",
        ) from auth_err
    except Exception as unexpected:
        logger.exception("Unexpected login failure")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Authentication service unavailable",
        ) from unexpected

@router.post("/auth/logout")
def logout():
    """
    Logout user (client-side token removal)
    """
    return {"message": "Logged out successfully"}

@router.post("/auth/refresh")
def refresh_token(request: RefreshRequest):
    """
    Refresh access token using Supabase refresh token
    
    PRD FR-37: Support token refresh for session management
    """
    try:
        supabase = get_supabase()
        
        # Refresh session with Supabase
        auth_response = supabase.auth.refresh_session(request.refresh_token)
        
        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token"
            )
        
        # Generate new access token
        access_token = create_access_token(subject=auth_response.user.id)
        
        return {
            "access_token": access_token,
            "token_type": "bearer"
        }
        
    except HTTPException:
        raise
    except AuthApiError as auth_err:
        if auth_err.status in (status.HTTP_400_BAD_REQUEST, status.HTTP_401_UNAUTHORIZED):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            ) from auth_err
        logger.exception("Supabase refresh failure")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable",
        ) from auth_err
    except Exception as unexpected:
        logger.exception("Unexpected refresh failure")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Authentication service unavailable",
        ) from unexpected

@router.post("/auth/reset-password")
def reset_password(email: EmailStr):
    """
    Send password reset email
    
    PRD FR-39: Dashboard MUST support password reset via email
    """
    try:
        supabase = get_supabase()
        
        # Send password reset email
        supabase.auth.reset_password_for_email(email)
        
        return {"message": "Password reset email sent"}
        
    except Exception as err:
        logger.exception("Password reset error")
        # Keep the wording to avoid enumeration but expose the failure via status code.
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="If the email exists, a password reset link has been sent",
        ) from err
