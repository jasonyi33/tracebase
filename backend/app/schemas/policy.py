from pydantic import BaseModel, Field, ConfigDict, HttpUrl, field_validator
from typing import List, Optional, Literal, Dict, Any
from datetime import datetime
from uuid import UUID
from enum import Enum


# regulation type enumeration
class RegulationType(str, Enum):
    GDPR = "GDPR"
    CCPA = "CCPA"
    CPRA = "CPRA"
    LGPD = "LGPD"
    PIPEDA = "PIPEDA"
    UNSPECIFIED = "UNSPECIFIED"


# legal basis enumerations per regulation
class GDPRLegalBasis(str, Enum):
    CONSENT = "consent"
    CONTRACT = "contract"
    LEGAL_OBLIGATION = "legal_obligation"
    VITAL_INTERESTS = "vital_interests"
    PUBLIC_TASK = "public_task"
    LEGITIMATE_INTERESTS = "legitimate_interests"


class LGPDLegalBasis(str, Enum):
    CONSENT = "consent"
    LEGAL_OBLIGATION = "legal_obligation"
    PUBLIC_INTEREST = "public_interest"
    RESEARCH = "research"
    CONTRACT = "contract"
    JUDICIAL_PROCESS = "judicial_process"
    HEALTH_PROTECTION = "health_protection"
    CREDIT_PROTECTION = "credit_protection"
    LEGITIMATE_INTERESTS = "legitimate_interests"


class PIPEDAConsentType(str, Enum):
    EXPRESS = "express_consent"
    IMPLIED = "implied_consent"


# GDPR-specific metadata schema
class GDPRMetadata(BaseModel):
    legal_basis: GDPRLegalBasis = Field(..., description="legal basis for data processing")
    dpo_contact: Optional[str] = Field(None, description="data protection officer contact")
    data_retention_policy: Optional[str] = Field(None, description="retention policy details")
    right_to_erasure: bool = Field(True, description="supports right to erasure")
    right_to_portability: bool = Field(True, description="supports data portability")
    automated_decision_making: bool = Field(False, description="uses automated decision making")
    profiling_enabled: bool = Field(False, description="enables user profiling")
    third_country_transfer: Optional[str] = Field(None, description="third country transfer mechanism")
    
    model_config = ConfigDict(use_enum_values=True)


# CCPA/CPRA-specific metadata schema
class CCPAMetadata(BaseModel):
    do_not_sell_link: HttpUrl = Field(..., description="do not sell my info link")
    opt_out_link: HttpUrl = Field(..., description="opt-out request link")
    data_sale_disclosure: str = Field(..., description="disclosure of data sale practices")
    third_party_categories: List[str] = Field(default_factory=list, description="categories of third parties")
    financial_incentive_terms: Optional[str] = Field(None, description="financial incentive program terms")
    verified_request_process: str = Field(..., description="verified request submission process")
    sensitive_personal_info_notice: Optional[str] = Field(None, description="notice for sensitive personal info")
    
    @field_validator('third_party_categories')
    @classmethod
    def validate_third_party_categories(cls, v: List[str]) -> List[str]:
        allowed_categories = [
            "advertisers", "analytics_providers", "service_providers",
            "data_brokers", "affiliates", "business_partners"
        ]
        for category in v:
            if category not in allowed_categories:
                raise ValueError(f"invalid third party category: {category}")
        return v


# LGPD-specific metadata schema
class LGPDMetadata(BaseModel):
    legal_basis: LGPDLegalBasis = Field(..., description="legal basis for processing")
    data_protection_officer: str = Field(..., description="data protection officer contact")
    international_transfer_mechanism: Optional[str] = Field(None, description="international transfer safeguards")
    security_measures: str = Field(..., description="technical and administrative security measures")
    incident_response_plan: Optional[str] = Field(None, description="data breach response procedures")
    data_subject_rights_info: str = Field(..., description="information about data subject rights")
    
    model_config = ConfigDict(use_enum_values=True)


# PIPEDA-specific metadata schema
class PIPEDAMetadata(BaseModel):
    consent_type: PIPEDAConsentType = Field(..., description="type of consent obtained")
    purpose_limitation: str = Field(..., description="specific purposes for data collection")
    accuracy_measures: str = Field(..., description="measures to ensure data accuracy")
    safeguards: str = Field(..., description="security safeguards implemented")
    openness_statement: str = Field(..., description="statement about privacy practices")
    individual_access_process: str = Field(..., description="process for individuals to access their data")
    challenging_compliance: str = Field(..., description="process for challenging compliance")
    
    model_config = ConfigDict(use_enum_values=True)





