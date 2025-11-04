from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class PolicyBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=100, description="Policy name")
    description: str = Field(..., min_length=10, description="Policy description")
    available_purposes: List[str] = Field(..., description="Available consent purposes")
    available_data_types: List[str] = Field(..., description="Available data types")
    retention_periods: List[str] = Field(..., description="Available retention periods")

class PolicyCreate(PolicyBase):
    pass

class PolicyUpdate(PolicyBase):
    pass

class PolicyResponse(PolicyBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    company_id: UUID
    version: str
    created_at: datetime
    updated_at: datetime
    is_active: bool

class PolicyVersionInfo(BaseModel):
    version: str
    created_at: datetime