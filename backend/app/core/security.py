from datetime import datetime, timedelta
from typing import Any, Optional, Union
from jose import jwt
from passlib.context import CryptContext
from fastapi import HTTPException, Depends, status
from fastapi.security import APIKeyHeader
from app.core.config import settings
from app.db.database import get_supabase

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
API_KEY_HEADER = APIKeyHeader(name="Authorization", auto_error=False)

def create_access_token(subject: Union[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """
    Create JWT access token for authentication
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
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
    
    # Check if key is valid
    supabase = get_supabase()
    key_prefix = "_".join(api_key.split("_")[0:3])
    response = supabase.table("api_keys").select("*").eq("key_prefix", key_prefix).execute()
    
    if not response.data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    api_key_data = response.data[0]
    
    # Check if key is revoked
    if api_key_data.get("revoked"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="API key has been revoked",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last_used_at timestamp
    supabase.table("api_keys").update({"last_used_at": datetime.utcnow().isoformat()}).eq("id", api_key_data["id"]).execute()
    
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