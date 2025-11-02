from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
import logging
from datetime import datetime, timedelta
from uuid import UUID

from app.db.database import get_supabase
from app.core.security import get_current_user_or_api_key

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("")
async def get_notifications(
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Get recent notifications for the company.
    Generates notifications from recent consent and policy events.
    Supports both JWT token (dashboard) and API key (SDK) authentication.
    """
    try:
        supabase = get_supabase()
        company_id = current_user.get("company_id")
        notifications = []
        
        # Get cutoff date (last 7 days)
        cutoff_date = (datetime.utcnow() - timedelta(days=7)).isoformat()
        
        # Recent consents created (last 7 days)
        recent_consents = supabase.table("consent_records")\
            .select("*")\
            .eq("company_id", company_id)\
            .gte("created_at", cutoff_date)\
            .order("created_at", desc=True)\
            .limit(10)\
            .execute()
        
        for consent in (recent_consents.data or []):
            notifications.append({
                "id": f"consent_{consent['consent_id']}",
                "type": "consent_created",
                "title": "new consent recorded",
                "message": f"consent {consent['consent_id'][:8]} for user {consent['user_id_hash'][:16]}...",
                "timestamp": consent['created_at'],
                "read": False,
                "link": f"/dashboard/consents/{consent['consent_id']}"
            })
        
        # Recent anchored consents (last 7 days)
        anchored_consents = supabase.table("consent_records")\
            .select("*")\
            .eq("company_id", company_id)\
            .eq("status", "anchored")\
            .gte("anchored_at", cutoff_date)\
            .order("anchored_at", desc=True)\
            .limit(10)\
            .execute()
        
        for consent in (anchored_consents.data or []):
            notifications.append({
                "id": f"anchored_{consent['consent_id']}",
                "type": "consent_anchored",
                "title": "consent anchored to blockchain",
                "message": f"consent {consent['consent_id'][:8]} anchored with tx {(consent.get('blockchain_tx_id') or 'unknown')[:16]}...",
                "timestamp": consent['anchored_at'],
                "read": False,
                "link": f"/dashboard/consents/{consent['consent_id']}"
            })
        
        # Recent revoked consents (last 7 days)
        revoked_consents = supabase.table("consent_records")\
            .select("*")\
            .eq("company_id", company_id)\
            .eq("revoked", True)\
            .gte("revoked_at", cutoff_date)\
            .order("revoked_at", desc=True)\
            .limit(10)\
            .execute()
        
        for consent in (revoked_consents.data or []):
            notifications.append({
                "id": f"revoked_{consent['consent_id']}",
                "type": "consent_revoked",
                "title": "consent revoked",
                "message": f"consent {consent['consent_id'][:8]} revoked: {consent.get('revocation_reason') or 'no reason provided'}",
                "timestamp": consent['revoked_at'],
                "read": False,
                "link": f"/dashboard/consents/{consent['consent_id']}"
            })
        
        # Recent policies created (last 7 days)
        recent_policies = supabase.table("consent_policies")\
            .select("*")\
            .eq("company_id", company_id)\
            .gte("created_at", cutoff_date)\
            .order("created_at", desc=True)\
            .limit(5)\
            .execute()
        
        for policy in (recent_policies.data or []):
            notifications.append({
                "id": f"policy_{policy['id']}",
                "type": "policy_created",
                "title": "new policy created",
                "message": f"policy '{policy['name']}' version {policy['version']} created",
                "timestamp": policy['created_at'],
                "read": False,
                "link": f"/dashboard/policies/{policy['id']}"
            })
        
        # Sort by timestamp descending
        notifications.sort(key=lambda x: x["timestamp"], reverse=True)
        
        return {
            "data": notifications[:20]  # return max 20 notifications
        }
    except Exception as e:
        logger.error(f"Failed to fetch notifications: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch notifications: {str(e)}"
        )

@router.put("/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Mark a notification as read.
    For now, this is a no-op since we generate notifications dynamically.
    In the future, we can store notification read status in a separate table.
    """
    return {"status": "ok"}

@router.put("/read-all")
async def mark_all_notifications_read(
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Mark all notifications as read.
    For now, this is a no-op since we generate notifications dynamically.
    In the future, we can store notification read status in a separate table.
    """
    return {"status": "ok"}
