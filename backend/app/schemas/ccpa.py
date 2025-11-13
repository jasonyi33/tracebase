"""
CCPA (California Consumer Privacy Act) Schemas

Pydantic schemas for CCPA-specific API requests and responses.
"""

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from app.schemas.policy import RegulationType, CCPAMetadata, GDPRMetadata, LGPDMetadata, PIPEDAMetadata


class ConsentEventExport(BaseModel):
    """Individual consent event in CCPA data export"""
    consent_id: str = Field(..., description="Unique consent ID")
    policy_id: str = Field(..., description="Policy ID this consent is for")
    policy_name: str = Field(..., description="Human-readable policy name")
    policy_version: str = Field(..., description="Policy version at time of consent")
    regulation_type: Optional[RegulationType] = Field(None, description="Regulation type")
    purposes: List[str] = Field(..., description="Consent purposes")
    data_types: List[str] = Field(..., description="Data types covered")
    retention_period: Optional[str] = Field(None, description="Data retention period")
    status: str = Field(..., description="Consent status (pending_anchor, anchored, revoked, expired)")
    created_at: Optional[str] = Field(None, description="Consent creation timestamp")
    anchored_at: Optional[str] = Field(None, description="Blockchain anchoring timestamp")
    blockchain_tx_id: Optional[str] = Field(None, description="Blockchain transaction ID")
    proof_hash: Optional[str] = Field(None, description="Cryptographic proof hash")
    revoked: bool = Field(False, description="Whether consent was revoked")
    revoked_at: Optional[str] = Field(None, description="Revocation timestamp")
    expires_at: Optional[str] = Field(None, description="Expiration timestamp")

    class Config:
        json_schema_extra = {
            "example": {
                "consent_id": "consent_789",
                "policy_id": "policy_abc",
                "policy_name": "AI Training Data Consent Policy",
                "policy_version": "1.0.0",
                "regulation_type": "CCPA",
                "purposes": ["ml_training", "analytics"],
                "data_types": ["chat_messages", "usage_data"],
                "retention_period": "1_year",
                "status": "anchored",
                "created_at": "2025-10-15T14:22:00Z",
                "anchored_at": "2025-10-15T14:23:00Z",
                "blockchain_tx_id": "midnight_tx_xyz",
                "proof_hash": "abc123def456...",
                "revoked": False,
                "revoked_at": None,
                "expires_at": "2026-10-15T14:22:00Z"
            }
        }


class PolicyExport(BaseModel):
    """Policy details in CCPA data export"""
    policy_id: str = Field(..., description="Unique policy ID")
    name: str = Field(..., description="Policy name")
    description: str = Field(..., description="Policy description")
    version: str = Field(..., description="Policy version")
    regulation_type: Optional[RegulationType] = Field(None, description="Regulation type")
    jurisdictions: Optional[List[str]] = Field(None, description="Applicable jurisdictions")
    created_at: Optional[str] = Field(None, description="Policy creation timestamp")

    # Regulation-specific metadata (only included if relevant)
    ccpa_metadata: Optional[CCPAMetadata] = Field(None, description="CCPA-specific metadata")
    gdpr_metadata: Optional[GDPRMetadata] = Field(None, description="GDPR-specific metadata")
    lgpd_metadata: Optional[LGPDMetadata] = Field(None, description="LGPD-specific metadata")
    pipeda_metadata: Optional[PIPEDAMetadata] = Field(None, description="PIPEDA-specific metadata")

    class Config:
        json_schema_extra = {
            "example": {
                "policy_id": "policy_abc",
                "name": "AI Training Data Consent Policy",
                "description": "Consent for using your data to train AI models",
                "version": "1.0.0",
                "regulation_type": "CCPA",
                "jurisdictions": ["US-CA"],
                "created_at": "2025-09-01T00:00:00Z",
                "ccpa_metadata": {
                    "do_not_sell_link": "https://example.com/ccpa/do-not-sell",
                    "opt_out_link": "https://example.com/ccpa/opt-out",
                    "data_sale_disclosure": "We do not sell your personal information",
                    "third_party_categories": ["analytics_providers"],
                    "verified_request_process": "Email verification required"
                }
            }
        }


class DataSummary(BaseModel):
    """Summary statistics for user's data"""
    total_consents: int = Field(..., description="Total number of consent events")
    active_consents: int = Field(..., description="Number of active (non-revoked) consents")
    revoked_consents: int = Field(..., description="Number of revoked consents")
    policies_involved: int = Field(..., description="Number of distinct policies")

    class Config:
        json_schema_extra = {
            "example": {
                "total_consents": 5,
                "active_consents": 3,
                "revoked_consents": 2,
                "policies_involved": 2
            }
        }


