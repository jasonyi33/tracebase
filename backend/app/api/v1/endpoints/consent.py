from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
from datetime import datetime
import uuid
from app.schemas.consent import ConsentCreate, ConsentResponse, ConsentDetail, ConsentRevoke, ConsentBatchRevoke, ConsentBatchRevokeResponse
from app.services.consent_service import ConsentService
from app.core.security import get_api_key, get_secret_key
import logging

logger = logging.getLogger(__name__)

router = APIRouter()
consent_service = ConsentService()

# Mock data for development (in-memory storage)
mock_consents = []

# Mock company ID (valid UUID for development)
MOCK_COMPANY_ID = "12345678-1234-1234-1234-123456789012"

def get_initial_mock_consents():
    """Initialize mock consents if not already done"""
    if not mock_consents:
        mock_consents.extend([
            {
                "consent_id": str(uuid.uuid4()),
                "user_id": "user_12345",
                "user_id_hash": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6",
                "company_id": MOCK_COMPANY_ID,
                "policy_id": str(uuid.uuid4()),
                "policy_version": "1.0",
                "purposes": ["ml_training", "analytics"],
                "data_types": ["chat_messages", "user_profile"],
                "retention_period": "2_years",
                "status": "anchored",
                "proof_hash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
                "blockchain_tx_id": "midnight_tx_abc123def456",
                "merkle_path": ["0xabc123", "0xdef456"],
                "created_at": "2024-01-15T10:30:00Z",
                "anchored_at": "2024-01-15T10:31:00Z",
                "revoked": False,
                "revoked_at": None,
                "revocation_reason": None,
                "expires_at": "2026-01-15T10:30:00Z",
                "metadata": {}
            },
            {
                "consent_id": str(uuid.uuid4()),
                "user_id": "user_67890",
                "user_id_hash": "b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7",
                "company_id": MOCK_COMPANY_ID,
                "policy_id": str(uuid.uuid4()),
                "policy_version": "2.0",
                "purposes": ["product_improvement", "analytics"],
                "data_types": ["usage_data", "behavioral_data"],
                "retention_period": "1_year",
                "status": "pending_anchor",
                "proof_hash": "0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321",
                "blockchain_tx_id": None,
                "merkle_path": None,
                "created_at": "2024-01-20T14:22:00Z",
                "anchored_at": None,
                "revoked": False,
                "revoked_at": None,
                "revocation_reason": None,
                "expires_at": "2025-01-20T14:22:00Z",
                "metadata": {}
            },
            {
                "consent_id": str(uuid.uuid4()),
                "user_id": "user_11111",
                "user_id_hash": "c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8",
                "company_id": MOCK_COMPANY_ID,
                "policy_id": str(uuid.uuid4()),
                "policy_version": "1.5",
                "purposes": ["marketing"],
                "data_types": ["user_profile"],
                "retention_period": "5_years",
                "status": "revoked",
                "proof_hash": "0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba",
                "blockchain_tx_id": "midnight_tx_xyz789ghi012",
                "merkle_path": ["0xghi789", "0xjkl012"],
                "created_at": "2024-01-10T09:15:00Z",
                "anchored_at": "2024-01-10T09:16:00Z",
                "revoked": True,
                "revoked_at": "2024-01-18T16:45:00Z",
                "revocation_reason": "User requested data deletion",
                "expires_at": "2029-01-10T09:15:00Z",
                "metadata": {}
            },
            {
                "consent_id": str(uuid.uuid4()),
                "user_id": "user_22222",
                "user_id_hash": "d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9",
                "company_id": MOCK_COMPANY_ID,
                "policy_id": str(uuid.uuid4()),
                "policy_version": "3.0",
                "purposes": ["ml_training", "research", "analytics"],
                "data_types": ["chat_messages", "generated_content", "usage_data"],
                "retention_period": "2_years",
                "status": "anchored",
                "proof_hash": "0x1111222233334444555566667777888899990000aaaabbbbccccddddeeeeffff",
                "blockchain_tx_id": "midnight_tx_mno345pqr678",
                "merkle_path": ["0xmno345", "0xpqr678"],
                "created_at": "2024-01-25T11:00:00Z",
                "anchored_at": "2024-01-25T11:01:00Z",
                "revoked": False,
                "revoked_at": None,
                "revocation_reason": None,
                "expires_at": "2026-01-25T11:00:00Z",
                "metadata": {"source": "mobile_app", "ip_address": "192.168.1.1"}
            }
        ])
    return mock_consents

