"""
Migration service for updating policies from UNSPECIFIED to specific regulations.

This service handles:
- Detection of unmigrated policies (regulation_type='UNSPECIFIED')
- Migration recommendations based on policy content
- Policy migration with validation
- Audit logging of migrations
"""

from typing import Dict, Any, List, Optional
from datetime import datetime
import logging
from app.db.database import get_supabase
from app.services.validation.policy_validator import PolicyValidationOrchestrator

logger = logging.getLogger(__name__)


class MigrationService:
    """
    Service for managing policy migrations from UNSPECIFIED to specific regulations.
    """

    def __init__(self):
        self.supabase = get_supabase()
        self.validator = PolicyValidationOrchestrator()

    def get_unmigrated_policies(self, company_id: str) -> Dict[str, Any]:
        """
        Get all policies with regulation_type='UNSPECIFIED' for a company.

        Args:
            company_id: Company ID to get unmigrated policies for

        Returns:
            Dict with:
                - count: Number of unmigrated policies
                - policies: List of policy objects
        """
        try:
            # Query for UNSPECIFIED policies
            result = (
                self.supabase.table("policies")
                .select("*")
                .eq("company_id", company_id)
                .eq("regulation_type", "UNSPECIFIED")
                .order("created_at", desc=False)  # Oldest first
                .execute()
            )

            policies = result.data if result.data else []

            logger.info(
                f"Found {len(policies)} unmigrated policies for company {company_id}"
            )

            return {
                "count": len(policies),
                "policies": policies
            }

        except Exception as e:
            logger.error(f"Error fetching unmigrated policies: {str(e)}")
            return {
                "count": 0,
                "policies": []
            }

    def get_unmigrated_count(self, company_id: str) -> int:
        """
        Get count of unmigrated policies for a company.

        Args:
            company_id: Company ID

        Returns:
            int: Number of unmigrated policies
        """
        result = self.get_unmigrated_policies(company_id)
        return result["count"]

    def get_migration_recommendations(self, policy: Dict[str, Any]) -> Dict[str, Any]:
        """
        Suggest a regulation type based on policy content analysis.

        Args:
            policy: Policy object with name, description, purposes, data_types

        Returns:
            Dict with:
                - recommended_regulation: Suggested regulation type
                - confidence: 'high', 'medium', or 'low'
                - reasons: List of reasons for recommendation
        """
        name = policy.get("name", "").lower()
        description = policy.get("description", "").lower()
        combined_text = f"{name} {description}"

        reasons = []
        scores = {
            "GDPR": 0,
            "CCPA": 0,
            "LGPD": 0,
            "PIPEDA": 0
        }

        # GDPR indicators
        eu_keywords = ["eu", "european", "gdpr", "europe", "germany", "france", "spain", "italy"]
        for keyword in eu_keywords:
            if keyword in combined_text:
                scores["GDPR"] += 2
                reasons.append(f"Contains '{keyword}' indicating EU/GDPR focus")
                break

        # CCPA indicators
        ca_keywords = ["california", "ccpa", "cpra", "us", "united states"]
        for keyword in ca_keywords:
            if keyword in combined_text:
                scores["CCPA"] += 2
                reasons.append(f"Contains '{keyword}' indicating California/CCPA focus")
                break

        # LGPD indicators
        br_keywords = ["brazil", "brazilian", "lgpd", "brasil"]
        for keyword in br_keywords:
            if keyword in combined_text:
                scores["LGPD"] += 2
                reasons.append(f"Contains '{keyword}' indicating Brazil/LGPD focus")
                break

        # PIPEDA indicators
        ca_country_keywords = ["canada", "canadian", "pipeda"]
        for keyword in ca_country_keywords:
            if keyword in combined_text:
                scores["PIPEDA"] += 2
                reasons.append(f"Contains '{keyword}' indicating Canada/PIPEDA focus")
                break

        # Data type analysis (weaker signals)
        purposes = policy.get("purposes", [])
        if "marketing" in purposes or "advertising" in purposes:
            # More common in CCPA context
            scores["CCPA"] += 0.5

        if "ml_training" in purposes or "ai" in combined_text:
            # AI/ML training is common across all regulations but slightly more GDPR
            scores["GDPR"] += 0.5

        # Determine recommendation
        max_score = max(scores.values())

        if max_score == 0:
            # No strong indicators
            return {
                "recommended_regulation": "GDPR",  # Default to GDPR as most comprehensive
                "confidence": "low",
                "reasons": ["No clear indicators found. GDPR is recommended as the most comprehensive framework."]
            }

        recommended = max(scores.keys(), key=lambda k: scores[k])

        # Determine confidence
        if max_score >= 2:
            confidence = "high" if max_score >= 3 else "medium"
        else:
            confidence = "low"

        if not reasons:
            reasons.append(f"Based on policy content analysis")

        return {
            "recommended_regulation": recommended,
            "confidence": confidence,
            "reasons": reasons
        }

    def migrate_policy(
        self,
        policy_id: str,
        migration_data: Dict[str, Any],
        migrated_by: str
    ) -> Dict[str, Any]:
        """
        Migrate a policy from UNSPECIFIED to a specific regulation.

        Args:
            policy_id: ID of policy to migrate
            migration_data: New policy data including regulation_type and required fields
            migrated_by: User ID performing migration

        Returns:
            Dict with migration result

        Raises:
            ValueError: If policy not found or already migrated
            ValidationError: If migration data fails validation
        """
        # Get existing policy
        existing_result = (
            self.supabase.table("policies")
            .select("*")
            .eq("id", policy_id)
            .execute()
        )

        if not existing_result.data:
            raise ValueError(f"Policy {policy_id} not found")

        existing_policy = existing_result.data[0]

        # Check if already migrated
        if existing_policy.get("regulation_type") != "UNSPECIFIED":
            raise ValueError(
                f"Policy {policy_id} has already been migrated to {existing_policy['regulation_type']}"
            )

        # Merge existing data with migration data
        updated_policy_data = {**existing_policy, **migration_data}

        # Validate the migrated policy
        validation_result = self.validator.validate_for_update(updated_policy_data)

        if not validation_result["valid"]:
            from app.services.policy_service import ValidationError
            raise ValidationError(
                errors=validation_result["errors"],
                regulation_type=validation_result["regulation_type"]
            )

        # Update the policy
        update_result = (
            self.supabase.table("policies")
            .update(migration_data)
            .eq("id", policy_id)
            .execute()
        )

        if not update_result.data:
            raise RuntimeError(f"Failed to update policy {policy_id}")

        # Log the migration
        self.log_migration(
            policy_id=policy_id,
            old_regulation_type=existing_policy.get("regulation_type", "UNSPECIFIED"),
            new_regulation_type=migration_data["regulation_type"],
            migrated_by=migrated_by,
            migration_data=migration_data
        )

        logger.info(
            f"Successfully migrated policy {policy_id} from UNSPECIFIED to "
            f"{migration_data['regulation_type']} by user {migrated_by}"
        )

        return {
            "success": True,
            "policy_id": policy_id,
            "new_regulation_type": migration_data["regulation_type"],
            "migrated_at": datetime.utcnow().isoformat()
        }

    def log_migration(
        self,
        policy_id: str,
        old_regulation_type: str,
        new_regulation_type: str,
        migrated_by: str,
        migration_data: Dict[str, Any]
    ) -> None:
        """
        Log a policy migration to the audit table.

        Args:
            policy_id: Policy ID that was migrated
            old_regulation_type: Previous regulation type
            new_regulation_type: New regulation type
            migrated_by: User ID who performed migration
            migration_data: Complete migration data
        """
        try:
            audit_entry = {
                "policy_id": policy_id,
                "old_regulation_type": old_regulation_type,
                "new_regulation_type": new_regulation_type,
                "migrated_by": migrated_by,
                "migrated_at": datetime.utcnow().isoformat(),
                "migration_data": migration_data,
                "action": "policy_migration"
            }

            # Insert into policy_migration_audit table (or general audit table)
            # Note: This assumes an audit table exists. If not, we can log to a separate table
            # or to the existing audit_logs table
            self.supabase.table("policy_migration_audit").insert(audit_entry).execute()

            logger.info(f"Logged migration for policy {policy_id} to audit table")

        except Exception as e:
            # Don't fail the migration if audit logging fails, but log the error
            logger.error(f"Failed to log migration audit for policy {policy_id}: {str(e)}")

    def get_migration_summary(self, company_id: str) -> Dict[str, Any]:
        """
        Get a summary of migration status for a company.

        Args:
            company_id: Company ID

        Returns:
            Dict with migration statistics
        """
        # Get all policies
        all_policies = (
            self.supabase.table("policies")
            .select("regulation_type")
            .eq("company_id", company_id)
            .execute()
        )

        total = len(all_policies.data) if all_policies.data else 0
        unmigrated = sum(
            1 for p in all_policies.data
            if p.get("regulation_type") == "UNSPECIFIED"
        ) if all_policies.data else 0

        migrated = total - unmigrated

        # Count by regulation type
        regulation_counts = {}
        for policy in (all_policies.data or []):
            reg_type = policy.get("regulation_type", "UNSPECIFIED")
            regulation_counts[reg_type] = regulation_counts.get(reg_type, 0) + 1

        return {
            "total_policies": total,
            "migrated": migrated,
            "unmigrated": unmigrated,
            "migration_progress_percent": round((migrated / total * 100) if total > 0 else 0, 1),
            "by_regulation": regulation_counts
        }
