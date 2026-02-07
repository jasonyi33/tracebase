"""dependency injection for api endpoints"""

from app.services.consent_service import ConsentService
from app.services.ccpa_service import CCPAService

def get_consent_service() -> ConsentService:
    """dependency for consent service injection"""
    return ConsentService()

def get_ccpa_service() -> CCPAService:
    """dependency for CCPA service injection"""
    return CCPAService()
