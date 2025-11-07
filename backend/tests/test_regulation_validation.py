"""
Tests for regulation-specific policy validation.

This test suite covers critical validation rules for each regulation type.
Tests focus on:
- Required fields enforcement
- Conditional validation rules
- Age constraints
- Jurisdiction requirements
- Metadata structure validation
"""

import pytest
from app.services.validation.gdpr_validator import GDPRPolicyValidator
from app.services.validation.ccpa_validator import CCPAPolicyValidator
from app.services.validation.lgpd_validator import LGPDPolicyValidator
from app.services.validation.pipeda_validator import PIPEDAPolicyValidator
from app.services.validation.policy_validator import PolicyValidationOrchestrator


class TestGDPRValidation:
    """Test GDPR-specific validation rules."""

    def test_gdpr_requires_legal_basis(self):
        """GDPR policies must specify a legal basis."""
        validator = GDPRPolicyValidator()

        policy_data = {
            "name": "Test GDPR Policy",
            "regulation_type": "GDPR",
            "applicable_jurisdictions": ["EU"],
            "user_rights": ["access", "deletion", "portability"],
            # Missing legal_basis
        }

        errors = validator.validate(policy_data)
        assert len(errors) > 0
        assert any("legal_basis" in error.lower() for error in errors)

    def test_gdpr_enforces_age_range(self):
        """GDPR minimum_consent_age must be between 13-16."""
        validator = GDPRPolicyValidator()

        # Test age too low
        policy_data = {
            "name": "Test GDPR Policy",
            "regulation_type": "GDPR",
            "legal_basis": "consent",
            "minimum_consent_age": 12,  # Too young
            "applicable_jurisdictions": ["EU"],
            "user_rights": ["access", "deletion", "portability"],
        }

        errors = validator.validate(policy_data)
        assert any("13 and 16" in error or "13-16" in error for error in errors)

        # Test age too high
        policy_data["minimum_consent_age"] = 17  # Too old
        errors = validator.validate(policy_data)
        assert any("13 and 16" in error or "13-16" in error for error in errors)

        # Test valid ages
        for valid_age in [13, 14, 15, 16]:
            policy_data["minimum_consent_age"] = valid_age
            errors = validator.validate(policy_data)
            # Should not have age-related errors
            assert not any("age" in error.lower() and ("13" in error or "16" in error) for error in errors)


class TestCCPAValidation:
    """Test CCPA-specific validation rules."""

    def test_ccpa_requires_personal_info_categories(self):
        """CCPA policies must specify personal info categories."""
        validator = CCPAPolicyValidator()

        policy_data = {
            "name": "Test CCPA Policy",
            "regulation_type": "CCPA",
            "applicable_jurisdictions": ["US-CA"],
            "user_rights": ["know", "delete", "opt_out_sale"],
            "ccpa_metadata": {
                # Missing personal_info_categories
                "business_purposes": ["performing_services"],
                "do_not_sell_mechanism": {"webpage_url": "https://example.com/do-not-sell"}
            }
        }

        errors = validator.validate(policy_data)
        assert len(errors) > 0
        assert any("personal_info_categories" in error.lower() for error in errors)

    def test_ccpa_requires_do_not_sell_mechanism_url(self):
        """CCPA policies must provide Do Not Sell mechanism URL."""
        validator = CCPAPolicyValidator()

        policy_data = {
            "name": "Test CCPA Policy",
            "regulation_type": "CCPA",
            "applicable_jurisdictions": ["US-CA"],
            "user_rights": ["know", "delete", "opt_out_sale"],
            "ccpa_metadata": {
                "personal_info_categories": ["identifiers", "internet_activity"],
                "business_purposes": ["performing_services"],
                "do_not_sell_mechanism": {}  # Missing webpage_url
            }
        }

        errors = validator.validate(policy_data)
        assert len(errors) > 0
        assert any("webpage_url" in error.lower() for error in errors)


class TestLGPDValidation:
    """Test LGPD-specific validation rules."""

    def test_lgpd_requires_legal_basis(self):
        """LGPD policies must specify a legal basis."""
        validator = LGPDPolicyValidator()

        policy_data = {
            "name": "Test LGPD Policy",
            "regulation_type": "LGPD",
            "applicable_jurisdictions": ["BR"],
            "user_rights": ["access", "deletion", "portability", "review_automated_decisions"],
            # Missing legal_basis
        }

        errors = validator.validate(policy_data)
        assert len(errors) > 0
        assert any("legal_basis" in error.lower() for error in errors)


class TestPIPEDAValidation:
    """Test PIPEDA-specific validation rules."""

    def test_pipeda_requires_consent_type(self):
        """PIPEDA policies must specify consent type."""
        validator = PIPEDAPolicyValidator()

        policy_data = {
            "name": "Test PIPEDA Policy",
            "regulation_type": "PIPEDA",
            "applicable_jurisdictions": ["CA"],
            "user_rights": ["access", "correction", "challenge_compliance"],
            "pipeda_metadata": {
                # Missing consent_type
                "reasonable_purposes": {
                    "purposes": ["product_improvement"],
                    "reasonableness_justification": "Required for service"
                },
                "accountability": {
                    "responsible_person": "Privacy Officer",
                    "contact_email": "privacy@example.ca"
                }
            }
        }

        errors = validator.validate(policy_data)
        assert len(errors) > 0
        assert any("consent_type" in error.lower() for error in errors)

    def test_pipeda_requires_accountability(self):
        """PIPEDA policies must specify accountability information."""
        validator = PIPEDAPolicyValidator()

        policy_data = {
            "name": "Test PIPEDA Policy",
            "regulation_type": "PIPEDA",
            "applicable_jurisdictions": ["CA"],
            "user_rights": ["access", "correction", "challenge_compliance"],
            "pipeda_metadata": {
                "consent_type": {"type": "express"},
                "reasonable_purposes": {
                    "purposes": ["product_improvement"],
                    "reasonableness_justification": "Required for service"
                },
                # Missing accountability
            }
        }

        errors = validator.validate(policy_data)
        assert len(errors) > 0
        assert any("accountability" in error.lower() or "responsible_person" in error.lower() for error in errors)


class TestValidationErrorFormat:
    """Test that validation errors are returned in a consistent format."""

    def test_validation_errors_are_list_of_strings(self):
        """Validators should return errors as a list of strings."""
        validator = GDPRPolicyValidator()

        policy_data = {
            "name": "Test",
            "regulation_type": "GDPR",
            # Missing multiple required fields
        }

        errors = validator.validate(policy_data)
        assert isinstance(errors, list)
        assert all(isinstance(error, str) for error in errors)
        assert len(errors) > 0

    def test_validation_orchestrator_aggregates_errors(self):
        """Orchestrator should aggregate errors from validators."""
        orchestrator = PolicyValidationOrchestrator()

        policy_data = {
            "name": "Test GDPR Policy",
            "regulation_type": "GDPR",
            # Missing required GDPR fields
        }

        errors = orchestrator.validate(policy_data)
        assert isinstance(errors, list)
        assert all(isinstance(error, str) for error in errors)
        # Should have errors from GDPR validator
        assert len(errors) > 0
