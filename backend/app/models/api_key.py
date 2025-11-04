from datetime import datetime
from uuid import uuid4
from typing import Optional

class ApiKey:
    def __init__(
        self,
        company_id: str,
        name: str,
        key_prefix: str,
        key_hash: str,
        key_type: str,
        environment: str,
        api_key_id: Optional[str] = None,
        key_lookup: Optional[str] = None,
        created_at: Optional[datetime] = None,
        last_used_at: Optional[datetime] = None,
        revoked: bool = False,
        revoked_at: Optional[datetime] = None
    ):
        self.id = api_key_id or str(uuid4())
        self.company_id = company_id
        self.name = name
        self.key_prefix = key_prefix
        self.key_hash = key_hash
        self.key_lookup = key_lookup
        self.type = key_type
        self.environment = environment
        self.created_at = created_at or datetime.utcnow()
        self.last_used_at = last_used_at
        self.revoked = revoked
        self.revoked_at = revoked_at
    
    @classmethod
    def from_dict(cls, data: dict) -> "ApiKey":
        return cls(**data)
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "company_id": self.company_id,
            "name": self.name,
            "key_prefix": self.key_prefix,
            "key_hash": self.key_hash,
            "key_lookup": self.key_lookup,
            "type": self.type,
            "environment": self.environment,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "last_used_at": self.last_used_at.isoformat() if self.last_used_at else None,
            "revoked": self.revoked,
            "revoked_at": self.revoked_at.isoformat() if self.revoked_at else None
        }