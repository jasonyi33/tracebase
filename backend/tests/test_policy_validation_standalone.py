"""
Standalone test for policy validation with regulation-specific rules.
Tests validation logic without requiring database or API setup.
"""

import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from app.services.validation.policy_validator import PolicyValidationOrchestrator


def test_gdpr_policy_validation():
    """Test GDPR policy validation"""
    validator = PolicyValidationOrchestrator()

    # Valid GDPR policy
    valid_gdpr_policy = {
        "name": "EU User Policy",
        "description": "Policy for EU users",
        "regulation_type": "GDPR",
        "legal_basis": "consent",
        "minimum_consent_age": 16,
        "applicable_jurisdictions": ["EU", "EU-DE"],
        "available_purposes": ["ml_training"],
        "available_data_types": ["chat_messages"],
        "retention_periods": ["2_years"],
        "user_rights": ["access", "deletion", "portability"],
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com"
    }

    result = validator.validate_for_create(valid_gdpr_policy)
    assert result["valid"], f"Valid GDPR policy should pass: {result.get('errors', [])}"
    print("✓ Valid GDPR policy passes validation")

    # Invalid GDPR policy (missing legal_basis)
    invalid_gdpr_policy = {
        **valid_gdpr_policy,
        "legal_basis": None
    }

    result = validator.validate_for_create(invalid_gdpr_policy)
    assert not result["valid"], "GDPR policy without legal_basis should fail"
    assert any("legal_basis" in err.lower() for err in result["errors"]), \
        f"Error should mention legal_basis: {result['errors']}"
    print("✓ GDPR policy without legal_basis fails validation")


def test_ccpa_policy_validation():
    """Test CCPA policy validation"""
    validator = PolicyValidationOrchestrator()

    # Valid CCPA policy
    valid_ccpa_policy = {
        "name": "California User Policy",
        "description": "Policy for CA users",
        "regulation_type": "CCPA",
        "minimum_consent_age": 16,
        "applicable_jurisdictions": ["US-CA"],
        "available_purposes": ["analytics"],
        "available_data_types": ["identifiers"],
        "retention_periods": ["2_years"],
        "user_rights": ["know", "delete", "opt_out_sale"],  # CCPA required rights
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com",
        "ccpa_metadata": {
            "personal_info_categories": ["identifiers", "internet_activity"],
            "business_purposes": ["performing_services"],
            "sale_of_personal_info": {"is_sold": False},
            "do_not_sell_mechanism": {"webpage_url": "https://example.com/dns"},
            "gpc_honored": True
        }
    }

    result = validator.validate_for_create(valid_ccpa_policy)
    assert result["valid"], f"Valid CCPA policy should pass: {result.get('errors', [])}"
    print("✓ Valid CCPA policy passes validation")

    # Invalid CCPA policy (missing do_not_sell_mechanism)
    invalid_ccpa_policy = {
        **valid_ccpa_policy,
        "ccpa_metadata": {
            "personal_info_categories": ["identifiers"],
            "business_purposes": ["performing_services"],
            "sale_of_personal_info": {"is_sold": False}
            # Missing do_not_sell_mechanism
        }
    }

    result = validator.validate_for_create(invalid_ccpa_policy)
    assert not result["valid"], "CCPA policy without do_not_sell_mechanism should fail"
    print("✓ CCPA policy without do_not_sell_mechanism fails validation")


def test_lgpd_policy_validation():
    """Test LGPD policy validation"""
    validator = PolicyValidationOrchestrator()

    # Valid LGPD policy
    valid_lgpd_policy = {
        "name": "Brazilian User Policy",
        "description": "Policy for BR users",
        "regulation_type": "LGPD",
        "legal_basis": "consent",
        "minimum_consent_age": 13,
        "applicable_jurisdictions": ["BR"],
        "available_purposes": ["ml_training"],
        "available_data_types": ["chat_messages"],
        "retention_periods": ["2_years"],
        "user_rights": ["access", "deletion", "portability", "review_automated_decisions"],
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com"
    }

    result = validator.validate_for_create(valid_lgpd_policy)
    assert result["valid"], f"Valid LGPD policy should pass: {result.get('errors', [])}"
    print("✓ Valid LGPD policy passes validation")


def test_pipeda_policy_validation():
    """Test PIPEDA policy validation"""
    validator = PolicyValidationOrchestrator()

    # Valid PIPEDA policy - note the correct structure for consent_type and reasonable_purposes
    valid_pipeda_policy = {
        "name": "Canadian User Policy",
        "description": "Policy for CA users",
        "regulation_type": "PIPEDA",
        "minimum_consent_age": 13,
        "applicable_jurisdictions": ["CA", "CA-ON"],
        "available_purposes": ["ml_training"],
        "available_data_types": ["chat_messages"],
        "retention_periods": ["2_years"],
        "user_rights": ["access", "correction", "challenge_compliance"],  # PIPEDA required rights
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com",
        "pipeda_metadata": {
            "consent_type": {
                "type": "express"  # Must be object with 'type' field
            },
            "accountability": {
                "responsible_person": "John Doe",
                "contact_email": "privacy@example.com"
            },
            "reasonable_purposes": {
                "purposes": ["ml_training"],  # List of purposes
                "reasonableness_justification": "Data used for improving ML models for customer benefit"
            }
        }
    }

    result = validator.validate_for_create(valid_pipeda_policy)
    assert result["valid"], f"Valid PIPEDA policy should pass: {result.get('errors', [])}"
    print("✓ Valid PIPEDA policy passes validation")


def test_unspecified_policy():
    """Test that UNSPECIFIED policies pass without special validation"""
    validator = PolicyValidationOrchestrator()

    unspecified_policy = {
        "name": "Generic Policy",
        "description": "Generic policy without specific regulation",
        "regulation_type": "UNSPECIFIED",
        "available_purposes": ["ml_training"],
        "available_data_types": ["chat_messages"],
        "retention_periods": ["2_years"],
        "privacy_notice_url": "https://example.com/privacy",
        "privacy_contact_email": "privacy@example.com"
    }

    result = validator.validate_for_create(unspecified_policy)
    assert result["valid"], f"UNSPECIFIED policy should pass basic validation: {result.get('errors', [])}"
    print("✓ UNSPECIFIED policy passes validation")


def main():
    """Run all tests"""
    print("\n=== Testing Policy Validation ===\n")

    try:
        test_gdpr_policy_validation()
        test_ccpa_policy_validation()
        test_lgpd_policy_validation()
        test_pipeda_policy_validation()
        test_unspecified_policy()

        print("\n✅ All policy validation tests passed!\n")
        return 0
    except AssertionError as e:
        print(f"\n❌ Test failed: {e}\n")
        return 1
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}\n")
        import traceback
        traceback.print_exc()
        return 1


if __name__ == "__main__":
    sys.exit(main())
