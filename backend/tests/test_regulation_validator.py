"""
Tests for RegulationValidator service
"""
import pytest
from app.services.regulation_validator import RegulationValidator
from app.schemas.policy import PolicyCreate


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
            gdpr_metadata={
                "dpo_contact": "dpo@example.com",
                "data_transfer_mechanisms": ["standard_contractual_clauses"]
            },
            jurisdictions=["EU", "DE"]
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is True
        assert len(result.errors) == 0
    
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
            legal_basis="legitimate_interest",
            gdpr_metadata={
                "dpo_contact": "dpo@example.com",
                "legitimate_interest_assessment": "Necessary for fraud prevention"
            }
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is True
        assert len(result.errors) == 0
    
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
            gdpr_metadata={}
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is False
        assert any("dpo_contact" in error.lower() for error in result.errors)
    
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
            legal_basis="legitimate_interest",
            gdpr_metadata={
                "dpo_contact": "dpo@example.com"
            }
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is False
        assert any("legitimate_interest_assessment" in error.lower() for error in result.errors)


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
            ccpa_metadata={
                "do_not_sell_link": "https://example.com/do-not-sell",
                "sale_opt_out_enabled": True
            },
            jurisdictions=["US-CA"]
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is True
        assert len(result.errors) == 0
    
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
            ccpa_metadata={
                "sale_opt_out_enabled": True
            }
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is False
        assert any("do_not_sell_link" in error.lower() for error in result.errors)
    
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
            ccpa_metadata={
                "do_not_sell_link": "https://example.com/do-not-sell",
                "sale_opt_out_enabled": True
            }
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is False
        assert any("legal_basis" in error.lower() for error in result.errors)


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
            lgpd_metadata={
                "dpo_email": "encarregado@example.com"
            },
            jurisdictions=["BR"]
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is True
        assert len(result.errors) == 0
    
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
            lgpd_metadata={}
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is False
        assert any("dpo_email" in error.lower() for error in result.errors)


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
            pipeda_metadata={
                "privacy_officer_contact": "privacy@example.com"
            },
            jurisdictions=["CA"]
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is True
        assert len(result.errors) == 0
    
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
            pipeda_metadata={}
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is False
        assert any("privacy_officer_contact" in error.lower() for error in result.errors)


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
            ccpa_metadata={
                "do_not_sell_link": "https://example.com/do-not-sell",
                "sale_opt_out_enabled": True
            },
            jurisdictions=["US-CA"]
        )
        
        result = validator.validate_policy(policy)
        assert result.is_valid is True
        assert len(result.errors) == 0
