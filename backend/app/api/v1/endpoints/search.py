from fastapi import APIRouter, Depends, Query, HTTPException, status
from typing import List, Optional
from urllib.parse import quote
import logging
import uuid
from datetime import datetime

from app.db.database import get_supabase
from app.core.security import get_current_user_or_api_key
from app.core.config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/consents")
async def search_consents(
    q: str = Query(..., min_length=2, description="search query"),
    limit: int = Query(10, le=50),
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Search consents by user id hash or consent id.
    Supports both JWT token (dashboard) and API key (SDK) authentication.
    """
    try:
        # Demo mode: return mock search results
        if settings.DEBUG or current_user.get("company_id") == "demo-company":
            logger.info(f"Demo mode: returning mock consent search results for query '{q}'")
            return {
                "data": [
                    {
                        "consent_id": str(uuid.uuid4()),
                        "user_id": f"user_{q}",
                        "user_id_hash": f"hash_{q}_123",
                        "company_id": current_user.get("company_id"),
                        "policy_id": str(uuid.uuid4()),
                        "policy_version": "1.0",
                        "purposes": ["ml_training", "analytics"],
                        "data_types": ["chat_messages", "user_profile"],
                        "retention_period": "2_years",
                        "status": "anchored",
                        "proof_hash": f"0x{uuid.uuid4().hex}",
                        "blockchain_tx_id": f"simulated_tx_{uuid.uuid4().hex[:16]}",
                        "merkle_path": [f"0x{uuid.uuid4().hex[:8]}", f"0x{uuid.uuid4().hex[:8]}"],
                        "created_at": datetime.utcnow().isoformat() + "Z",
                        "anchored_at": datetime.utcnow().isoformat() + "Z",
                        "revoked": False,
                        "revoked_at": None,
                        "revocation_reason": None,
                        "expires_at": None,
                        "metadata": {}
                    }
                ]
            }

        supabase = get_supabase()
        company_id = current_user.get("company_id")

        # URL-encode search term to prevent filter injection
        q_encoded = quote(q)

        # Search by user_id_hash or consent_id (case insensitive)
        response = supabase.table("consent_records")\
            .select("*")\
            .eq("company_id", company_id)\
            .or_(f"user_id_hash.ilike.%{q_encoded}%,consent_id.ilike.%{q_encoded}%")\
            .limit(limit)\
            .execute()

        return {
            "data": response.data or []
        }
    except Exception as e:
        logger.error(f"Consent search error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to search consents: {str(e)}"
        )

@router.get("/policies")
async def search_policies(
    q: str = Query(..., min_length=2, description="search query"),
    limit: int = Query(10, le=50),
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Search policies by name or description.
    Supports both JWT token (dashboard) and API key (SDK) authentication.
    """
    try:
        # Demo mode: return mock search results
        if settings.DEBUG or current_user.get("company_id") == "demo-company":
            logger.info(f"Demo mode: returning mock policy search results for query '{q}'")
            return {
                "data": [
                    {
                        "id": str(uuid.uuid4()),
                        "company_id": current_user.get("company_id"),
                        "name": f"Policy matching '{q}'",
                        "description": f"Demo policy description for search query: {q}",
                        "version": "1.0",
                        "available_purposes": ["ml_training", "analytics", "product_improvement"],
                        "available_data_types": ["chat_messages", "user_profile", "usage_data"],
                        "retention_periods": ["1_year", "2_years"],
                        "created_at": datetime.utcnow().isoformat() + "Z",
                        "updated_at": datetime.utcnow().isoformat() + "Z",
                        "is_active": True
                    }
                ]
            }

        supabase = get_supabase()
        company_id = current_user.get("company_id")

        # URL-encode search term to prevent filter injection
        q_encoded = quote(q)

        # Search by name or description (case insensitive)
        response = supabase.table("consent_policies")\
            .select("*")\
            .eq("company_id", company_id)\
            .or_(f"name.ilike.%{q_encoded}%,description.ilike.%{q_encoded}%")\
            .limit(limit)\
            .execute()

        return {
            "data": response.data or []
        }
    except Exception as e:
        logger.error(f"Policy search error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to search policies: {str(e)}"
        )
