from datetime import datetime
from uuid import uuid4
from typing import Optional, List, Dict, Any
from urllib.parse import urlparse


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
        # Per-record provenance fields for asset-level consent tracking
        source_url: Optional[str] = None,
        source_domain: Optional[str] = None,
        asset_id: Optional[str] = None,
        asset_type: Optional[str] = None,
        asset_metadata: Optional[Dict[str, Any]] = None,
        content_hash: Optional[str] = None,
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
        # Per-record provenance fields
        self.source_url = source_url
        self.source_domain = source_domain or self._extract_domain(source_url)
        self.asset_id = asset_id
        self.asset_type = asset_type
        self.asset_metadata = asset_metadata
        self.content_hash = content_hash

    @staticmethod
    def _extract_domain(url: Optional[str]) -> Optional[str]:
        """Extract domain from URL for opt-out matching."""
        if not url:
            return None
        try:
            parsed = urlparse(url)
            domain = parsed.netloc or parsed.path.split("/")[0]
            # Remove www. prefix for consistent matching
            if domain.startswith("www."):
                domain = domain[4:]
            return domain.lower() if domain else None
        except Exception:
            return None
    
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
            # Per-record provenance fields
            "source_url": self.source_url,
            "source_domain": self.source_domain,
            "asset_id": self.asset_id,
            "asset_type": self.asset_type,
            "asset_metadata": self.asset_metadata,
            "content_hash": self.content_hash,
        }