class RightsInformation(BaseModel):
    """Information about CCPA consumer rights"""
    right_to_delete: str = Field(..., description="Endpoint for deletion requests")
    right_to_opt_out: str = Field(..., description="Endpoint for opt-out requests")
    right_to_non_discrimination: str = Field(..., description="Non-discrimination policy")
    verification_process: str = Field(..., description="How identity verification works")
    response_timeline: str = Field(..., description="Expected response time")
    contact_info: str = Field(..., description="Privacy contact information")

    class Config:
        json_schema_extra = {
            "example": {
                "right_to_delete": "POST /api/v1/ccpa/deletion-request",
                "right_to_opt_out": "POST /api/v1/ccpa/do-not-sell",
                "right_to_non_discrimination": "Exercising your rights will not result in discriminatory treatment",
                "verification_process": "Identity verification required via email confirmation",
                "response_timeline": "45 days from verified request",
                "contact_info": "privacy@company.com"
            }
        }


class CCPAUserDataExport(BaseModel):
    """
    Complete CCPA Right to Know data export response.

    Implements CCPA Section 1798.110 requirement to provide consumers
    with a complete export of their personal information.
    """
    request_date: str = Field(..., description="Date/time of export request")
    user_id: str = Field(..., description="User ID (plaintext)")
    user_id_hash: str = Field(..., description="SHA-256 hash of user ID")
    company_id: str = Field(..., description="Company ID")
    data_summary: DataSummary = Field(..., description="Summary statistics")
    consent_events: List[ConsentEventExport] = Field(..., description="All consent events")
    policies: List[PolicyExport] = Field(..., description="Policy details")
    rights_information: RightsInformation = Field(..., description="CCPA rights information")

    class Config:
        json_schema_extra = {
            "example": {
                "request_date": "2025-11-10T10:30:00Z",
                "user_id": "user_123",
                "user_id_hash": "abc123def456...",
                "company_id": "company_456",
                "data_summary": {
                    "total_consents": 5,
                    "active_consents": 3,
                    "revoked_consents": 2,
                    "policies_involved": 2
                },
                "consent_events": [
                    {
                        "consent_id": "consent_789",
                        "policy_id": "policy_abc",
                        "policy_name": "AI Training Data Consent Policy",
                        "policy_version": "1.0.0",
                        "regulation_type": "CCPA",
                        "purposes": ["ml_training", "analytics"],
                        "data_types": ["chat_messages"],
                        "retention_period": "1_year",
                        "status": "anchored",
                        "created_at": "2025-10-15T14:22:00Z",
                        "anchored_at": "2025-10-15T14:23:00Z",
                        "blockchain_tx_id": "midnight_tx_xyz",
                        "proof_hash": "abc123def456...",
                        "revoked": False,
                        "revoked_at": None,
                        "expires_at": "2026-10-15T14:22:00Z"
                    }
                ],
                "policies": [
                    {
                        "policy_id": "policy_abc",
                        "name": "AI Training Data Consent Policy",
                        "description": "...",
                        "version": "1.0.0",
                        "regulation_type": "CCPA",
                        "jurisdictions": ["US-CA"],
                        "created_at": "2025-09-01T00:00:00Z"
                    }
                ],
                "rights_information": {
                    "right_to_delete": "POST /api/v1/ccpa/deletion-request",
                    "right_to_opt_out": "POST /api/v1/ccpa/do-not-sell",
                    "right_to_non_discrimination": "...",
                    "verification_process": "...",
                    "response_timeline": "45 days",
                    "contact_info": "privacy@company.com"
                }
            }
        }


class CCPADoNotSellRequest(BaseModel):
    """Request schema for CCPA Do Not Sell endpoint"""
    user_id: str = Field(..., description="User ID to opt out")

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "user_123"
            }
        }


class CCPADeletionRequest(BaseModel):
    """Request schema for CCPA Deletion endpoint"""
    user_id: str = Field(..., description="User ID to delete data for")

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "user_123"
            }
        }


class CCPAResponse(BaseModel):
    """Standard response for CCPA action requests"""
    success: bool = Field(..., description="Whether request succeeded")
    message: str = Field(..., description="Human-readable message")
    revoked_consents: Optional[int] = Field(None, description="Number of consents affected")

    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "CCPA request processed successfully",
                "revoked_consents": 3
            }
        }
