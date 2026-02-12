"""
Opt-out matching service for domain-based consent revocation.

This service handles the critical problem of matching opt-out requests
(e.g., "nytimes.com" opts out) to consents that were created from data
sourced from that domain.

Key features:
- Domain-based opt-out matching
- URL pattern matching for complex cases
- Bulk opt-out checks for datasets
- Integration with consent service for revocation
"""

from typing import List, Dict, Any, Optional, Set
from urllib.parse import urlparse
import re
import logging
from datetime import datetime, timezone

from app.db.database import get_supabase
from app.core.config import settings

logger = logging.getLogger(__name__)


class OptOutService:
    """
    Service for matching opt-out requests to consent records.

    Solves the problem where a dataset has one source_url (e.g., "s3://bucket/data")
    but the data came from millions of domains. This service enables matching
    "nytimes.com" opt-out to all consents with source_domain="nytimes.com".
    """

    def __init__(self):
        self.supabase = get_supabase()
        self.demo_mode = settings.ALLOW_DEMO_AUTH
        # In-memory storage for demo mode
        self._demo_optouts: Dict[str, Dict[str, Any]] = {}
        if self.demo_mode:
            logger.info("OptOut service running in demo mode with in-memory storage")

    @staticmethod
    def extract_domain(url: str) -> Optional[str]:
        """
        Extract domain from URL for matching.

        Handles various URL formats:
        - https://www.nytimes.com/article -> nytimes.com
        - http://subdomain.example.com/path -> subdomain.example.com
        - s3://bucket/key -> bucket (for S3 URLs)
        - nytimes.com (bare domain) -> nytimes.com

        Args:
            url: URL or domain string to parse

        Returns:
            Normalized domain string, or None if parsing fails
        """
        if not url:
            return None

        try:
            # Handle bare domains (no scheme)
            if "://" not in url:
                url = f"https://{url}"

            parsed = urlparse(url)
            domain = parsed.netloc or parsed.path.split("/")[0]

            # Remove www. prefix for consistent matching
            if domain.startswith("www."):
                domain = domain[4:]

            # Remove port number if present
            if ":" in domain:
                domain = domain.split(":")[0]

            return domain.lower() if domain else None
        except Exception:
            return None

    @staticmethod
    def get_parent_domains(domain: str) -> List[str]:
        """
        Get list of parent domains for hierarchical matching.

        Example: "news.sports.example.com" ->
            ["news.sports.example.com", "sports.example.com", "example.com"]

        This enables matching both exact domain opt-outs and
        parent domain opt-outs (e.g., opting out example.com
        should also match subdomain.example.com).

        Args:
            domain: Domain to get parents for

        Returns:
            List of domain and its parents, most specific first
        """
        if not domain:
            return []

        parts = domain.split(".")
        domains = []
        for i in range(len(parts) - 1):
            domains.append(".".join(parts[i:]))
        return domains

    async def register_optout(
        self,
        domain: str,
        company_id: str,
        reason: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Register a domain opt-out request.

        When a domain owner requests to opt out, this creates a record
        that can be checked against when verifying consent for data
        from that domain.

        Args:
            domain: Domain requesting opt-out (e.g., "nytimes.com")
            company_id: Company ID registering the opt-out
            reason: Optional reason for opt-out
            metadata: Optional additional metadata

        Returns:
            Dict with opt-out registration details
        """
        normalized_domain = self.extract_domain(domain) or domain.lower()

        optout_record = {
            "domain": normalized_domain,
            "company_id": company_id,
            "reason": reason,
            "metadata": metadata or {},
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_active": True,
        }

        if self.demo_mode:
            key = f"{company_id}:{normalized_domain}"
            self._demo_optouts[key] = optout_record
            logger.info(f"Demo mode: registered opt-out for {normalized_domain}")
            return optout_record

        result = self.supabase.table("domain_optouts").insert(optout_record).execute()

        if not result.data:
            raise RuntimeError(f"Failed to register opt-out for domain {domain}")

        return result.data[0]

    async def check_optout(
        self,
        source_url: str,
        company_id: str,
        check_parents: bool = True,
    ) -> Dict[str, Any]:
        """
        Check if a source URL/domain has an active opt-out.

        Args:
            source_url: URL or domain to check
            company_id: Company ID to check opt-outs for
            check_parents: Whether to check parent domains too

        Returns:
            Dict with:
                - is_opted_out: bool
                - matching_domain: str (if opted out)
                - optout_record: dict (if opted out)
        """
        domain = self.extract_domain(source_url)
        if not domain:
            return {"is_opted_out": False, "reason": "invalid_url"}

        domains_to_check = [domain]
        if check_parents:
            domains_to_check = self.get_parent_domains(domain)

        if self.demo_mode:
            for check_domain in domains_to_check:
                key = f"{company_id}:{check_domain}"
                if key in self._demo_optouts:
                    optout = self._demo_optouts[key]
                    if optout.get("is_active", True):
                        return {
                            "is_opted_out": True,
                            "matching_domain": check_domain,
                            "optout_record": optout,
                        }
            return {"is_opted_out": False}

        # Query database for opt-outs
        for check_domain in domains_to_check:
            result = (
                self.supabase.table("domain_optouts")
                .select("*")
                .eq("company_id", company_id)
                .eq("domain", check_domain)
                .eq("is_active", True)
                .execute()
            )

            if result.data:
                return {
                    "is_opted_out": True,
                    "matching_domain": check_domain,
                    "optout_record": result.data[0],
                }

        return {"is_opted_out": False}

    async def bulk_check_optouts(
        self,
        source_urls: List[str],
        company_id: str,
        check_parents: bool = True,
    ) -> Dict[str, Any]:
        """
        Check multiple source URLs for opt-outs.

        Optimized for checking large datasets by batching domain queries.

        Args:
            source_urls: List of URLs or domains to check
            company_id: Company ID to check opt-outs for
            check_parents: Whether to check parent domains too

        Returns:
            Dict with:
                - total: int (total URLs checked)
                - opted_out_count: int
                - opted_out_urls: List[str]
                - details: Dict[str, OptOutResult]
        """
        results = {
            "total": len(source_urls),
            "opted_out_count": 0,
            "opted_out_urls": [],
            "clear_urls": [],
            "details": {},
        }

        # Extract all unique domains
        domains_to_urls: Dict[str, List[str]] = {}
        for url in source_urls:
            domain = self.extract_domain(url)
            if domain:
                if domain not in domains_to_urls:
                    domains_to_urls[domain] = []
                domains_to_urls[domain].append(url)

        # Get all domains to check (including parents if needed)
        all_domains: Set[str] = set()
        for domain in domains_to_urls.keys():
            if check_parents:
                all_domains.update(self.get_parent_domains(domain))
            else:
                all_domains.add(domain)

        # Batch query for opted-out domains
        opted_out_domains: Set[str] = set()

        if self.demo_mode:
            for domain in all_domains:
                key = f"{company_id}:{domain}"
                if key in self._demo_optouts:
                    if self._demo_optouts[key].get("is_active", True):
                        opted_out_domains.add(domain)
        else:
            # Query all opted-out domains in one go
            result = (
                self.supabase.table("domain_optouts")
                .select("domain")
                .eq("company_id", company_id)
                .eq("is_active", True)
                .in_("domain", list(all_domains))
                .execute()
            )
            if result.data:
                opted_out_domains = {r["domain"] for r in result.data}

        # Match URLs to opted-out domains
        for domain, urls in domains_to_urls.items():
            # Check if this domain or any parent is opted out
            matching_optout = None
            domains_to_match = (
                self.get_parent_domains(domain) if check_parents else [domain]
            )

            for check_domain in domains_to_match:
                if check_domain in opted_out_domains:
                    matching_optout = check_domain
                    break

            for url in urls:
                if matching_optout:
                    results["opted_out_count"] += 1
                    results["opted_out_urls"].append(url)
                    results["details"][url] = {
                        "is_opted_out": True,
                        "domain": domain,
                        "matching_optout_domain": matching_optout,
                    }
                else:
                    results["clear_urls"].append(url)
                    results["details"][url] = {
                        "is_opted_out": False,
                        "domain": domain,
                    }

        return results

    async def find_consents_by_domain(
        self,
        domain: str,
        company_id: str,
        include_subdomains: bool = True,
        include_revoked: bool = False,
    ) -> List[Dict[str, Any]]:
        """
        Find all consent records for a given domain.

        Used to identify which consents need to be revoked when
        a domain opts out.

        Args:
            domain: Domain to find consents for
            company_id: Company ID
            include_subdomains: Whether to include subdomain matches
            include_revoked: Whether to include already revoked consents

        Returns:
            List of consent records matching the domain
        """
        normalized_domain = self.extract_domain(domain) or domain.lower()

        if self.demo_mode:
            logger.info(f"Demo mode: would search for consents with domain {domain}")
            return []

        query = (
            self.supabase.table("consent_records")
            .select("*")
            .eq("company_id", company_id)
        )

        if include_subdomains:
            # Match exact domain OR subdomains (dot prefix prevents notexample.com matching example.com)
            query = query.or_(f"source_domain.eq.{normalized_domain},source_domain.like.%.{normalized_domain}")
        else:
            query = query.eq("source_domain", normalized_domain)

        if not include_revoked:
            query = query.eq("revoked", False)

        result = query.execute()
        return result.data if result.data else []

    async def revoke_consents_by_domain(
        self,
        domain: str,
        company_id: str,
        reason: Optional[str] = None,
        include_subdomains: bool = True,
    ) -> Dict[str, Any]:
        """
        Revoke all consents for a given domain.

        This is the main action when a domain opts out - find all
        consents sourced from that domain and revoke them.

        Args:
            domain: Domain to revoke consents for
            company_id: Company ID
            reason: Reason for revocation
            include_subdomains: Whether to include subdomain matches

        Returns:
            Dict with revocation results
        """
        # First register the opt-out
        await self.register_optout(
            domain=domain,
            company_id=company_id,
            reason=reason,
            metadata={"include_subdomains": include_subdomains},
        )

        # Find matching consents
        consents = await self.find_consents_by_domain(
            domain=domain,
            company_id=company_id,
            include_subdomains=include_subdomains,
            include_revoked=False,
        )

        if not consents:
            return {
                "domain": domain,
                "revoked_count": 0,
                "consent_ids": [],
                "message": "No matching consents found",
            }

        # Revoke all matching consents
        consent_ids = [c["consent_id"] for c in consents]
        now = datetime.now(timezone.utc)

        if not self.demo_mode:
            update_data = {
                "status": "revoked",
                "revoked": True,
                "revoked_at": now.isoformat(),
                "revocation_reason": reason or f"domain_optout:{domain}",
            }

            self.supabase.table("consent_records").update(update_data).in_(
                "consent_id", consent_ids
            ).execute()

        return {
            "domain": domain,
            "revoked_count": len(consent_ids),
            "consent_ids": consent_ids,
            "revoked_at": now.isoformat(),
        }

    async def get_optout_status(self, company_id: str) -> Dict[str, Any]:
        """
        Get summary of all opt-outs for a company.

        Args:
            company_id: Company ID

        Returns:
            Dict with opt-out summary statistics
        """
        if self.demo_mode:
            demo_optouts = [
                v
                for k, v in self._demo_optouts.items()
                if k.startswith(f"{company_id}:")
            ]
            return {
                "total_optouts": len(demo_optouts),
                "active_optouts": len([o for o in demo_optouts if o.get("is_active")]),
                "domains": [o["domain"] for o in demo_optouts],
            }

        result = (
            self.supabase.table("domain_optouts")
            .select("*")
            .eq("company_id", company_id)
            .execute()
        )

        optouts = result.data if result.data else []
        active = [o for o in optouts if o.get("is_active", True)]

        return {
            "total_optouts": len(optouts),
            "active_optouts": len(active),
            "domains": [o["domain"] for o in active],
            "optouts": active,
        }


# Singleton instance
_optout_service: Optional[OptOutService] = None


def get_optout_service() -> OptOutService:
    """Get or create the opt-out service singleton."""
    global _optout_service
    if _optout_service is None:
        _optout_service = OptOutService()
    return _optout_service
