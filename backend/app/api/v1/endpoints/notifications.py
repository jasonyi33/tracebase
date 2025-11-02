from fastapi import APIRouter, Depends
from typing import List
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from uuid import UUID
from app.db.database import get_db
from app.core.security import get_current_company
from app.models.company import Company
from app.models.consent import ConsentRecord
from app.models.policy import ConsentPolicy

router = APIRouter()

@router.get("")
async def get_notifications(
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    get recent notifications for the company
    generates notifications from recent consent and policy events
    """
    notifications = []
    
    # recent consents created (last 7 days)
    recent_consents = db.query(ConsentRecord).filter(
        ConsentRecord.company_id == company.id,
        ConsentRecord.created_at >= datetime.utcnow() - timedelta(days=7)
    ).order_by(ConsentRecord.created_at.desc()).limit(10).all()
    
    for consent in recent_consents:
        notifications.append({
            "id": f"consent_{consent.consent_id}",
            "type": "consent_created",
            "title": "new consent recorded",
            "message": f"consent {str(consent.consent_id)[:8]} for user {consent.user_id_hash[:16]}...",
            "timestamp": consent.created_at.isoformat(),
            "read": False,
            "link": f"/dashboard/consents/{consent.consent_id}"
        })
    
    # recent anchored consents (last 7 days)
    anchored_consents = db.query(ConsentRecord).filter(
        ConsentRecord.company_id == company.id,
        ConsentRecord.status == "anchored",
        ConsentRecord.anchored_at >= datetime.utcnow() - timedelta(days=7)
    ).order_by(ConsentRecord.anchored_at.desc()).limit(10).all()
    
    for consent in anchored_consents:
        notifications.append({
            "id": f"anchored_{consent.consent_id}",
            "type": "consent_anchored",
            "title": "consent anchored to blockchain",
            "message": f"consent {str(consent.consent_id)[:8]} anchored with tx {consent.blockchain_tx_id[:16] if consent.blockchain_tx_id else 'unknown'}...",
            "timestamp": consent.anchored_at.isoformat(),
            "read": False,
            "link": f"/dashboard/consents/{consent.consent_id}"
        })
    
    # recent revoked consents (last 7 days)
    revoked_consents = db.query(ConsentRecord).filter(
        ConsentRecord.company_id == company.id,
        ConsentRecord.revoked == True,
        ConsentRecord.revoked_at >= datetime.utcnow() - timedelta(days=7)
    ).order_by(ConsentRecord.revoked_at.desc()).limit(10).all()
    
    for consent in revoked_consents:
        notifications.append({
            "id": f"revoked_{consent.consent_id}",
            "type": "consent_revoked",
            "title": "consent revoked",
            "message": f"consent {str(consent.consent_id)[:8]} revoked: {consent.revocation_reason or 'no reason provided'}",
            "timestamp": consent.revoked_at.isoformat(),
            "read": False,
            "link": f"/dashboard/consents/{consent.consent_id}"
        })
    
    # recent policies created (last 7 days)
    recent_policies = db.query(ConsentPolicy).filter(
        ConsentPolicy.company_id == company.id,
        ConsentPolicy.created_at >= datetime.utcnow() - timedelta(days=7)
    ).order_by(ConsentPolicy.created_at.desc()).limit(5).all()
    
    for policy in recent_policies:
        notifications.append({
            "id": f"policy_{policy.id}",
            "type": "policy_created",
            "title": "new policy created",
            "message": f"policy '{policy.name}' version {policy.version} created",
            "timestamp": policy.created_at.isoformat(),
            "read": False,
            "link": f"/dashboard/policies/{policy.id}"
        })
    
    # sort by timestamp descending
    notifications.sort(key=lambda x: x["timestamp"], reverse=True)
    
    return {
        "data": notifications[:20]  # return max 20 notifications
    }

@router.put("/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    mark a notification as read
    for now, this is a no-op since we generate notifications dynamically
    in the future, we can store notification read status in a separate table
    """
    return {"status": "ok"}

@router.put("/read-all")
async def mark_all_notifications_read(
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    mark all notifications as read
    for now, this is a no-op since we generate notifications dynamically
    in the future, we can store notification read status in a separate table
    """
    return {"status": "ok"}
