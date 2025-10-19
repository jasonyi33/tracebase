from datetime import datetime
from uuid import uuid4
from typing import Optional

class Company:
    def __init__(
        self,
        name: str,
        email: str,
        domain: Optional[str] = None,
        logo_url: Optional[str] = None,
        company_id: Optional[str] = None,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None
    ):
        self.id = company_id or str(uuid4())
        self.name = name
        self.email = email
        self.domain = domain
        self.logo_url = logo_url
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or self.created_at
    
    @classmethod
    def from_dict(cls, data: dict) -> "Company":
        return cls(**data)
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "domain": self.domain,
            "logo_url": self.logo_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }