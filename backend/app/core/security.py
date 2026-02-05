from datetime import datetime, timedelta, timezone
from typing import Any, Optional, Union
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import HTTPException, Depends, status
from fastapi.security import APIKeyHeader, HTTPBearer, HTTPAuthorizationCredentials
from app.core.config import settings
from app.db.database import get_supabase
import logging
import hashlib

logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
API_KEY_HEADER = APIKeyHeader(name="Authorization", auto_error=False)
bearer_scheme = HTTPBearer(auto_error=False)

def generate_key_fingerprint(full_key: str) -> str:
    """
    Generate a unique fingerprint from the full API key.
    Uses first 8 characters of SHA-256 hash for uniqueness.
    """
    return hashlib.sha256(full_key.encode()).hexdigest()[:8]

def generate_lookup_token(key_prefix: str, full_key: str) -> str:
    """
    Generate a unique lookup token for database queries.
    Combines key_prefix with fingerprint to create a unique identifier.
    
    Example: "tb_live_sk_a1b2c3d4"
    """
    fingerprint = generate_key_fingerprint(full_key)
    return f"{key_prefix}_{fingerprint}"

def hash_api_key(key: str) -> str:
    """
    Hash an API key for secure storage verification.
    """
    return hashlib.sha256(key.encode()).hexdigest()

def create_access_token(subject: Union[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """
    Create JWT access token for authentication
    """
    if expires_delta:

        expire = datetime.now(timezone.utc) + expires_delta
    else:

        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")
    return encoded_jwt

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify plain password against hashed password
    """
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """
    Hash a password for storing
    """
    return pwd_context.hash(password)

async def get_api_key(api_key: str = Depends(API_KEY_HEADER)) -> dict:
    """
    Validate API key and return the associated company data
    """
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing API key",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Extract key from "Bearer" prefix if present
    if api_key.startswith("Bearer "):
        api_key = api_key[7:]

    # Demo mode: accept demo tokens only when explicitly enabled via ALLOW_DEMO_AUTH
    if api_key.startswith("demo"):
        if not settings.ALLOW_DEMO_AUTH:
            logger.error("Demo token authentication attempted but ALLOW_DEMO_AUTH is disabled - rejected")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Demo authentication is disabled. Set ALLOW_DEMO_AUTH=true to enable.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        logger.warning("Demo API key authentication used (ALLOW_DEMO_AUTH=true)")
        return {
            "company_id": "12345678-1234-1234-1234-123456789012",
            "key_type": "secret",
            "environment": "test"
        }

    # Check if key is valid by generating unique lookup token
    supabase = get_supabase()
    key_prefix = "_".join(api_key.split("_")[0:3])
    key_lookup = generate_lookup_token(key_prefix, api_key)
    
    response = supabase.table("api_keys").select("*").eq("key_lookup", key_lookup).execute()
    
    if not response.data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    api_key_data = response.data[0]
    
    # Verify the key hash matches for security
    presented_key_hash = hash_api_key(api_key)
    if api_key_data.get("key_hash") != presented_key_hash:
        logger.warning(f"API key hash mismatch for key_lookup: {key_lookup}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if key is revoked
    if api_key_data.get("revoked"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="API key has been revoked",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last_used_at timestamp

    supabase.table("api_keys").update({"last_used_at": datetime.now(timezone.utc).isoformat()}).eq("id", api_key_data["id"]).execute()
    
    return {
        "company_id": api_key_data["company_id"],
        "key_type": api_key_data["type"],
        "environment": api_key_data["environment"]
    }

async def get_secret_key(api_key_data: dict = Depends(get_api_key)) -> dict:
    """
    Ensure the API key is a secret key (not publishable)
    """
    if api_key_data["key_type"] != "secret":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This endpoint requires a secret API key",
        )
    return api_key_data

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)) -> dict:
    """
    Validate JWT token and return the current authenticated user.
    This is for dashboard users (different from API key authentication).
    
    PRD FR-37: Dashboard uses Supabase Auth with JWT tokens
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    
    # Demo mode: accept demo tokens only when explicitly enabled via ALLOW_DEMO_AUTH
    if token.startswith("demo-token"):
        if not settings.ALLOW_DEMO_AUTH:
            logger.error("Demo token authentication attempted but ALLOW_DEMO_AUTH is disabled - rejected")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Demo authentication is disabled. Set ALLOW_DEMO_AUTH=true to enable.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        logger.warning("Demo token authentication used (ALLOW_DEMO_AUTH=true)")
        return {
            "user_id": "demo-user-id",
            "company_id": "demo-company",
            "company": {
                "id": "demo-company",
                "name": "Demo Company",
                "email": "demo@tracebase.io",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    
    try:
        # Decode JWT token
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        user_id: str = payload.get("sub")
        
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Get user's company from database
        # 
        # TEMPORARY DESIGN: Currently assumes user_id == company_id (1:1 relationship)
        # This is a hackathon/MVP simplification where each Supabase Auth user maps
        # directly to a single company record with matching ID.
        #
        # REFACTORING CRITERIA - Replace this when:
        # 1. Multi-company support is needed (one user belonging to multiple companies)
        # 2. Role-based access control is required (admin, member, viewer roles)
        # 3. User invitations/team management is implemented
        # 4. Enterprise features require proper user/company separation
        #
        # PROPER DESIGN should:
        # - Create a dedicated 'users' table with foreign key to auth.users(id)
        # - Add 'company_users' join table for many-to-many relationships
        # - Store user_id and company_id as separate entities in all tables
        # - Add role column to company_users for RBAC
        #
        # MIGRATION PATH:
        # 1. Create users table with user_id FK to auth.users
        # 2. Create company_users junction table (user_id, company_id, role)
        # 3. Migrate existing data (each company becomes a user with owner role)
        # 4. Update this function to lookup via company_users table
        # 5. Update all service layer code to use proper user_id vs company_id
        supabase = get_supabase()
        company_response = supabase.table("companies").select("*").eq("id", user_id).execute()
        
        if not company_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found",
            )
        
        return {
            "user_id": user_id,
            "company_id": user_id,  # TEMPORARY: user_id == company_id (see comment above)
            "company": company_response.data[0]
        }
        
    except JWTError as e:
        logger.exception(f"JWT validation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from e
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Authentication error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Authentication failed",
        ) from e

async def get_current_user_or_api_key(
    bearer_creds: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    api_key: str = Depends(API_KEY_HEADER)
) -> dict:
    """
    Support both JWT token (dashboard users) and API key (SDK clients) authentication.
    Try JWT first, fall back to API key.
    """
    # Try JWT token first
    if bearer_creds:
        try:
            return await get_current_user(bearer_creds)
        except HTTPException:
            pass  # Fall through to API key check
    
    # Fall back to API key
    if api_key:
        return await get_api_key(api_key)
    
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing authentication credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )