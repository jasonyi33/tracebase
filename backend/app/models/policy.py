from datetime import datetime
from uuid import uuid4
from typing import Optional, List

class ConsentPolicy:
    def __init__(
        self,
        company_id: str,
        name: str,
        description: str,
        version: str,
        available_purposes: List[str],
        available_data_types: List[str],
        retention_periods: List[str],
        policy_id: Optional[str] = None,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
        is_active: bool = True
    ):
        self.policy_id = policy_id or str(uuid4())
        self.company_id = company_id
        self.name = name
        self.description = description
        self.version = version
        self.available_purposes = available_purposes
        self.available_data_types = available_data_types
        self.retention_periods = retention_periods
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or self.created_at
        self.is_active = is_active
    
    @classmethod
    def from_dict(cls, data: dict) -> "ConsentPolicy":
        return cls(**data)
    
    def to_dict(self) -> dict:
        return {
            "id": self.policy_id,
            "company_id": self.company_id,
            "name": self.name,
            "description": self.description,
            "version": self.version,
            "available_purposes": self.available_purposes,
            "available_data_types": self.available_data_types,
            "retention_periods": self.retention_periods,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "is_active": self.is_active
        }