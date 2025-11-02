from fastapi import APIRouter, Depends, Query, HTTPException, status
from typing import List, Optional
import logging

from app.db.database import get_supabase
from app.core.security import get_current_user_or_api_key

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
        supabase = get_supabase()
        company_id = current_user.get("company_id")
        
        # Search by user_id_hash or consent_id (case insensitive)
        response = supabase.table("consent_records")\
            .select("*")\
            .eq("company_id", company_id)\
            .or_(f"user_id_hash.ilike.%{q}%,consent_id.ilike.%{q}%")\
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
        supabase = get_supabase()
        company_id = current_user.get("company_id")
        
        # Search by name or description (case insensitive)
        response = supabase.table("consent_policies")\
            .select("*")\
            .eq("company_id", company_id)\
            .or_(f"name.ilike.%{q}%,description.ilike.%{q}%")\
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
