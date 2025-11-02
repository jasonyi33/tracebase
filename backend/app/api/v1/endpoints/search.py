from fastapi import APIRouter, Depends, Query
from typing import List, Optional
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.security import get_current_company
from app.models.company import Company
from app.models.consent import ConsentRecord
from app.models.policy import ConsentPolicy
from app.schemas.consent import ConsentDetail
from app.schemas.policy import PolicyResponse

router = APIRouter()

@router.get("/consents")
async def search_consents(
    q: str = Query(..., min_length=2, description="search query"),
    limit: int = Query(10, le=50),
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    search consents by user id hash or consent id
    """
    # search by user_id_hash or consent_id
    results = db.query(ConsentRecord).filter(
        ConsentRecord.company_id == company.id,
        (
            ConsentRecord.user_id_hash.ilike(f"%{q}%") |
            ConsentRecord.consent_id.ilike(f"%{q}%")
        )
    ).limit(limit).all()
    
    return {
        "data": [ConsentDetail.from_orm(r) for r in results]
    }

@router.get("/policies")
async def search_policies(
    q: str = Query(..., min_length=2, description="search query"),
    limit: int = Query(10, le=50),
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    search policies by name or description
    """
    results = db.query(ConsentPolicy).filter(
        ConsentPolicy.company_id == company.id,
        (
            ConsentPolicy.name.ilike(f"%{q}%") |
            ConsentPolicy.description.ilike(f"%{q}%")
        )
    ).limit(limit).all()
    
    return {
        "data": [PolicyResponse.from_orm(p) for p in results]
    }
