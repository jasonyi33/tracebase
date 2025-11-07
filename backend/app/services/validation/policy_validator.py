"""
Policy validation orchestrator.

This module routes policy validation to the appropriate regulation-specific
validator and aggregates validation errors.
"""

from typing import Dict, List, Any
from app.services.validation.gdpr_validator import GDPRPolicyValidator
from app.services.validation.ccpa_validator import CCPAPolicyValidator
from app.services.validation.lgpd_validator import LGPDPolicyValidator
from app.services.validation.pipeda_validator import PIPEDAPolicyValidator


class PolicyValidationOrchestrator:
    """
    Orchestrates validation by routing to appropriate regulation-specific validators.
    """

    def __init__(self):
        self.validators = {
            'GDPR': GDPRPolicyValidator(),
            'CCPA': CCPAPolicyValidator(),
            'CPRA': CCPAPolicyValidator(),  # CPRA uses same validator as CCPA
            'LGPD': LGPDPolicyValidator(),
            'PIPEDA': PIPEDAPolicyValidator(),
        }

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate policy data using the appropriate regulation-specific validator.

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            List[str]: List of error messages (empty if valid)
        """
        regulation_type = policy_data.get('regulation_type', 'UNSPECIFIED')

        # If UNSPECIFIED, no regulation-specific validation needed
        if regulation_type == 'UNSPECIFIED':
            return []

        # Get the appropriate validator
        validator = self.validators.get(regulation_type)

        if not validator:
            return [f"Unknown regulation_type: {regulation_type}"]

        # Run validation
        errors = validator.validate(policy_data)

        return errors

    def validate_for_create(self, policy_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate policy data for creation (returns structured error response).

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            Dict with 'valid' boolean and 'errors' list
        """
        errors = self.validate(policy_data)

        return {
            'valid': len(errors) == 0,
            'errors': errors,
            'regulation_type': policy_data.get('regulation_type', 'UNSPECIFIED')
        }

    def validate_for_update(self, policy_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate policy data for update (same as create for now).

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            Dict with 'valid' boolean and 'errors' list
        """
        # For now, update validation is the same as create
        # In the future, you might want to allow relaxed validation for updates
        return self.validate_for_create(policy_data)
