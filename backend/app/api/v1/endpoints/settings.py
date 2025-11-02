from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional
from app.db.database import get_db
from app.core.security import get_current_company
from app.models.company import Company

router = APIRouter()

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    domain: Optional[str] = None
    logo_url: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    country: Optional[str] = None
    team_size: Optional[str] = None
    industry: Optional[str] = None

class CompanyResponse(BaseModel):
    id: str
    name: str
    email: str
    domain: Optional[str]
    logo_url: Optional[str]
    phone: Optional[str]
    website: Optional[str]
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    zip_code: Optional[str]
    country: Optional[str]
    team_size: Optional[str]
    industry: Optional[str]
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True

class AccountUpdate(BaseModel):
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None
    two_factor_enabled: Optional[bool] = None
    email_notifications: Optional[bool] = None
    security_alerts: Optional[bool] = None

@router.get("/company")
async def get_company_settings(
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    get current company settings
    """
    return CompanyResponse.from_orm(company)

@router.put("/company")
async def update_company_settings(
    updates: CompanyUpdate,
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    update company settings
    """
    # update only fields that were provided
    for field, value in updates.dict(exclude_unset=True).items():
        setattr(company, field, value)
    
    db.commit()
    db.refresh(company)
    
    return CompanyResponse.from_orm(company)

@router.get("/account")
async def get_account_settings(
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    get current user account settings
    for now, returns company info since we don't have separate user accounts yet
    """
    return {
        "email": company.email,
        "two_factor_enabled": False,
        "email_notifications": True,
        "security_alerts": True
    }

@router.put("/account")
async def update_account_settings(
    updates: AccountUpdate,
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    update account settings
    """
    # for now, only allow email update since we don't have user model yet
    if updates.email:
        company.email = updates.email
        db.commit()
    
    # password change would go here once we have auth system
    if updates.current_password and updates.new_password:
        # TODO: implement password change logic
        pass
    
    return {
        "email": company.email,
        "two_factor_enabled": updates.two_factor_enabled if updates.two_factor_enabled is not None else False,
        "email_notifications": updates.email_notifications if updates.email_notifications is not None else True,
        "security_alerts": updates.security_alerts if updates.security_alerts is not None else True
    }

@router.post("/account/delete")
async def delete_account(
    db: Session = Depends(get_db),
    company: Company = Depends(get_current_company)
):
    """
    delete account
    this is a destructive action that should require additional verification
    """
    # TODO: implement account deletion
    # should soft-delete company and all related data
    raise HTTPException(status_code=501, detail="account deletion not yet implemented")
