"""
Tests for the OptOutService - domain-based opt-out matching.

Tests cover:
- Domain extraction from various URL formats
- Parent domain hierarchy
- Opt-out registration and checking
- Bulk opt-out checks
- Consent matching by domain
"""
import pytest
from unittest.mock import MagicMock, AsyncMock, patch
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


class TestDomainExtraction:
    """Tests for the extract_domain static method."""

    def test_extract_domain_with_https(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("https://www.nytimes.com/article") == "nytimes.com"

    def test_extract_domain_with_http(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("http://example.com/path") == "example.com"

    def test_extract_domain_with_www(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("https://www.example.com") == "example.com"

    def test_extract_domain_subdomain(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("https://news.example.com/article") == "news.example.com"

    def test_extract_domain_bare_domain(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("example.com") == "example.com"

    def test_extract_domain_with_port(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("https://example.com:8080/path") == "example.com"

    def test_extract_domain_s3_url(self):
        from app.services.optout_service import OptOutService

        # S3 URLs use the bucket name
        assert OptOutService.extract_domain("s3://my-bucket/key") == "my-bucket"

    def test_extract_domain_none(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain(None) is None

    def test_extract_domain_empty_string(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("") is None

    def test_extract_domain_uppercase_normalized(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.extract_domain("HTTPS://EXAMPLE.COM/PATH") == "example.com"


class TestParentDomains:
    """Tests for the get_parent_domains static method."""

    def test_get_parent_domains_simple(self):
        from app.services.optout_service import OptOutService

        result = OptOutService.get_parent_domains("example.com")
        assert result == ["example.com"]

    def test_get_parent_domains_subdomain(self):
        from app.services.optout_service import OptOutService

        result = OptOutService.get_parent_domains("news.example.com")
        assert result == ["news.example.com", "example.com"]

    def test_get_parent_domains_deep_subdomain(self):
        from app.services.optout_service import OptOutService

        result = OptOutService.get_parent_domains("deep.news.example.com")
        assert result == ["deep.news.example.com", "news.example.com", "example.com"]

    def test_get_parent_domains_empty(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.get_parent_domains("") == []

    def test_get_parent_domains_none(self):
        from app.services.optout_service import OptOutService

        assert OptOutService.get_parent_domains(None) == []


class TestOptOutServiceDemo:
    """Tests for OptOutService in demo mode."""

    @pytest.fixture
    def demo_optout_service(self):
        """Create an OptOutService in demo mode."""
        with patch("app.services.optout_service.settings") as mock_settings:
            mock_settings.ALLOW_DEMO_AUTH = True
            with patch("app.services.optout_service.get_supabase") as mock_supabase:
                from app.services.optout_service import OptOutService

                service = OptOutService()
                service.demo_mode = True
                yield service

    @pytest.mark.asyncio
    async def test_register_optout_demo(self, demo_optout_service):
        """Test registering an opt-out in demo mode."""
        result = await demo_optout_service.register_optout(
            domain="nytimes.com",
            company_id="test-company",
            reason="publisher request",
        )

        assert result["domain"] == "nytimes.com"
        assert result["company_id"] == "test-company"
        assert result["reason"] == "publisher request"
        assert result["is_active"] is True

    @pytest.mark.asyncio
    async def test_check_optout_demo_positive(self, demo_optout_service):
        """Test checking an opt-out that exists."""
        # First register the opt-out
        await demo_optout_service.register_optout(
            domain="nytimes.com",
            company_id="test-company",
        )

        # Now check it
        result = await demo_optout_service.check_optout(
            source_url="https://www.nytimes.com/article/123",
            company_id="test-company",
        )

        assert result["is_opted_out"] is True
        assert result["matching_domain"] == "nytimes.com"

    @pytest.mark.asyncio
    async def test_check_optout_demo_negative(self, demo_optout_service):
        """Test checking an opt-out that doesn't exist."""
        result = await demo_optout_service.check_optout(
            source_url="https://www.washingtonpost.com/article/123",
            company_id="test-company",
        )

        assert result["is_opted_out"] is False

    @pytest.mark.asyncio
    async def test_check_optout_parent_domain(self, demo_optout_service):
        """Test that parent domain opt-out matches subdomain."""
        # Opt out the parent domain
        await demo_optout_service.register_optout(
            domain="example.com",
            company_id="test-company",
        )

        # Check subdomain should match
        result = await demo_optout_service.check_optout(
            source_url="https://news.example.com/article",
            company_id="test-company",
            check_parents=True,
        )

        assert result["is_opted_out"] is True
        assert result["matching_domain"] == "example.com"

    @pytest.mark.asyncio
    async def test_check_optout_unrelated_domain_suffix(self, demo_optout_service):
        """Test that notexample.com does NOT match example.com opt-out.

        This is a critical edge case: domains that happen to end with the same
        string should NOT match. Only actual subdomains (with dot prefix) should match.
        - example.com opts out
        - news.example.com should match (subdomain with dot prefix)
        - notexample.com should NOT match (unrelated domain, no dot)
        """
        # Opt out example.com
        await demo_optout_service.register_optout(
            domain="example.com",
            company_id="test-company",
        )

        # notexample.com should NOT be opted out
        result = await demo_optout_service.check_optout(
            source_url="https://notexample.com/article",
            company_id="test-company",
            check_parents=True,
        )

        assert result["is_opted_out"] is False, (
            "notexample.com should NOT match example.com opt-out. "
            "Only actual subdomains (e.g., news.example.com) should match."
        )

    @pytest.mark.asyncio
    async def test_bulk_check_optouts_demo(self, demo_optout_service):
        """Test bulk opt-out checking."""
        # Register opt-out for one domain
        await demo_optout_service.register_optout(
            domain="nytimes.com",
            company_id="test-company",
        )

        # Check multiple URLs
        result = await demo_optout_service.bulk_check_optouts(
            source_urls=[
                "https://www.nytimes.com/article/1",
                "https://www.nytimes.com/article/2",
                "https://www.washingtonpost.com/article/1",
                "https://example.com/page",
            ],
            company_id="test-company",
        )

        assert result["total"] == 4
        assert result["opted_out_count"] == 2  # Both nytimes URLs
        assert len(result["opted_out_urls"]) == 2
        assert len(result["clear_urls"]) == 2

    @pytest.mark.asyncio
    async def test_get_optout_status_demo(self, demo_optout_service):
        """Test getting opt-out status summary."""
        # Register some opt-outs
        await demo_optout_service.register_optout(
            domain="nytimes.com",
            company_id="test-company",
        )
        await demo_optout_service.register_optout(
            domain="wsj.com",
            company_id="test-company",
        )

        result = await demo_optout_service.get_optout_status("test-company")

        assert result["total_optouts"] == 2
        assert result["active_optouts"] == 2
        assert "nytimes.com" in result["domains"]
        assert "wsj.com" in result["domains"]


class TestConsentRecordProvenance:
    """Tests for ConsentRecord provenance fields."""

    def test_consent_record_with_source_url(self):
        """Test that ConsentRecord extracts domain from source_url."""
        from app.models.consent import ConsentRecord

        record = ConsentRecord(
            user_id="user-123",
            user_id_hash="hash123",
            company_id="company-123",
            policy_id="policy-123",
            policy_version="1.0",
            purposes=["ml_training"],
            data_types=["chat_messages"],
            retention_period="2_years",
            source_url="https://www.nytimes.com/article/test",
        )

        assert record.source_url == "https://www.nytimes.com/article/test"
        assert record.source_domain == "nytimes.com"

    def test_consent_record_with_explicit_source_domain(self):
        """Test that explicit source_domain overrides extracted."""
        from app.models.consent import ConsentRecord

        record = ConsentRecord(
            user_id="user-123",
            user_id_hash="hash123",
            company_id="company-123",
            policy_id="policy-123",
            policy_version="1.0",
            purposes=["ml_training"],
            data_types=["chat_messages"],
            retention_period="2_years",
            source_url="https://www.nytimes.com/article/test",
            source_domain="custom-domain.com",
        )

        assert record.source_domain == "custom-domain.com"

    def test_consent_record_with_asset_metadata(self):
        """Test ConsentRecord with all provenance fields."""
        from app.models.consent import ConsentRecord

        asset_metadata = {
            "dimensions": "1920x1080",
            "format": "jpeg",
            "c2pa_manifest": "...",
        }

        record = ConsentRecord(
            user_id="user-123",
            user_id_hash="hash123",
            company_id="company-123",
            policy_id="policy-123",
            policy_version="1.0",
            purposes=["ml_training"],
            data_types=["generated_content"],
            retention_period="2_years",
            source_url="https://example.com/images/photo.jpg",
            asset_id="img-abc123",
            asset_type="image",
            asset_metadata=asset_metadata,
            content_hash="e3b0c44298fc1c149afbf4c8996fb924",
        )

        assert record.asset_id == "img-abc123"
        assert record.asset_type == "image"
        assert record.asset_metadata == asset_metadata
        assert record.content_hash == "e3b0c44298fc1c149afbf4c8996fb924"

    def test_consent_record_to_dict_includes_provenance(self):
        """Test that to_dict includes all provenance fields."""
        from app.models.consent import ConsentRecord

        record = ConsentRecord(
            user_id="user-123",
            user_id_hash="hash123",
            company_id="company-123",
            policy_id="policy-123",
            policy_version="1.0",
            purposes=["ml_training"],
            data_types=["chat_messages"],
            retention_period="2_years",
            source_url="https://example.com/data",
            asset_id="asset-123",
            asset_type="text",
            content_hash="abc123",
        )

        data = record.to_dict()

        assert data["source_url"] == "https://example.com/data"
        assert data["source_domain"] == "example.com"
        assert data["asset_id"] == "asset-123"
        assert data["asset_type"] == "text"
        assert data["content_hash"] == "abc123"
