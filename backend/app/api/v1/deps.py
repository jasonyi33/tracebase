"""dependency injection for api endpoints"""

from app.services.consent_service import ConsentService
from app.services.policy_service import PolicyService
from app.services.verification_service import VerificationService
from app.services.ccpa_service import CCPAService

def get_consent_service() -> ConsentService:
    """dependency for consent service injection"""
    return ConsentService()

def get_policy_service() -> PolicyService:
    """dependency for policy service injection"""
    return PolicyService()

def get_verification_service() -> VerificationService:
    """dependency for verification service injection"""
    return VerificationService()

def get_ccpa_service() -> CCPAService:
    """dependency for CCPA service injection"""
    return CCPAService()
