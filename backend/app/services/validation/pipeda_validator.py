"""
PIPEDA-specific policy validation.

This validator enforces PIPEDA (Canadian) requirements including:
- Canada jurisdiction requirement
- Minimum consent age (13+)
- Required user rights
- Consent type specification
- Accountability requirements
- Reasonable purposes justification
"""

from typing import Dict, List, Any


class PIPEDAPolicyValidator:
    """Validates PIPEDA-specific policy requirements."""

    # Valid consent types under PIPEDA
    VALID_CONSENT_TYPES = ['express', 'implied', 'opt_out']

    # Required user rights under PIPEDA
    REQUIRED_USER_RIGHTS = ['access', 'correction', 'challenge_compliance']

    # Canadian provinces and territories
    CANADIAN_JURISDICTIONS = [
        'CA',  # General Canada
        'CA-AB', 'CA-BC', 'CA-MB', 'CA-NB', 'CA-NL', 'CA-NS', 'CA-NT',
        'CA-NU', 'CA-ON', 'CA-PE', 'CA-QC', 'CA-SK', 'CA-YT'
    ]

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate PIPEDA policy data.

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            List[str]: List of error messages (empty if valid)
        """
        errors = []

        # Check jurisdictions include CA (Canada) or a specific province
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        has_canada = any(
            j in self.CANADIAN_JURISDICTIONS
            for j in jurisdictions
        )
        if not has_canada:
            errors.append(
                "PIPEDA policies must include 'CA' or a Canadian province "
                "(e.g., 'CA-ON', 'CA-BC') in applicable_jurisdictions"
            )

        # Check minimum_consent_age is at least 13
        age = policy_data.get('minimum_consent_age', 13)
        if age < 13:
            errors.append("For PIPEDA, minimum_consent_age must be at least 13")

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"PIPEDA policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate PIPEDA metadata
        pipeda_meta = policy_data.get('pipeda_metadata', {})

        if not pipeda_meta:
            errors.append("pipeda_metadata is required for PIPEDA policies")
            return errors  # Can't validate further without metadata

        # Check consent_type
        consent_type_data = pipeda_meta.get('consent_type', {})
        if not consent_type_data:
            errors.append("pipeda_metadata.consent_type is required")
        else:
            consent_type = consent_type_data.get('type')
            if not consent_type:
                errors.append("pipeda_metadata.consent_type.type is required")
            elif consent_type not in self.VALID_CONSENT_TYPES:
                errors.append(
                    f"consent_type.type must be one of: {', '.join(self.VALID_CONSENT_TYPES)}"
                )

        # Check reasonable_purposes
        reasonable_purposes = pipeda_meta.get('reasonable_purposes', {})
        if not reasonable_purposes:
            errors.append("pipeda_metadata.reasonable_purposes is required")
        else:
            if not reasonable_purposes.get('purposes'):
                errors.append(
                    "pipeda_metadata.reasonable_purposes.purposes is required "
                    "(list of purposes)"
                )
            if not reasonable_purposes.get('reasonableness_justification'):
                errors.append(
                    "pipeda_metadata.reasonable_purposes.reasonableness_justification "
                    "is required (explanation of why purposes are reasonable)"
                )

        # Check accountability
        accountability = pipeda_meta.get('accountability', {})
        if not accountability:
            errors.append("pipeda_metadata.accountability is required")
        else:
            if not accountability.get('responsible_person'):
                errors.append(
                    "pipeda_metadata.accountability.responsible_person is required"
                )
            if not accountability.get('contact_email'):
                errors.append(
                    "pipeda_metadata.accountability.contact_email is required"
                )

        return errors
