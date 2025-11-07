"""
CCPA/CPRA-specific policy validation.

This validator enforces CCPA/CPRA requirements including:
- California jurisdiction requirement
- Minimum consent age (13+)
- Required user rights (know, delete, opt-out of sale)
- Personal information categories
- Business purposes
- Do Not Sell mechanism
"""

from typing import Dict, List, Any


class CCPAPolicyValidator:
    """Validates CCPA/CPRA-specific policy requirements."""

    # Valid personal information categories under CCPA (statutory 11 categories)
    VALID_PI_CATEGORIES = [
        'identifiers',
        'commercial_info',
        'biometric',
        'internet_activity',
        'geolocation',
        'sensory_data',
        'professional_info',
        'education_info',
        'inferences',
        'protected_classifications',
        'other'
    ]

    # Valid business purposes under CCPA
    VALID_BUSINESS_PURPOSES = [
        'security',
        'debugging',
        'short_term_transient_use',
        'performing_services',
        'internal_research',
        'quality_verification',
        'advertising_measurement'
    ]

    # Required user rights under CCPA
    REQUIRED_USER_RIGHTS = ['know', 'delete', 'opt_out_sale']

    def validate(self, policy_data: Dict[str, Any]) -> List[str]:
        """
        Validate CCPA policy data.

        Args:
            policy_data: Policy data dictionary to validate

        Returns:
            List[str]: List of error messages (empty if valid)
        """
        errors = []

        # Check applicable_jurisdictions includes US-CA
        jurisdictions = policy_data.get('applicable_jurisdictions', [])
        if 'US-CA' not in jurisdictions:
            errors.append(
                "CCPA policies must include 'US-CA' in applicable_jurisdictions"
            )

        # Check minimum_consent_age is at least 13
        age = policy_data.get('minimum_consent_age', 16)
        if age < 13:
            errors.append("For CCPA, minimum_consent_age must be at least 13")

        # Check required user rights
        user_rights = policy_data.get('user_rights', [])
        missing_rights = [
            right for right in self.REQUIRED_USER_RIGHTS
            if right not in user_rights
        ]
        if missing_rights:
            errors.append(
                f"CCPA policies must include these user rights: {', '.join(missing_rights)}"
            )

        # Validate CCPA metadata
        ccpa_meta = policy_data.get('ccpa_metadata', {})

        if not ccpa_meta:
            errors.append("ccpa_metadata is required for CCPA policies")
            return errors  # Can't validate further without metadata

        # Check personal_info_categories
        pi_categories = ccpa_meta.get('personal_info_categories', [])
        if not pi_categories:
            errors.append(
                "ccpa_metadata.personal_info_categories is required and must contain "
                "at least one category"
            )
        else:
            invalid_categories = [
                cat for cat in pi_categories
                if cat not in self.VALID_PI_CATEGORIES
            ]
            if invalid_categories:
                errors.append(
                    f"Invalid personal information categories: {', '.join(invalid_categories)}. "
                    f"Must be one of: {', '.join(self.VALID_PI_CATEGORIES)}"
                )

        # Check business_purposes
        business_purposes = ccpa_meta.get('business_purposes', [])
        if not business_purposes:
            errors.append(
                "ccpa_metadata.business_purposes is required and must contain "
                "at least one purpose"
            )
        else:
            invalid_purposes = [
                purpose for purpose in business_purposes
                if purpose not in self.VALID_BUSINESS_PURPOSES
            ]
            if invalid_purposes:
                errors.append(
                    f"Invalid business purposes: {', '.join(invalid_purposes)}. "
                    f"Must be one of: {', '.join(self.VALID_BUSINESS_PURPOSES)}"
                )

        # Check do_not_sell_mechanism
        dns_mechanism = ccpa_meta.get('do_not_sell_mechanism', {})
        if not dns_mechanism.get('webpage_url'):
            errors.append(
                "ccpa_metadata.do_not_sell_mechanism.webpage_url is required. "
                "This must be a prominent link on your website for users to opt-out of sale."
            )

        # If selling personal information, validate sale details
        sale_info = ccpa_meta.get('sale_of_personal_info', {})
        if sale_info.get('is_sold'):
            if not sale_info.get('categories_sold'):
                errors.append(
                    "When sale_of_personal_info.is_sold is true, "
                    "categories_sold is required"
                )
            if not sale_info.get('third_parties'):
                errors.append(
                    "When sale_of_personal_info.is_sold is true, "
                    "third_parties list is required"
                )

        # If sharing for advertising, validate sharing details
        sharing_info = ccpa_meta.get('sharing_for_ads', {})
        if sharing_info.get('is_shared'):
            if not sharing_info.get('categories_shared'):
                errors.append(
                    "When sharing_for_ads.is_shared is true, "
                    "categories_shared is required"
                )

        return errors
