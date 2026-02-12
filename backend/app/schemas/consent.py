from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any
from datetime import datetime
from uuid import UUID
from enum import Enum
import re

class ConsentPurposeEnum:
    ML_TRAINING = "ml_training"
    ANALYTICS = "analytics"
    PRODUCT_IMPROVEMENT = "product_improvement"
    MARKETING = "marketing"
    RESEARCH = "research"

class DataTypeEnum:
    CHAT_MESSAGES = "chat_messages"
    USER_PROFILE = "user_profile"
    BEHAVIORAL_DATA = "behavioral_data"
    USAGE_STATISTICS = "usage_statistics"
    GENERATED_CONTENT = "generated_content"
    VOICE_RECORDINGS = "voice_recordings"

class RetentionPeriodEnum:
    DAYS_30 = "30_days"
    DAYS_90 = "90_days"
    YEARS_1 = "1_year"
    YEARS_2 = "2_years"
    YEARS_5 = "5_years"
    INDEFINITE = "indefinite"

class ConsentStatusEnum:
    PENDING_ANCHOR = "pending_anchor"
    ANCHORED = "anchored"
    REVOKED = "revoked"
    EXPIRED = "expired"

class ConsentMechanism(str, Enum):
    """Mechanisms by which consent was obtained."""
    EXPLICIT_OPT_IN = "explicit_opt_in"
    IMPLIED_CONSENT = "implied_consent"
    NOTICE_ONLY = "notice_only"
    OPT_OUT_HONORED = "opt_out_honored"
    PARENTAL_CONSENT = "parental_consent"


class AssetTypeEnum:
    """Types of assets that can have consent attached."""
    IMAGE = "image"
    TEXT = "text"
    AUDIO = "audio"
    VIDEO = "video"
    DATASET = "dataset"
    DOCUMENT = "document"
    CODE = "code"
    OTHER = "other"


class AssetMetadata(BaseModel):
    """Metadata for asset-level consent tracking (C2PA compatible)."""
    source_url: Optional[str] = Field(
        None,
        description="Original URL where the data/asset was collected"
    )
    asset_id: Optional[str] = Field(
        None,
        description="Unique identifier for the asset this consent covers"
    )
    asset_type: Optional[str] = Field(
        None,
        description="Type of asset (image, text, audio, video, dataset, etc.)"
    )
    content_hash: Optional[str] = Field(
        None,
        description="SHA-256 hash of the asset content for verification"
    )
    custom_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="Custom metadata fields for the asset"
    )

    @field_validator("asset_type")
    @classmethod
    def validate_asset_type(cls, v):
        if v is None:
            return v
        valid_types = [
            AssetTypeEnum.IMAGE,
            AssetTypeEnum.TEXT,
            AssetTypeEnum.AUDIO,
            AssetTypeEnum.VIDEO,
            AssetTypeEnum.DATASET,
            AssetTypeEnum.DOCUMENT,
            AssetTypeEnum.CODE,
            AssetTypeEnum.OTHER,
        ]
        if v not in valid_types:
            raise ValueError(f"Invalid asset type: {v}. Valid values: {valid_types}")
        return v

