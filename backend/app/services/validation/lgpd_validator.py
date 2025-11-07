"""
LGPD-specific policy validation.

This validator enforces LGPD (Brazilian) requirements including:
- Legal basis specification (10 LGPD-specific bases)
- Brazil jurisdiction requirement
- Minimum consent age (13+)
- Required user rights
- Sensitive data requirements
"""

from typing import Dict, List, Any


class LGPDPolicyValidator:
    """Validates LGPD-specific policy requirements."""

    # Valid legal bases under LGPD (Article 7)
    VALID_LEGAL_BASES = [
        'consent',
        'legal_obligation',
        'public_administration',
        'research',
        'contract',
        'judicial_process',
        'life_health_protection',
        'credit_protection',
        'legitimate_interest'
    ]

    # Required user rights under LGPD
    REQUIRED_USER_RIGHTS = [
        'access',
        'deletion',
        'portability',
        'review_automated_decisions'
    ]

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate LGPD policy data.

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            List[str]: List of error messages (empty if valid)
        """
        errors = []

        # Check legal_basis is provided
        if not policy_data.get('legal_basis'):
            errors.append("legal_basis is required for LGPD policies")
        elif policy_data['legal_basis'] not in self.VALID_LEGAL_BASES:
            errors.append(
                f"legal_basis must be one of: {', '.join(self.VALID_LEGAL_BASES)}"
            )

        # Check jurisdictions include BR
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        if 'BR' not in jurisdictions:
            errors.append(
                "LGPD policies must include 'BR' in applicable_jurisdictions"
            )

        # Check minimum_consent_age is at least 13
        age = policy_data.get('minimum_consent_age', 13)
        if age < 13:
            errors.append("For LGPD, minimum_consent_age must be at least 13")

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"LGPD policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate LGPD metadata
        lgpd_meta = policy_data.get('lgpd_metadata', {})

        # If sensitive data, need specific consent and purpose
        if policy_data.get('is_sensitive_data'):
            sensitive_data = lgpd_meta.get('sensitive_data', {})
            if not sensitive_data:
                errors.append(
                    "When is_sensitive_data is true, "
                    "lgpd_metadata.sensitive_data is required"
                )
            else:
                if not sensitive_data.get('specific_consent_obtained'):
                    errors.append(
                        "Sensitive personal data requires "
                        "lgpd_metadata.sensitive_data.specific_consent_obtained to be true"
                    )
                if not sensitive_data.get('purpose'):
                    errors.append(
                        "Sensitive personal data requires "
                        "lgpd_metadata.sensitive_data.purpose to be specified"
                    )
                if not sensitive_data.get('categories'):
                    errors.append(
                        "Sensitive personal data requires "
                        "lgpd_metadata.sensitive_data.categories to specify which types "
                        "of sensitive data are collected"
                    )

        # If children's data is collected, validate parental consent
        childrens_data = lgpd_meta.get('childrens_data', {})
        if childrens_data.get('collected'):
            if not childrens_data.get('parental_consent_obtained') and not childrens_data.get('best_interest_justification'):
                errors.append(
                    "When collecting children's data, either parental_consent_obtained "
                    "must be true or best_interest_justification must be provided"
                )

        return errors