class PolicyBase(BaseModel):
    name: str = Field(..., min_length=3, max_length=100, description="policy name")
    description: str = Field(..., min_length=10, description="policy description")
    available_purposes: List[str] = Field(..., description="available consent purposes")
    available_data_types: List[str] = Field(..., description="available data types")
    retention_periods: List[str] = Field(..., description="available retention periods")
    
    # multi-regulation fields
    regulation_type: RegulationType = Field(RegulationType.UNSPECIFIED, description="regulation this policy complies with")
    jurisdictions: List[str] = Field(default_factory=list, description="applicable jurisdictions (ISO country codes)")
    legal_basis: Optional[str] = Field(None, description="legal basis for data processing")
    privacy_contact: Optional[str] = Field(None, description="privacy contact email")
    
    # regulation-specific metadata (stored as JSONB in database)
    gdpr_metadata: Optional[GDPRMetadata] = Field(None, description="GDPR-specific settings")
    ccpa_metadata: Optional[CCPAMetadata] = Field(None, description="CCPA/CPRA-specific settings")
    lgpd_metadata: Optional[LGPDMetadata] = Field(None, description="LGPD-specific settings")
    pipeda_metadata: Optional[PIPEDAMetadata] = Field(None, description="PIPEDA-specific settings")
    
    @field_validator('regulation_type')
    @classmethod
    def validate_regulation_metadata(cls, v: RegulationType, info) -> RegulationType:
        """validate that required metadata exists for selected regulation"""
        values = info.data
        
        if v == RegulationType.GDPR and not values.get('gdpr_metadata'):
            raise ValueError("gdpr_metadata required when regulation_type is GDPR")
        if v == RegulationType.CCPA and not values.get('ccpa_metadata'):
            raise ValueError("ccpa_metadata required when regulation_type is CCPA")
        if v == RegulationType.CPRA and not values.get('ccpa_metadata'):
            raise ValueError("ccpa_metadata required when regulation_type is CPRA")
        if v == RegulationType.LGPD and not values.get('lgpd_metadata'):
            raise ValueError("lgpd_metadata required when regulation_type is LGPD")
        if v == RegulationType.PIPEDA and not values.get('pipeda_metadata'):
            raise ValueError("pipeda_metadata required when regulation_type is PIPEDA")
        
        return v
    
    @field_validator('jurisdictions')
    @classmethod
    def validate_jurisdictions(cls, v: List[str]) -> List[str]:
        """validate ISO country codes"""
        for code in v:
            if not (len(code) == 2 and code.isupper()):
                raise ValueError(f"invalid ISO country code: {code}")
        return v
    
    model_config = ConfigDict(use_enum_values=True)


class PolicyCreate(PolicyBase):
    """schema for creating a new policy with regulation support"""
    pass


class PolicyUpdate(PolicyBase):
    """schema for updating an existing policy"""
    # make all fields optional for partial updates
    name: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = Field(None, min_length=10)
    available_purposes: Optional[List[str]] = None
    available_data_types: Optional[List[str]] = None
    retention_periods: Optional[List[str]] = None
    regulation_type: Optional[RegulationType] = None
    jurisdictions: Optional[List[str]] = None
    legal_basis: Optional[str] = None
    privacy_contact: Optional[str] = None



class PolicyResponse(PolicyBase):
    """schema for policy responses with all metadata"""
    model_config = ConfigDict(from_attributes=True, use_enum_values=True)

    id: UUID
    company_id: UUID
    version: str
    created_at: datetime
    updated_at: datetime
    is_active: bool


class PolicyVersionInfo(BaseModel):
    """version information for policy history"""
    version: str
    created_at: datetime
    regulation_type: Optional[RegulationType] = None


class RegulationValidationRequest(BaseModel):
    """request schema for validating regulation-specific requirements"""
    regulation_type: RegulationType
    metadata: Dict[str, Any]
    
    model_config = ConfigDict(use_enum_values=True)


class RegulationValidationResponse(BaseModel):
    """response schema for regulation validation"""
    is_valid: bool
    errors: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
