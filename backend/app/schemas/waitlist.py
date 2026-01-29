from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime
from uuid import UUID


class WaitlistCreate(BaseModel):
    """Schema for creating a new waitlist entry"""
    email: EmailStr
    name: str


class WaitlistResponse(BaseModel):
    """Schema for waitlist response"""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    name: str
    created_at: datetime


class WaitlistError(BaseModel):
    """Schema for waitlist error response"""
    detail: str
