from datetime import datetime
from uuid import uuid4
from typing import Optional, List

class ConsentRecord:
    def __init__(
        self,
        user_id: str,
        user_id_hash: str,
        company_id: str,
        policy_id: str,
        policy_version: str,
        purposes: List[str],
        data_types: List[str],
        retention_period: str,
        status: str = "pending_anchor",
        proof_hash: Optional[str] = None,
        blockchain_tx_id: Optional[str] = None,
        merkle_path: Optional[List[str]] = None,
        merkle_root: Optional[str] = None,
        consent_id: Optional[str] = None,
        created_at: Optional[datetime] = None,
        anchored_at: Optional[datetime] = None,
        revoked: bool = False,
        revoked_at: Optional[datetime] = None,
        revocation_reason: Optional[str] = None,
        expires_at: Optional[datetime] = None,
    ):
        self.consent_id = consent_id or str(uuid4())
        self.user_id = user_id
        self.user_id_hash = user_id_hash
        self.company_id = company_id
        self.policy_id = policy_id
        self.policy_version = policy_version
        self.purposes = purposes
        self.data_types = data_types
        self.retention_period = retention_period
        self.status = status
        self.proof_hash = proof_hash
        self.blockchain_tx_id = blockchain_tx_id
        self.merkle_path = merkle_path
        self.merkle_root = merkle_root
        self.created_at = created_at or datetime.utcnow()
        self.anchored_at = anchored_at
        self.revoked = revoked
        self.revoked_at = revoked_at
        self.revocation_reason = revocation_reason
        self.expires_at = expires_at
    
    @classmethod
    def from_dict(cls, data: dict) -> "ConsentRecord":
        return cls(**data)
    
    def to_dict(self) -> dict:
        return {
            "consent_id": self.consent_id,
            "user_id": self.user_id,
            "user_id_hash": self.user_id_hash,
            "company_id": self.company_id,
            "policy_id": self.policy_id,
            "policy_version": self.policy_version,
            "purposes": self.purposes,
            "data_types": self.data_types,
            "retention_period": self.retention_period,
            "status": self.status,
            "proof_hash": self.proof_hash,
            "blockchain_tx_id": self.blockchain_tx_id,
            "merkle_path": self.merkle_path,
            "merkle_root": self.merkle_root,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "anchored_at": self.anchored_at.isoformat() if self.anchored_at else None,
            "revoked": self.revoked,
            "revoked_at": self.revoked_at.isoformat() if self.revoked_at else None,
            "revocation_reason": self.revocation_reason,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
        }