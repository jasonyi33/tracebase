from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
from datetime import datetime
from uuid import UUID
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

class ConsentBase(BaseModel):
    user_id: str = Field(..., min_length=1, description="Company's user identifier")
    policy_id: UUID = Field(..., description="UUID of the consent policy")
    purposes: List[str] = Field(..., description="Array of consented purposes")
    data_types: List[str] = Field(..., description="Array of data types")
    retention_period: Optional[str] = Field(None, description="How long data will be stored")
    metadata: Optional[dict] = Field(None, description="Custom key-value pairs")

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

class ConsentRevoke(BaseModel):
    reason: Optional[str] = Field(None, description="Reason for revocation")

class ConsentBatchRevoke(BaseModel):
    user_id: str = Field(..., min_length=1, description="User ID to revoke all consents for")
    reason: Optional[str] = Field(None, description="Reason for revocation")

class ConsentBatchRevokeResponse(BaseModel):
    revoked_count: int
    consent_ids: List[UUID]