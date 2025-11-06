"""
Tests for GeolocationService
"""
import pytest
from unittest.mock import Mock, patch
from app.services.geolocation_service import GeolocationService


@pytest.fixture
def geo_service():
    """Create a GeolocationService instance"""
    return GeolocationService()


class TestGeolocationDetection:
    """Test IP geolocation detection"""
    
    @patch('app.services.geolocation_service.requests.get')
    def test_detect_jurisdiction_eu(self, mock_get, geo_service):
        """Test detecting EU jurisdiction"""
        mock_response = Mock()
        mock_response.json.return_value = {
            "countryCode": "DE",
            "country": "Germany",
            "regionName": "Bavaria",
            "city": "Munich"
        }
        mock_response.status_code = 200
        mock_get.return_value = mock_response
        
        result = geo_service.detect_jurisdiction("1.2.3.4")
        
        assert result["country_code"] == "DE"
        assert result["country"] == "Germany"
        assert result["suggested_regulation"] == "GDPR"
        assert "EU" in result["jurisdictions"]
    
    @patch('app.services.geolocation_service.requests.get')
    def test_detect_jurisdiction_california(self, mock_get, geo_service):
        """Test detecting California jurisdiction"""
        mock_response = Mock()
        mock_response.json.return_value = {
            "countryCode": "US",
            "country": "United States",
            "regionName": "California",
            "region": "CA",
            "city": "San Francisco"
        }
        mock_response.status_code = 200
        mock_get.return_value = mock_response
        
        result = geo_service.detect_jurisdiction("8.8.8.8")
        
        assert result["country_code"] == "US"
        assert result["region"] == "CA"
        assert result["suggested_regulation"] == "CCPA"
        assert "US-CA" in result["jurisdictions"]
    
    @patch('app.services.geolocation_service.requests.get')
    def test_detect_jurisdiction_brazil(self, mock_get, geo_service):
        """Test detecting Brazil jurisdiction"""
        mock_response = Mock()
        mock_response.json.return_value = {
            "countryCode": "BR",
            "country": "Brazil",
            "regionName": "São Paulo",
            "city": "São Paulo"
        }
        mock_response.status_code = 200
        mock_get.return_value = mock_response
        
        result = geo_service.detect_jurisdiction("200.1.2.3")
        
        assert result["country_code"] == "BR"
        assert result["suggested_regulation"] == "LGPD"
        assert "BR" in result["jurisdictions"]
    
    @patch('app.services.geolocation_service.requests.get')
    def test_detect_jurisdiction_canada(self, mock_get, geo_service):
        """Test detecting Canada jurisdiction"""
        mock_response = Mock()
        mock_response.json.return_value = {
            "countryCode": "CA",
            "country": "Canada",
            "regionName": "Ontario",
            "city": "Toronto"
        }
        mock_response.status_code = 200
        mock_get.return_value = mock_response
        
        result = geo_service.detect_jurisdiction("99.1.2.3")
        
        assert result["country_code"] == "CA"
        assert result["suggested_regulation"] == "PIPEDA"
        assert "CA" in result["jurisdictions"]
    
    @patch('app.services.geolocation_service.requests.get')
    def test_detect_jurisdiction_api_failure(self, mock_get, geo_service):
        """Test handling API failure"""
        mock_get.side_effect = Exception("API error")
        
        result = geo_service.detect_jurisdiction("1.2.3.4")
        
        assert result["country_code"] is None
        assert result["suggested_regulation"] is None
        assert "error" in result


class TestJurisdictionMapping:
    """Test jurisdiction to regulation mapping"""
    
    def test_get_regulation_for_eu_country(self, geo_service):
        """Test GDPR mapping for EU countries"""
        regulations = geo_service.get_applicable_regulations("DE")
        assert "GDPR" in regulations
        
        regulations = geo_service.get_applicable_regulations("FR")
        assert "GDPR" in regulations
    
    def test_get_regulation_for_california(self, geo_service):
        """Test CCPA/CPRA mapping for California"""
        regulations = geo_service.get_applicable_regulations("US-CA")
        assert "CCPA" in regulations or "CPRA" in regulations
    
    def test_get_regulation_for_brazil(self, geo_service):
        """Test LGPD mapping for Brazil"""
        regulations = geo_service.get_applicable_regulations("BR")
        assert "LGPD" in regulations
    
    def test_get_regulation_for_canada(self, geo_service):
        """Test PIPEDA mapping for Canada"""
        regulations = geo_service.get_applicable_regulations("CA")
        assert "PIPEDA" in regulations
    
    def test_get_regulation_for_unknown_jurisdiction(self, geo_service):
        """Test handling unknown jurisdiction"""
        regulations = geo_service.get_applicable_regulations("XX")
        assert len(regulations) == 0 or regulations == []


class TestRegulationMetadata:
    """Test regulation metadata retrieval"""
    
    def test_get_gdpr_requirements(self, geo_service):
        """Test GDPR requirements metadata"""
        metadata = geo_service.get_regulation_requirements("GDPR")
        
        assert metadata is not None
        assert "required_fields" in metadata
        assert "dpo_contact" in metadata["required_fields"]
        assert "legal_basis_options" in metadata
    
    def test_get_ccpa_requirements(self, geo_service):
        """Test CCPA requirements metadata"""
        metadata = geo_service.get_regulation_requirements("CCPA")
        
        assert metadata is not None
        assert "required_fields" in metadata
        assert "do_not_sell_link" in metadata["required_fields"]
    
    def test_get_lgpd_requirements(self, geo_service):
        """Test LGPD requirements metadata"""
        metadata = geo_service.get_regulation_requirements("LGPD")
        
        assert metadata is not None
        assert "required_fields" in metadata
        assert "dpo_email" in metadata["required_fields"]
    
    def test_get_pipeda_requirements(self, geo_service):
        """Test PIPEDA requirements metadata"""
        metadata = geo_service.get_regulation_requirements("PIPEDA")
        
        assert metadata is not None
        assert "required_fields" in metadata
        assert "privacy_officer_contact" in metadata["required_fields"]