@router.post("/consent", response_model=ConsentResponse, status_code=status.HTTP_201_CREATED)
async def create_consent(
    consent_data: ConsentCreate,
    api_key_data: dict = Depends(get_api_key)
):
    """
    Record a new consent event.
    
    This endpoint can be called with either publishable or secret API keys.
    """
    try:
        consent = await consent_service.create_consent(consent_data.dict(), api_key_data["company_id"])
        return {
            "consent_id": consent.consent_id,
            "status": consent.status,
            "created_at": consent.created_at
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create consent: {str(e)}"
        )

@router.get("/consent/{consent_id}")
async def get_consent(consent_id: str):
    """
    Get details of a specific consent record.

    In development mode, searches mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    try:
        consents = get_initial_mock_consents()
        # Find the consent in mock storage
        consent = next((c for c in consents if c["consent_id"] == consent_id), None)

        if not consent:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Consent record not found"
            )

        return consent

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting consent: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get consent: {str(e)}"
        )

@router.delete("/consent/{consent_id}")
async def revoke_consent(
    consent_id: str,
    revoke_data: ConsentRevoke = ConsentRevoke()
):
    """
    Revoke a specific consent record.

    In development mode, updates mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    try:
        consents = get_initial_mock_consents()
        # Find the consent in mock storage
        for consent in consents:
            if consent["consent_id"] == consent_id:
                consent["status"] = "revoked"
                consent["revoked"] = True
                consent["revoked_at"] = datetime.utcnow().isoformat() + "Z"
                consent["revocation_reason"] = revoke_data.reason or "Revoked by user"
                logger.info(f"Revoked consent: {consent['consent_id']}")
                return consent

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Consent record not found"
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error revoking consent: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to revoke consent: {str(e)}"
        )

@router.post("/consent/batch-revoke", response_model=ConsentBatchRevokeResponse)
async def batch_revoke_consents(
    revoke_data: ConsentBatchRevoke,
    api_key_data: dict = Depends(get_secret_key)  # Secret key required
):
    """
    Revoke all consent records for a specific user.
    
    This endpoint requires a secret API key.
    """
    try:
        result = await consent_service.batch_revoke_user_consents(
            revoke_data.user_id,
            api_key_data["company_id"],
            revoke_data.reason
        )
        
        # Convert UUID objects to strings if needed
        consent_ids = [str(cid) if not isinstance(cid, str) else cid for cid in result["consent_ids"]]
        
        return {
            "revoked_count": result["revoked_count"],
            "consent_ids": consent_ids
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to batch revoke consents: {str(e)}"
        )

@router.get("/consent")
async def list_consents(
    user_id: Optional[str] = None,
    policy_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """
    List consent records with optional filtering.

    In development mode, returns mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    try:
        consents = get_initial_mock_consents()

        # Filter by user_id if provided
        if user_id:
            consents = [c for c in consents if c["user_id"] == user_id]

        # Filter by policy_id if provided
        if policy_id:
            consents = [c for c in consents if c["policy_id"] == policy_id]

        # Filter by status if provided
        if status_filter:
            consents = [c for c in consents if c["status"] == status_filter]

        # Apply pagination
        total = len(consents)
        consents_page = consents[offset:offset + limit]

        logger.info(f"Listing consents, found {len(consents_page)} consents")

        return {
            "data": consents_page,
            "total": total,
            "page": (offset // limit) + 1 if limit > 0 else 1,
            "limit": limit
        }
    except Exception as e:
        logger.error(f"Error listing consents: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list consents: {str(e)}"
        )