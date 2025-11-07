from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime
from uuid import UUID
from enum import Enum

class RegulationType(str, Enum):
    """Regulation types supported by Tracebase."""
    GDPR = "GDPR"
    CCPA = "CCPA"
    CPRA = "CPRA"
    LGPD = "LGPD"
    PIPEDA = "PIPEDA"
    UNSPECIFIED = "UNSPECIFIED"

class LegalBasis(str, Enum):
    """Legal bases for data processing (GDPR/LGPD)."""
    CONSENT = "consent"
    CONTRACT = "contract"
    LEGAL_OBLIGATION = "legal_obligation"
    VITAL_INTERESTS = "vital_interests"
    PUBLIC_TASK = "public_task"
    LEGITIMATE_INTERESTS = "legitimate_interests"

class PolicyBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=100, description="Policy name")
    description: str = Field(..., min_length=10, description="Policy description")
    available_purposes: List[str] = Field(..., description="Available consent purposes")
    available_data_types: List[str] = Field(..., description="Available data types")
    retention_periods: List[str] = Field(..., description="Available retention periods")

    # Multi-regulation fields
    regulation_type: RegulationType = Field(
        default=RegulationType.UNSPECIFIED,
        description="Privacy regulation this policy complies with"
    )
    legal_basis: Optional[LegalBasis] = Field(
        None,
        description="Legal basis for processing (required for GDPR/LGPD)"
    )
    is_sensitive_data: bool = Field(
        default=False,
        description="Whether this policy covers sensitive/special category data"
    )
    minimum_consent_age: int = Field(
        default=16,
        ge=13,
        le=18,
        description="Minimum age for consent (13-18)"
    )
    user_rights: List[str] = Field(
        default=["access", "deletion"],
        description="User rights supported by this policy"
    )
    applicable_jurisdictions: List[str] = Field(
        default=[],
        description="Jurisdictions where this policy applies (e.g., ['EU', 'US-CA'])"
    )
    privacy_notice_url: Optional[str] = Field(
        None,
        description="URL to full privacy notice"
    )
    privacy_contact_email: Optional[str] = Field(
        None,
        description="Email contact for privacy inquiries"
    )

    # Regulation-specific metadata (JSONB)
    gdpr_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="GDPR-specific metadata (cross-border transfers, DPO, etc.)"
    )
    ccpa_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="CCPA-specific metadata (PI categories, sale status, etc.)"
    )
    lgpd_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="LGPD-specific metadata (Brazilian requirements)"
    )
    pipeda_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="PIPEDA-specific metadata (Canadian requirements)"
    )
    compliance_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="Additional compliance metadata"
    )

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
    effective_date: Optional[datetime] = None
    last_reviewed_date: Optional[datetime] = None

class PolicyVersionInfo(BaseModel):
    version: str
    created_at: datetime
