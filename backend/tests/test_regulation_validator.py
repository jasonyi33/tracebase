"""
Tests for RegulationValidator service
"""
import pytest
from app.services.regulation_validator import RegulationValidator
from app.schemas.policy import (
    PolicyCreate,
    GDPRMetadata,
    CCPAMetadata,
    LGPDMetadata,
    PIPEDAMetadata
)


@pytest.fixture
def validator():
    """Create a RegulationValidator instance"""
    return RegulationValidator()


class TestGDPRValidation:
    """Test GDPR regulation validation"""
    
    def test_valid_gdpr_policy_with_consent(self, validator):
        """Test valid GDPR policy with consent legal basis"""
        policy = PolicyCreate(
            name="GDPR Test Policy",
            description="Test GDPR compliance",
            version="1.0",
            available_purposes=["ml_training"],
            available_data_types=["chat_messages"],
            retention_periods=["1_year"],
            regulation_type="GDPR",
            legal_basis="consent",
            gdpr_metadata=GDPRMetadata(
                legal_basis="consent",
                dpo_contact="dpo@example.com"
            ),
            jurisdictions=["EU", "DE"]
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is True
        assert len(result["errors"]) == 0
    
    def test_valid_gdpr_policy_with_legitimate_interest(self, validator):
        """Test valid GDPR policy with legitimate interest"""
        policy = PolicyCreate(
            name="GDPR Test Policy",
            description="Test GDPR compliance",
            version="1.0",
            available_purposes=["analytics"],
            available_data_types=["usage_data"],
            retention_periods=["1_year"],
            regulation_type="GDPR",
            legal_basis="legitimate_interests",
            gdpr_metadata=GDPRMetadata(
                legal_basis="legitimate_interests",
                dpo_contact="dpo@example.com",
                data_retention_policy="Data retained for 1 year based on legitimate business interests"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is True
        assert len(result["errors"]) == 0
    
    def test_gdpr_missing_dpo_contact(self, validator):
        """Test GDPR validation fails without DPO contact"""
        policy = PolicyCreate(
            name="GDPR Test Policy",
            description="Test GDPR compliance",
            version="1.0",
            available_purposes=["ml_training"],
            available_data_types=["chat_messages"],
            retention_periods=["1_year"],
            regulation_type="GDPR",
            legal_basis="consent",
            gdpr_metadata=GDPRMetadata(
                legal_basis="consent"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is False
        assert any("dpo_contact" in error.lower() for error in result["errors"])
    
    def test_gdpr_missing_legitimate_interest_assessment(self, validator):
        """Test GDPR fails without legitimate interest assessment when required"""
        policy = PolicyCreate(
            name="GDPR Test Policy",
            description="Test GDPR compliance",
            version="1.0",
            available_purposes=["analytics"],
            available_data_types=["usage_data"],
            retention_periods=["1_year"],
            regulation_type="GDPR",
            legal_basis="legitimate_interests",
            gdpr_metadata=GDPRMetadata(
                legal_basis="legitimate_interests",
                dpo_contact="dpo@example.com"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is False
        assert any("legitimate_interest_assessment" in error.lower() for error in result["errors"])


class TestCCPAValidation:
    """Test CCPA regulation validation"""
    
    def test_valid_ccpa_policy(self, validator):
        """Test valid CCPA policy"""
        policy = PolicyCreate(
            name="CCPA Test Policy",
            description="Test CCPA compliance",
            version="1.0",
            available_purposes=["marketing"],
            available_data_types=["user_profile"],
            retention_periods=["2_years"],
            regulation_type="CCPA",
            legal_basis="notice_and_opportunity",
            ccpa_metadata=CCPAMetadata(
                do_not_sell_link="https://example.com/do-not-sell",
                opt_out_link="https://example.com/opt-out",
                data_sale_disclosure="We may sell personal information to third parties for advertising purposes",
                verified_request_process="Submit requests through our privacy portal with email verification",
                third_party_categories=["advertisers", "analytics_providers"]
            ),
            jurisdictions=["US"]
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is True
        assert len(result["errors"]) == 0
    
    def test_ccpa_missing_do_not_sell_link(self, validator):
        """Test CCPA validation fails without do-not-sell link"""
        policy = PolicyCreate(
            name="CCPA Test Policy",
            description="Test CCPA compliance",
            version="1.0",
            available_purposes=["marketing"],
            available_data_types=["user_profile"],
            retention_periods=["2_years"],
            regulation_type="CCPA",
            legal_basis="notice_and_opportunity",
            ccpa_metadata=CCPAMetadata(
                do_not_sell_link=None,
                opt_out_link="https://example.com/opt-out",
                data_sale_disclosure="We may sell your personal information to third parties for marketing purposes and analytics",
                verified_request_process="Submit your verified request via our privacy portal using your account credentials"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is False
        assert any("do_not_sell_link" in error.lower() for error in result["errors"])
    
    def test_ccpa_invalid_legal_basis(self, validator):
        """Test CCPA validation fails with invalid legal basis"""
        policy = PolicyCreate(
            name="CCPA Test Policy",
            description="Test CCPA compliance",
            version="1.0",
            available_purposes=["marketing"],
            available_data_types=["user_profile"],
            retention_periods=["2_years"],
            regulation_type="CCPA",
            legal_basis="consent",
            ccpa_metadata=CCPAMetadata(
                do_not_sell_link="https://example.com/do-not-sell",
                opt_out_link="https://example.com/opt-out",
                data_sale_disclosure="We may sell personal information",
                verified_request_process="Submit via privacy portal"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is False
        assert any("legal_basis" in error.lower() for error in result["errors"])


class TestLGPDValidation:
    """Test LGPD regulation validation"""
    
    def test_valid_lgpd_policy(self, validator):
        """Test valid LGPD policy"""
        policy = PolicyCreate(
            name="LGPD Test Policy",
            description="Test LGPD compliance",
            version="1.0",
            available_purposes=["analytics"],
            available_data_types=["usage_data"],
            retention_periods=["1_year"],
            regulation_type="LGPD",
            legal_basis="consent",
            lgpd_metadata=LGPDMetadata(
                legal_basis="consent",
                data_protection_officer="encarregado@example.com",
                security_measures="Encryption at rest and in transit, access controls, regular audits",
                data_subject_rights_info="Users can access, correct, delete their data via privacy portal"
            ),
            jurisdictions=["BR"]
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is True
        assert len(result["errors"]) == 0
    
    def test_lgpd_missing_dpo_email(self, validator):
        """Test LGPD validation fails without DPO email"""
        policy = PolicyCreate(
            name="LGPD Test Policy",
            description="Test LGPD compliance",
            version="1.0",
            available_purposes=["analytics"],
            available_data_types=["usage_data"],
            retention_periods=["1_year"],
            regulation_type="LGPD",
            legal_basis="consent",
            lgpd_metadata=LGPDMetadata(
                legal_basis="consent",
                data_protection_officer="dpo-example-com",
                security_measures="Encryption at rest and in transit",
                data_subject_rights_info="Users can access their data"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is False
        assert any("dpo" in error.lower() or "email" in error.lower() for error in result["errors"])


class TestPIPEDAValidation:
    """Test PIPEDA regulation validation"""
    
    def test_valid_pipeda_policy(self, validator):
        """Test valid PIPEDA policy"""
        policy = PolicyCreate(
            name="PIPEDA Test Policy",
            description="Test PIPEDA compliance",
            version="1.0",
            available_purposes=["analytics"],
            available_data_types=["usage_data"],
            retention_periods=["1_year"],
            regulation_type="PIPEDA",
            legal_basis="consent",
            privacy_contact="privacy@example.com",
            pipeda_metadata=PIPEDAMetadata(
                consent_type="express_consent",
                purpose_limitation="Data collected solely for analytics and service improvement",
                accuracy_measures="Regular data quality audits and user update mechanisms",
                safeguards="Encryption at rest and in transit, access controls, regular security audits",
                openness_statement="Our privacy policy is publicly available at https://example.com/privacy",
                individual_access_process="Users can request data access through our privacy portal",
                challenging_compliance="Contact privacy officer via email or submit complaint to Privacy Commissioner"
            ),
            jurisdictions=["CA"]
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is True
        assert len(result["errors"]) == 0
    
    def test_pipeda_missing_privacy_officer(self, validator):
        """Test PIPEDA validation fails without privacy officer contact"""
        policy = PolicyCreate(
            name="PIPEDA Test Policy",
            description="Test PIPEDA compliance",
            version="1.0",
            available_purposes=["analytics"],
            available_data_types=["usage_data"],
            retention_periods=["1_year"],
            regulation_type="PIPEDA",
            legal_basis="consent",
            pipeda_metadata=PIPEDAMetadata(
                consent_type="express_consent",
                purpose_limitation="Data collected for analytics only",
                accuracy_measures="Regular data quality audits",
                safeguards="Encryption and access controls",
                openness_statement="Privacy policy available at https://example.com/privacy",
                individual_access_process="Request via privacy portal",
                challenging_compliance="Contact privacy commissioner"
            )
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is False
        assert any("privacy" in error.lower() and ("contact" in error.lower() or "officer" in error.lower()) for error in result["errors"])


class TestCPRAValidation:
    """Test CPRA regulation validation"""
    
    def test_valid_cpra_policy(self, validator):
        """Test valid CPRA policy"""
        policy = PolicyCreate(
            name="CPRA Test Policy",
            description="Test CPRA compliance",
            version="1.0",
            available_purposes=["marketing"],
            available_data_types=["user_profile"],
            retention_periods=["2_years"],
            regulation_type="CPRA",
            legal_basis="notice_and_opportunity",
            ccpa_metadata=CCPAMetadata(
                do_not_sell_link="https://example.com/do-not-sell",
                opt_out_link="https://example.com/opt-out",
                data_sale_disclosure="We may sell or share personal information for advertising",
                verified_request_process="Submit requests via privacy portal with identity verification",
                third_party_categories=["advertisers", "analytics_providers"],
                sensitive_personal_info_notice="We collect sensitive personal information including precise geolocation"
            ),
            jurisdictions=["US"]
        )
        
        result = validator.validate_policy(policy)
        assert result["is_valid"] is True
        assert len(result["errors"]) == 0
