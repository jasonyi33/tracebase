"""
CCPA (California Consumer Privacy Act) Service

Handles CCPA-specific operations including:
- Right to Know (data export)
- Do Not Sell requests
- Deletion requests
"""

from typing import List, Dict, Any, Optional
import hashlib
from datetime import datetime
from app.db.database import get_supabase
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)


class CCPAService:
    """Service for handling CCPA compliance requests"""

    def __init__(self):
        self.supabase = get_supabase()
        self.demo_mode = settings.DEBUG

    def _hash_user_id(self, user_id: str, company_id: str) -> str:
        """Generate deterministic hash of user_id for privacy"""
        combined = f"{user_id}:{company_id}"
        return hashlib.sha256(combined.encode()).hexdigest()

    async def get_user_data_export(
        self,
        user_id: str,
        company_id: str,
        include_policies: bool = True
    ) -> Dict[str, Any]:
        """
        Get complete CCPA Right to Know data export for a user.

        Implements CCPA Section 1798.110 requirement for businesses
        to disclose personal information collected about consumers.

        Args:
            user_id: The user ID to export data for
            company_id: The company ID (from API key)
            include_policies: Whether to include full policy details

        Returns:
            Complete data export with consent events, policies, and rights info

        Raises:
            ValueError: If user has no consent records (404)
        """
        logger.info(f"CCPA Right to Know request for user {user_id} in company {company_id}")

        # Demo mode: return mock data
        if self.demo_mode:
            return self._get_mock_export_data(user_id, company_id, include_policies)

        try:
            # Query all consent events for this user
            consent_result = self.supabase.table("consent_events") \
                .select("*") \
                .eq("user_id", user_id) \
                .eq("company_id", company_id) \
                .order("created_at", desc=True) \
                .execute()

            consent_events = consent_result.data if consent_result.data else []

            if not consent_events:
                raise ValueError(f"No consent records found for user {user_id}")

            # Get unique policy IDs
            policy_ids = list(set(event["policy_id"] for event in consent_events))

            # Query policy details if requested
            policies = []
            if include_policies and policy_ids:
                policy_result = self.supabase.table("policies") \
                    .select("*") \
                    .in_("id", policy_ids) \
                    .eq("company_id", company_id) \
                    .execute()
                policies = policy_result.data if policy_result.data else []

            # Build data summary
            active_consents = sum(
                1 for event in consent_events
                if event.get("status") == "anchored" and not event.get("revoked", False)
            )
            revoked_consents = sum(1 for event in consent_events if event.get("revoked", False))

            # Format consent events for export
            formatted_consents = self._format_consent_events(consent_events, policies)

            # Format policies for export
            formatted_policies = self._format_policies(policies) if include_policies else []

            # Build complete export
            export_data = {
                from datetime import UTC
                "request_date": datetime.now(UTC).isoformat() + "Z",
                "user_id": user_id,
                "user_id_hash": self._hash_user_id(user_id, company_id),
                "company_id": company_id,
                "data_summary": {
                    "total_consents": len(consent_events),
                    "active_consents": active_consents,
                    "revoked_consents": revoked_consents,
                    "policies_involved": len(policy_ids)
                },
                "consent_events": formatted_consents,
                "policies": formatted_policies,
                "rights_information": self._get_rights_information()
            }

            logger.info(
                f"CCPA export completed: {len(consent_events)} consents, "
                f"{len(policies)} policies for user {user_id}"
            )

            return export_data

        except ValueError:
            # Re-raise ValueError for 404 handling
            raise
        except Exception as e:
            logger.error(f"Error generating CCPA export for user {user_id}: {str(e)}")
            raise Exception(f"Failed to generate data export: {str(e)}")

    def _format_consent_events(
        self,
        events: List[Dict[str, Any]],
        policies: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Format consent events for export response"""
        # Create policy lookup map
        policy_map = {p["id"]: p for p in policies}

        formatted = []
        for event in events:
            policy = policy_map.get(event.get("policy_id"), {})

            formatted_event = {
                "consent_id": event.get("id") or event.get("consent_id"),
                "policy_id": event.get("policy_id"),
                "policy_name": policy.get("name", "Unknown Policy"),
                "policy_version": event.get("policy_version", "1.0.0"),
                "regulation_type": event.get("regulation_type") or policy.get("regulation_type"),
                "purposes": event.get("purposes", []),
                "data_types": event.get("data_types", []),
                "retention_period": event.get("retention_period"),
                "status": event.get("status", "pending_anchor"),
                "created_at": event.get("created_at"),
                "anchored_at": event.get("anchored_at"),
                "blockchain_tx_id": event.get("blockchain_tx_id"),
                "proof_hash": event.get("proof_hash"),
                "revoked": event.get("revoked", False),
                "revoked_at": event.get("revoked_at"),
                "expires_at": event.get("expires_at")
            }
            formatted.append(formatted_event)

        return formatted

    def _format_policies(self, policies: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Format policies for export response"""
        formatted = []
        for policy in policies:
            formatted_policy = {
                "policy_id": policy.get("id"),
                "name": policy.get("name"),
                "description": policy.get("description"),
                "version": policy.get("version", "1.0.0"),
                "regulation_type": policy.get("regulation_type"),
                "jurisdictions": policy.get("jurisdictions", []),
                "created_at": policy.get("created_at")
            }

            # Include regulation-specific metadata if present
            if policy.get("ccpa_metadata"):
                formatted_policy["ccpa_metadata"] = policy["ccpa_metadata"]
            if policy.get("gdpr_metadata"):
                formatted_policy["gdpr_metadata"] = policy["gdpr_metadata"]
            if policy.get("lgpd_metadata"):
                formatted_policy["lgpd_metadata"] = policy["lgpd_metadata"]
            if policy.get("pipeda_metadata"):
                formatted_policy["pipeda_metadata"] = policy["pipeda_metadata"]

            formatted.append(formatted_policy)

        return formatted

    def _get_rights_information(self) -> Dict[str, str]:
        """Get standard CCPA rights information"""
        return {
            "right_to_delete": "POST /api/v1/ccpa/deletion-request",
            "right_to_opt_out": "POST /api/v1/ccpa/do-not-sell",
            "right_to_non_discrimination": (
                "Exercising your CCPA rights will not result in discriminatory treatment"
            ),
            "verification_process": (
                "Identity verification required via email confirmation or API authentication"
            ),
            "response_timeline": "45 days from verified request",
            "contact_info": "privacy@tracebase.io"
        }

    def _get_mock_export_data(
        self,
        user_id: str,
        company_id: str,
        include_policies: bool
    ) -> Dict[str, Any]:
        """Generate mock export data for demo mode"""
        logger.info(f"Demo mode: generating mock CCPA export for user {user_id}")

        mock_consent_events = [
            {
                "consent_id": "consent_demo_001",
                "policy_id": "policy_demo_001",
                "policy_name": "AI Training Data Consent Policy",
                "policy_version": "1.0.0",
                "regulation_type": "CCPA",
                "purposes": ["ml_training", "analytics"],
                "data_types": ["chat_messages", "usage_data"],
                "retention_period": "1_year",
                "status": "anchored",
                "created_at": "2025-10-15T14:22:00Z",
                "anchored_at": "2025-10-15T14:23:00Z",
                "blockchain_tx_id": "midnight_tx_demo_001",
                "proof_hash": "abc123def456...",
                "revoked": False,
                "revoked_at": None,
                "expires_at": "2026-10-15T14:22:00Z"
            },
            {
                "consent_id": "consent_demo_002",
                "policy_id": "policy_demo_002",
                "policy_name": "Analytics and Improvement Policy",
                "policy_version": "1.0.0",
                "regulation_type": "CCPA",
                "purposes": ["analytics", "product_improvement"],
                "data_types": ["usage_statistics", "behavioral_data"],
                "retention_period": "90_days",
                "status": "anchored",
                "created_at": "2025-11-01T10:00:00Z",
                "anchored_at": "2025-11-01T10:01:00Z",
                "blockchain_tx_id": "midnight_tx_demo_002",
                "proof_hash": "xyz789uvw012...",
                "revoked": False,
                "revoked_at": None,
                "expires_at": "2026-01-30T10:00:00Z"
            }
        ]

        mock_policies = []
        if include_policies:
            mock_policies = [
                {
                    "policy_id": "policy_demo_001",
                    "name": "AI Training Data Consent Policy",
                    "description": "Consent for using your data to train and improve AI models",
                    "version": "1.0.0",
                    "regulation_type": "CCPA",
                    "jurisdictions": ["US-CA"],
                    "created_at": "2025-09-01T00:00:00Z",
                    "ccpa_metadata": {
                        "do_not_sell_link": "https://tracebase.io/ccpa/do-not-sell",
                        "opt_out_link": "https://tracebase.io/ccpa/opt-out",
                        "data_sale_disclosure": "We do not sell your personal information",
                        "third_party_categories": ["analytics_providers", "service_providers"],
                        "verified_request_process": "Email verification required"
                    }
                },
                {
                    "policy_id": "policy_demo_002",
                    "name": "Analytics and Improvement Policy",
                    "description": "Consent for analytics and product improvement",
                    "version": "1.0.0",
                    "regulation_type": "CCPA",
                    "jurisdictions": ["US-CA"],
                    "created_at": "2025-10-01T00:00:00Z",
                    "ccpa_metadata": {
                        "do_not_sell_link": "https://tracebase.io/ccpa/do-not-sell",
                        "opt_out_link": "https://tracebase.io/ccpa/opt-out",
                        "data_sale_disclosure": "We do not sell your personal information",
                        "third_party_categories": ["analytics_providers"],
                        "verified_request_process": "Email verification required"
                    }
                }
            ]

        return {
            from datetime import UTC
            "request_date": datetime.now(UTC).isoformat() + "Z",
            "user_id": user_id,
            "user_id_hash": self._hash_user_id(user_id, company_id),
            "company_id": company_id,
            "data_summary": {
                "total_consents": len(mock_consent_events),
                "active_consents": 2,
                "revoked_consents": 0,
                "policies_involved": 2
            },
            "consent_events": mock_consent_events,
            "policies": mock_policies,
            "rights_information": self._get_rights_information()
        }
