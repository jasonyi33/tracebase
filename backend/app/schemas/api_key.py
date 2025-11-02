from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime

class ApiKeyCreate(BaseModel):
    """Schema for creating a new API key"""
    name: str = Field(..., description="Name/description for the API key")
    type: str = Field(..., description="Type of key: 'publishable' or 'secret'", pattern="^(publishable|secret)$")
    environment: str = Field(..., description="Environment: 'test' or 'live'", pattern="^(test|live)$")

class ApiKeyResponse(BaseModel):
    """Schema for API key response"""
    model_config = ConfigDict(from_attributes=True)

    id: str
    company_id: str
    name: str
    key_prefix: str
    key_hash: str
    type: str
    environment: str
    created_at: str
    last_used_at: Optional[str] = None
    revoked: bool = False
    revoked_at: Optional[str] = None

class ApiKeyWithFullKey(ApiKeyResponse):
    """Schema for API key response that includes the full key (only returned on creation)"""
    full_key: str = Field(..., description="The full API key - only shown once on creation")
