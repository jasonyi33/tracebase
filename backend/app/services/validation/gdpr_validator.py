"""
GDPR-specific policy validation.

This validator enforces GDPR requirements including:
- Legal basis specification (Article 6)
- Minimum consent age (13-16)
- Required user rights
- EU jurisdiction requirement
- Conditional validation for special category data, legitimate interests, and cross-border transfers
"""

from typing import Dict, List, Any


class GDPRPolicyValidator:
    """Validates GDPR-specific policy requirements."""

    # EU member states (ISO 3166-1 alpha-2 codes)
    EU_COUNTRIES = [
        'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
        'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
        'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'
    ]

    # Valid legal bases under Article 6 GDPR
    VALID_LEGAL_BASES = [
        'consent',
        'contract',
        'legal_obligation',
        'vital_interests',
        'public_task',
        'legitimate_interests'
    ]

    # Required user rights under GDPR
    REQUIRED_USER_RIGHTS = ['access', 'deletion', 'portability']

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate GDPR policy data.

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            List[str]: List of error messages (empty if valid)
        """
        errors = []

        # Check legal_basis is provided
        if not policy_data.get('legal_basis'):
            errors.append("legal_basis is required for GDPR policies")
        elif policy_data['legal_basis'] not in self.VALID_LEGAL_BASES:
            errors.append(
                f"legal_basis must be one of: {', '.join(self.VALID_LEGAL_BASES)}"
            )

        # Check minimum_consent_age is within valid range
        age = policy_data.get('minimum_consent_age', 16)
        if not (13 <= age <= 16):
            errors.append(
                "For GDPR, minimum_consent_age must be between 13 and 16"
            )

        # Check jurisdictions include at least one EU country
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        has_eu_jurisdiction = any(
            j == 'EU' or j.startswith('EU-') or j in self.EU_COUNTRIES
            for j in jurisdictions
        )
        if not has_eu_jurisdiction:
            errors.append(
                "GDPR policies must include at least one EU jurisdiction "
                "(use 'EU' or specific country codes like 'EU-DE', 'FR', etc.)"
            )

        # Check required user rights are included
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"GDPR policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate GDPR metadata
        gdpr_meta = policy_data.get('gdpr_metadata', {})

        # If legitimate interests, need justification
        if policy_data.get('legal_basis') == 'legitimate_interests':
            legitimate_interest = gdpr_meta.get('legitimate_interest')
            if not legitimate_interest:
                errors.append(
                    "When legal_basis is 'legitimate_interests', "
                    "gdpr_metadata.legitimate_interest is required with purpose, "
                    "necessity_justification, and balancing_test"
                )
            elif isinstance(legitimate_interest, dict):
                # Check required fields in legitimate_interest object
                required_li_fields = ['purpose', 'necessity_justification', 'balancing_test']
                missing_li_fields = [
                    field for field in required_li_fields
                    if not legitimate_interest.get(field)
                ]
                if missing_li_fields:
                    errors.append(
                        f"legitimate_interest requires these fields: {', '.join(missing_li_fields)}"
                    )

        # If sensitive data, need special category details
        if policy_data.get('is_sensitive_data'):
            special_category_details = gdpr_meta.get('special_category_details')
            if not special_category_details:
                errors.append(
                    "When is_sensitive_data is true, "
                    "gdpr_metadata.special_category_details is required"
                )
            elif isinstance(special_category_details, dict):
                # Check that explicit consent is obtained for special categories
                if not special_category_details.get('explicit_consent_obtained'):
                    errors.append(
                        "Special category data requires explicit_consent_obtained to be true"
                    )
                if not special_category_details.get('categories'):
                    errors.append(
                        "special_category_details must specify which categories of "
                        "special data are collected"
                    )

        # If cross-border transfers enabled, validate details
        transfers = gdpr_meta.get('cross_border_transfers', {})
        if transfers.get('enabled'):
            if not transfers.get('mechanism'):
                errors.append(
                    "Cross-border transfers require a transfer mechanism "
                    "(adequacy_decision, standard_contractual_clauses, "
                    "binding_corporate_rules, or derogations)"
                )
            if not transfers.get('destination_countries'):
                errors.append(
                    "Cross-border transfers require destination_countries list"
                )

        return errors
