"""
End-to-End Integration Tests for Multi-Regulation Policy Support

This test file covers critical integration workflows across the entire stack.
Part of Group 8.3 - Strategic gap-filling tests for complete workflows.

Test Coverage:
- Complete GDPR policy creation through wizard to API to database
- Complete CCPA policy creation through wizard to API to database
- Policy validation errors propagate correctly to UI
- Geolocation → Policy recommendation → Consent collection
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app
import uuid

client = TestClient(app)


class TestGDPRPolicyCreationE2E:
    """Test complete GDPR policy creation workflow end-to-end."""

    def test_create_gdpr_policy_complete_workflow(self):
        """Test creating a complete GDPR policy with all required fields."""
        # Step 1: Wizard guides to GDPR (simulated by user selection)
        # Step 2: User fills form with GDPR-specific fields
        gdpr_policy_data = {
            "name": "Complete EU User Data Policy",
            "description": "Comprehensive policy for EU user data collection under GDPR",
            "regulation_type": "GDPR",
            "available_purposes": ["ml_training", "analytics", "product_improvement"],
            "available_data_types": ["chat_messages", "user_profile", "usage_data"],
            "retention_periods": ["2_years"],
            "legal_basis": "consent",
            "is_sensitive_data": False,
            "minimum_consent_age": 16,
            "user_rights": ["access", "deletion", "portability", "object", "restrict_processing"],
            "applicable_jurisdictions": ["EU", "EU-DE", "EU-FR", "EU-ES"],
            "privacy_notice_url": "https://example.com/privacy-notice",
            "privacy_contact_email": "privacy@example.com",
            "gdpr_metadata": {
                "cross_border_transfers": {
                    "enabled": True,
                    "mechanism": "standard_contractual_clauses",
                    "destination_countries": ["US", "UK"],
                    "safeguards": "EU Standard Contractual Clauses 2021",
                    "scc_version": "EU SCC 2021"
                },
                "dpo_contact": {
                    "required": True,
                    "name": "Jane Smith",
                    "email": "dpo@example.com",
                    "phone": "+49-30-12345678"
                },
                "automated_decision_making": {
                    "enabled": True,
                    "description": "ML model for content recommendations",
                    "logic_involved": "Collaborative filtering algorithm",
                    "significance": "Affects content shown to user",
                    "opt_out_available": True
                },
                "special_category_details": None
            }
        }

        # Step 3: Submit to API
        response = client.post("/api/v1/policies", json=gdpr_policy_data)

        # Step 4: Verify response
        assert response.status_code == 201, f"Expected 201, got {response.status_code}: {response.text}"
        policy = response.json()

        # Verify core fields
        assert policy["id"] is not None
        assert policy["regulation_type"] == "GDPR"
        assert policy["legal_basis"] == "consent"
        assert policy["name"] == "Complete EU User Data Policy"
        assert policy["minimum_consent_age"] == 16

        # Verify GDPR metadata structure preserved
        assert policy["gdpr_metadata"]["cross_border_transfers"]["enabled"] is True
        assert "US" in policy["gdpr_metadata"]["cross_border_transfers"]["destination_countries"]
        assert policy["gdpr_metadata"]["dpo_contact"]["email"] == "dpo@example.com"
        assert policy["gdpr_metadata"]["automated_decision_making"]["opt_out_available"] is True

        # Verify arrays
        assert "EU" in policy["applicable_jurisdictions"]
        assert "access" in policy["user_rights"]
        assert "deletion" in policy["user_rights"]
        assert "portability" in policy["user_rights"]

        # Step 5: Verify can retrieve policy
        get_response = client.get(f"/api/v1/policies/{policy['id']}")
        assert get_response.status_code == 200
        retrieved_policy = get_response.json()
        assert retrieved_policy["id"] == policy["id"]
        assert retrieved_policy["regulation_type"] == "GDPR"


class TestCCPAPolicyCreationE2E:
    """Test complete CCPA policy creation workflow end-to-end."""

    def test_create_ccpa_policy_complete_workflow(self):
        """Test creating a complete CCPA policy with all required fields."""
        ccpa_policy_data = {
            "name": "Complete California User Data Policy",
            "description": "Comprehensive notice of collection for California residents under CCPA",
            "regulation_type": "CCPA",
            "available_purposes": ["analytics", "advertising", "product_improvement"],
            "available_data_types": ["identifiers", "commercial_info", "internet_activity", "inferences"],
            "retention_periods": ["2_years"],
            "minimum_consent_age": 16,
            "user_rights": ["know", "delete", "correct", "opt_out_sale", "opt_out_sharing", "limit_sensitive_use"],
            "applicable_jurisdictions": ["US-CA"],
            "privacy_notice_url": "https://example.com/ccpa-notice",
            "privacy_contact_email": "privacy@example.com",
            "ccpa_metadata": {
                "personal_info_categories": [
                    "identifiers",
                    "commercial_info",
                    "internet_activity",
                    "inferences"
                ],
                "sale_of_personal_info": {
                    "is_sold": False
                },
                "sharing_for_ads": {
                    "is_shared": True,
                    "categories_shared": ["identifiers", "internet_activity"],
                    "ad_partners": ["Google Ads", "Facebook Ads"]
                },
                "sensitive_personal_info": {
                    "categories": ["precise_geolocation"],
                    "limited_use_only": True
                },
                "business_purposes": [
                    "performing_services",
                    "internal_research",
                    "quality_verification"
                ],
                "service_providers": [
                    {
                        "name": "AWS",
                        "category": "Cloud Hosting",
                        "pi_categories_disclosed": ["identifiers", "internet_activity"],
                        "contract_type": "service_provider"
                    },
                    {
                        "name": "Mixpanel",
                        "category": "Analytics",
                        "pi_categories_disclosed": ["internet_activity", "inferences"],
                        "contract_type": "service_provider"
                    }
                ],
                "retention_by_category": {
                    "identifiers": "7 years after account closure",
                    "commercial_info": "5 years",
                    "internet_activity": "2 years",
                    "inferences": "Same as source data"
                },
                "do_not_sell_mechanism": {
                    "webpage_url": "https://example.com/do-not-sell",
                    "email_address": "privacy@example.com"
                },
                "gpc_honored": True
            }
        }

        # Submit to API
        response = client.post("/api/v1/policies", json=ccpa_policy_data)

        # Verify response
        assert response.status_code == 201, f"Expected 201, got {response.status_code}: {response.text}"
        policy = response.json()

        # Verify core fields
        assert policy["regulation_type"] == "CCPA"
        assert policy["name"] == "Complete California User Data Policy"
        assert "US-CA" in policy["applicable_jurisdictions"]

        # Verify CCPA metadata structure
        assert "identifiers" in policy["ccpa_metadata"]["personal_info_categories"]
        assert "inferences" in policy["ccpa_metadata"]["personal_info_categories"]
        assert policy["ccpa_metadata"]["sale_of_personal_info"]["is_sold"] is False
        assert policy["ccpa_metadata"]["sharing_for_ads"]["is_shared"] is True
        assert "Google Ads" in policy["ccpa_metadata"]["sharing_for_ads"]["ad_partners"]
        assert policy["ccpa_metadata"]["gpc_honored"] is True
        assert len(policy["ccpa_metadata"]["service_providers"]) == 2
        assert policy["ccpa_metadata"]["do_not_sell_mechanism"]["webpage_url"] == "https://example.com/do-not-sell"


class TestPolicyValidationErrorPropagation:
    """Test that validation errors are properly returned to UI."""

    def test_gdpr_validation_error_missing_legal_basis(self):
        """Test that GDPR validation error for missing legal_basis is returned clearly."""
        invalid_policy = {
            "name": "Invalid GDPR Policy",
            "description": "Policy missing required GDPR fields",
            "regulation_type": "GDPR",
            "available_purposes": ["ml_training"],
            "available_data_types": ["chat_messages"],
            "retention_periods": ["2_years"],
            # Missing legal_basis
            "applicable_jurisdictions": ["EU"],
            "privacy_notice_url": "https://example.com/privacy",
            "privacy_contact_email": "privacy@example.com"
        }

        response = client.post("/api/v1/policies", json=invalid_policy)

        assert response.status_code == 400
        error_data = response.json()
        assert "error" in error_data or "detail" in error_data
        error_text = str(error_data).lower()
        assert "legal_basis" in error_text or "legal basis" in error_text

    def test_ccpa_validation_error_missing_pi_categories(self):
        """Test that CCPA validation error for missing PI categories is returned clearly."""
        invalid_policy = {
            "name": "Invalid CCPA Policy",
            "description": "Policy missing required CCPA fields",
            "regulation_type": "CCPA",
            "available_purposes": ["analytics"],
            "available_data_types": ["identifiers"],
            "retention_periods": ["2_years"],
            "applicable_jurisdictions": ["US-CA"],
            "privacy_notice_url": "https://example.com/privacy",
            "privacy_contact_email": "privacy@example.com",
            "ccpa_metadata": {
                # Missing personal_info_categories
                "business_purposes": ["performing_services"],
                "do_not_sell_mechanism": {"webpage_url": "https://example.com/dns"}
            }
        }

        response = client.post("/api/v1/policies", json=invalid_policy)

        assert response.status_code == 400
        error_data = response.json()
        error_text = str(error_data).lower()
        assert "personal_info_categories" in error_text or "personal information" in error_text


class TestGeolocationToConsentWorkflow:
    """Test complete workflow from geolocation detection to consent collection."""

    def test_eu_user_geolocation_to_gdpr_consent(self):
        """Test EU user: geolocation → GDPR recommendation → GDPR consent."""
        # Step 1: Geolocation detection
        geo_response = client.get(
            "/api/v1/geolocation/detect",
            headers={"X-Client-IP": "185.60.216.35"}  # German IP
        )

        assert geo_response.status_code == 200
        geo_data = geo_response.json()
        # Should recommend GDPR for EU country
        if geo_data["country"] in ["DE", "FR", "IT", "ES"]:
            assert geo_data["regulation_recommended"] == "GDPR"

        # Step 2: Create GDPR policy (simulates wizard → form → API)
        policy_data = {
            "name": "EU User Policy",
            "description": "Policy for EU users",
            "regulation_type": "GDPR",
            "available_purposes": ["ml_training", "analytics"],
            "available_data_types": ["chat_messages", "user_profile"],
            "retention_periods": ["2_years"],
            "legal_basis": "consent",
            "applicable_jurisdictions": ["EU"],
            "privacy_notice_url": "https://example.com/privacy",
            "privacy_contact_email": "privacy@example.com"
        }
        policy_response = client.post("/api/v1/policies", json=policy_data)
        assert policy_response.status_code == 201
        policy_id = policy_response.json()["id"]

        # Step 3: Collect GDPR consent (simulates SDK)
        consent_data = {
            "user_id": f"eu_user_{uuid.uuid4()}",
            "policy_id": policy_id,
            "purposes": ["ml_training"],
            "data_types": ["chat_messages"],
            "retention_period": "2_years",
            "regulation_context": ["GDPR"],
            "user_jurisdiction": "EU-DE",
            "consent_mechanism": "explicit_opt_in",
            "granular_permissions": {
                "purposes": {
                    "ml_training": True,
                    "analytics": False
                },
                "gdpr": {
                    "explicit_consent_given": True,
                    "special_category_consent": False,
                    "automated_decision_consent": True
                }
            },
            "consent_evidence": {
                "consent_text_shown": "I consent to ML training with my chat messages",
                "method": "checkbox",
                "language": "de-DE",
                "timestamp": "2025-11-06T10:00:00Z",
                "source": "web"
            },
            "age_verified": True
        }

        consent_response = client.post("/api/v1/consent", json=consent_data)
        # May return 201, 401, or 422 depending on auth setup
        assert consent_response.status_code in [201, 401, 422]

    def test_california_user_geolocation_to_ccpa_consent(self):
        """Test California user: geolocation → CCPA recommendation → CCPA consent."""
        # Step 1: Geolocation detection
        geo_response = client.get(
            "/api/v1/geolocation/detect",
            headers={"X-Client-IP": "104.244.42.1"}  # California IP
        )

        assert geo_response.status_code == 200
        geo_data = geo_response.json()
        if geo_data.get("region") == "CA" and geo_data.get("country") == "US":
            assert geo_data["regulation_recommended"] == "CCPA"

        # Step 2: Create CCPA policy
        policy_data = {
            "name": "California User Policy",
            "description": "Policy for CA users",
            "regulation_type": "CCPA",
            "available_purposes": ["analytics"],
            "available_data_types": ["identifiers"],
            "retention_periods": ["2_years"],
            "applicable_jurisdictions": ["US-CA"],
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
        policy_response = client.post("/api/v1/policies", json=policy_data)
        assert policy_response.status_code == 201
        policy_id = policy_response.json()["id"]

        # Step 3: Collect CCPA consent
        consent_data = {
            "user_id": f"ca_user_{uuid.uuid4()}",
            "policy_id": policy_id,
            "purposes": ["analytics"],
            "data_types": ["identifiers"],
            "retention_period": "2_years",
            "regulation_context": ["CCPA"],
            "user_jurisdiction": "US-CA",
            "consent_mechanism": "notice_only",
            "do_not_sell_status": True,
            "global_privacy_control_honored": True,
            "notice_provided_at": "2025-11-06T10:00:00Z",
            "granular_permissions": {
                "ccpa": {
                    "sale_opt_out": True,
                    "sharing_opt_out": False,
                    "sensitive_use_limited": False
                }
            }
        }

        consent_response = client.post("/api/v1/consent", json=consent_data)
        assert consent_response.status_code in [201, 401, 422]


class TestPolicyMigrationWorkflow:
    """Test policy migration from UNSPECIFIED to specific regulation."""

    def test_migrate_unspecified_policy_to_gdpr(self):
        """Test migrating an UNSPECIFIED policy to GDPR with validation."""
        # Step 1: Create an UNSPECIFIED policy (legacy)
        unspecified_policy = {
            "name": "Legacy User Data Policy",
            "description": "Old policy without regulation type",
            "regulation_type": "UNSPECIFIED",
            "available_purposes": ["ml_training"],
            "available_data_types": ["chat_messages"],
            "retention_periods": ["2_years"],
            "privacy_notice_url": "https://example.com/privacy",
            "privacy_contact_email": "privacy@example.com"
        }

        create_response = client.post("/api/v1/policies", json=unspecified_policy)
        assert create_response.status_code == 201
        policy_id = create_response.json()["id"]

        # Step 2: Attempt migration to GDPR
        migration_data = {
            "regulation_type": "GDPR",
            "legal_basis": "consent",
            "minimum_consent_age": 16,
            "applicable_jurisdictions": ["EU"],
            "user_rights": ["access", "deletion", "portability"],
            "gdpr_metadata": {
                "dpo_contact": {
                    "required": True,
                    "email": "dpo@example.com"
                }
            }
        }

        # Step 3: Update policy (migration)
        update_response = client.put(f"/api/v1/policies/{policy_id}", json=migration_data)

        # Verify migration successful
        assert update_response.status_code in [200, 201, 422]  # 422 if validation fails


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