class ConsentBase(BaseModel):
    user_id: str = Field(..., min_length=1, description="Company's user identifier")
    policy_id: UUID = Field(..., description="UUID of the consent policy")
    purposes: List[str] = Field(..., description="Array of consented purposes")
    data_types: List[str] = Field(..., description="Array of data types")
    retention_period: Optional[str] = Field(None, description="How long data will be stored")
    metadata: Optional[dict] = Field(None, description="Custom key-value pairs")

    # Multi-regulation fields
    regulation_context: List[str] = Field(
        default=[],
        description="Which regulations this consent satisfies (e.g., ['GDPR', 'LGPD'])"
    )
    user_jurisdiction: Optional[str] = Field(
        None,
        description="User's jurisdiction (e.g., 'US-CA', 'EU-DE', 'BR')"
    )
    consent_mechanism: ConsentMechanism = Field(
        default=ConsentMechanism.EXPLICIT_OPT_IN,
        description="How consent was obtained"
    )

    # JSONB fields for detailed consent data
    granular_permissions: Optional[Dict[str, Any]] = Field(
        None,
        description="Granular permissions per purpose/data type"
    )
    consent_evidence: Optional[Dict[str, Any]] = Field(
        None,
        description="Evidence of consent (text shown, IP, user agent, etc.)"
    )

    # Verification flags
    age_verified: bool = Field(
        default=False,
        description="Whether user's age was verified"
    )
    identity_verified: bool = Field(
        default=False,
        description="Whether user's identity was verified"
    )

    # CCPA-specific fields
    global_privacy_control_honored: bool = Field(
        default=False,
        description="Whether Global Privacy Control signal was honored (CCPA)"
    )
    do_not_sell_status: Optional[bool] = Field(
        None,
        description="Do Not Sell My Personal Information status (CCPA)"
    )
    limit_sensitive_use_status: Optional[bool] = Field(
        None,
        description="Limit Use of Sensitive PI status (CPRA)"
    )

    # Per-record provenance fields for asset-level consent
    source_url: Optional[str] = Field(
        None,
        description="Original URL where the data/asset was collected"
    )
    asset_id: Optional[str] = Field(
        None,
        description="Unique identifier for the asset this consent covers"
    )
    asset_type: Optional[str] = Field(
        None,
        description="Type of asset (image, text, audio, video, dataset, etc.)"
    )
    asset_metadata: Optional[Dict[str, Any]] = Field(
        None,
        description="Custom metadata for the asset (C2PA compatible)"
    )
    content_hash: Optional[str] = Field(
        None,
        description="SHA-256 hash of the asset content for verification"
    )

    @field_validator("purposes")
    @classmethod
    def validate_purposes(cls, v):
        valid_purposes = [
            ConsentPurposeEnum.ML_TRAINING,
            ConsentPurposeEnum.ANALYTICS,
            ConsentPurposeEnum.PRODUCT_IMPROVEMENT,
            ConsentPurposeEnum.MARKETING,
            ConsentPurposeEnum.RESEARCH
        ]
        for purpose in v:
            if purpose not in valid_purposes:
                raise ValueError(f"Invalid purpose: {purpose}. Valid values: {valid_purposes}")
        return v

    @field_validator("data_types")
    @classmethod
    def validate_data_types(cls, v):
        valid_data_types = [
            DataTypeEnum.CHAT_MESSAGES,
            DataTypeEnum.USER_PROFILE,
            DataTypeEnum.BEHAVIORAL_DATA,
            DataTypeEnum.USAGE_STATISTICS,
            DataTypeEnum.GENERATED_CONTENT,
            DataTypeEnum.VOICE_RECORDINGS
        ]
        for data_type in v:
            if data_type not in valid_data_types:
                raise ValueError(f"Invalid data type: {data_type}. Valid values: {valid_data_types}")
        return v

    @field_validator("retention_period")
    @classmethod
    def validate_retention_period(cls, v):
        if v is None:
            return v

        valid_periods = [
            RetentionPeriodEnum.DAYS_30,
            RetentionPeriodEnum.DAYS_90,
            RetentionPeriodEnum.YEARS_1,
            RetentionPeriodEnum.YEARS_2,
            RetentionPeriodEnum.YEARS_5,
            RetentionPeriodEnum.INDEFINITE
        ]

        if v not in valid_periods:
            raise ValueError(f"Invalid retention period: {v}. Valid values: {valid_periods}")
        return v

class ConsentCreate(ConsentBase):
    pass

class ConsentResponse(BaseModel):
    consent_id: UUID
    status: str
    created_at: datetime

class ConsentDetail(ConsentResponse):
    user_id: str
    user_id_hash: str
    company_id: UUID
    policy_id: UUID
    policy_version: str
    purposes: List[str]
    data_types: List[str]
    retention_period: Optional[str]
    proof_hash: Optional[str]
    blockchain_tx_id: Optional[str]
    merkle_path: Optional[List[str]]
    anchored_at: Optional[datetime]
    revoked: bool
    revoked_at: Optional[datetime]
    revocation_reason: Optional[str]
    expires_at: Optional[datetime]
    metadata: Optional[dict]

    # Multi-regulation fields
    regulation_context: List[str] = []
    user_jurisdiction: Optional[str] = None
    consent_mechanism: Optional[str] = None
    granular_permissions: Optional[Dict[str, Any]] = None
    consent_evidence: Optional[Dict[str, Any]] = None
    age_verified: bool = False
    identity_verified: bool = False
    notice_provided_at: Optional[datetime] = None
    global_privacy_control_honored: bool = False
    do_not_sell_status: Optional[bool] = None
    limit_sensitive_use_status: Optional[bool] = None

    # Per-record provenance fields
    source_url: Optional[str] = None
    source_domain: Optional[str] = None
    asset_id: Optional[str] = None
    asset_type: Optional[str] = None
    asset_metadata: Optional[Dict[str, Any]] = None
    content_hash: Optional[str] = None

class ConsentRevoke(BaseModel):
    reason: Optional[str] = Field(None, description="Reason for revocation")

class ConsentBatchRevoke(BaseModel):
    user_id: str = Field(..., min_length=1, description="User ID to revoke all consents for")
    reason: Optional[str] = Field(None, description="Reason for revocation")

class ConsentBatchRevokeResponse(BaseModel):
    revoked_count: int
    consent_ids: List[UUID]
