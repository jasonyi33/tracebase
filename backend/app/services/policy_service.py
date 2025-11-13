from typing import List, Dict, Any, Optional
from datetime import datetime
import re
import uuid
import logging
from app.db.database import get_supabase
from app.models.policy import ConsentPolicy
from app.services.validation.policy_validator import PolicyValidationOrchestrator

logger = logging.getLogger(__name__)


class ValidationError(Exception):
    """Exception raised when policy validation fails."""

    def __init__(self, errors: List[str], regulation_type: str):
        self.errors = errors
        self.regulation_type = regulation_type
        super().__init__(f"Validation failed for {regulation_type} policy: {', '.join(errors)}")


class PolicyService:
    """
    Service for managing consent policies with multi-regulation support.
    """

    def __init__(self):
        self.supabase = get_supabase()
        self.validator = PolicyValidationOrchestrator()

    async def create_policy(self, policy_data: Dict[str, Any], company_id: str) -> ConsentPolicy:
        """
        Create a new consent policy with regulation-specific validation.

        Args:
            policy_data: Validated policy data from the API
            company_id: ID of the company creating the policy

        Returns:
            ConsentPolicy: The created policy

        Raises:
            ValidationError: If regulation-specific validation fails
        """
        # Run regulation-specific validation
        validation_result = self.validator.validate_for_create(policy_data)

        if not validation_result['valid']:
            logger.warning(
                f"Policy validation failed for company {company_id}: "
                f"{', '.join(validation_result['errors'])}"
            )
            raise ValidationError(
                errors=validation_result['errors'],
                regulation_type=validation_result['regulation_type']
            )

        # Initialize version to 1.0
        version = "1.0"

        # Create the policy
        policy = ConsentPolicy(
            company_id=company_id,
            name=policy_data["name"],
            description=policy_data["description"],
            version=version,
            available_purposes=policy_data["available_purposes"],
            available_data_types=policy_data["available_data_types"],
            retention_periods=policy_data["retention_periods"],
            is_active=True
        )

        # Store in database
        result = self.supabase.table("consent_policies").insert(policy.to_dict()).execute()

        if not result.data:
            raise RuntimeError("Failed to create policy in database")

        logger.info(
            f"Created {policy_data.get('regulation_type', 'UNSPECIFIED')} policy "
            f"{result.data[0]['id']} for company {company_id}"
        )

        return policy

    async def update_policy(self, policy_id: str, policy_data: Dict[str, Any], company_id: str) -> ConsentPolicy:
        """
        Update an existing consent policy (creates a new version) with regulation-specific validation.

        Args:
            policy_id: ID of the policy to update
            policy_data: Validated policy data from the API
            company_id: ID of the company updating the policy

        Returns:
            ConsentPolicy: The updated policy

        Raises:
            ValidationError: If regulation-specific validation fails
        """
        # Run regulation-specific validation
        validation_result = self.validator.validate_for_update(policy_data)

        if not validation_result['valid']:
            logger.warning(
                f"Policy validation failed for update of {policy_id}: "
                f"{', '.join(validation_result['errors'])}"
            )
            raise ValidationError(
                errors=validation_result['errors'],
                regulation_type=validation_result['regulation_type']
            )

        # Get the existing policy
        existing_policy = await self.get_policy(policy_id, company_id)
        if not existing_policy:
            raise ValueError(f"Policy {policy_id} not found or does not belong to company {company_id}")

        # Generate a new version number
        version = self._increment_version(existing_policy.version, policy_data)

        # Create the updated policy
        updated_policy = ConsentPolicy(
            policy_id=policy_id,  # Keep the same ID
            company_id=company_id,
            name=policy_data["name"],
            description=policy_data["description"],
            version=version,
            available_purposes=policy_data["available_purposes"],
            available_data_types=policy_data["available_data_types"],
            retention_periods=policy_data["retention_periods"],
            is_active=True,
            created_at=existing_policy.created_at,
            from datetime import UTC
            updated_at=datetime.now(UTC)
        )

        # Update in database
        result = self.supabase.table("consent_policies").update(updated_policy.to_dict()).eq("id", policy_id).execute()

        if not result.data:
            raise RuntimeError(f"Failed to update policy {policy_id} in database")

        logger.info(
            f"Updated {policy_data.get('regulation_type', 'UNSPECIFIED')} policy "
            f"{policy_id} to version {version}"
        )

        return updated_policy

    async def get_policy(self, policy_id: str, company_id: Optional[str] = None) -> Optional[ConsentPolicy]:
        """
        Retrieve a policy by ID.

        Args:
            policy_id: ID of the policy to retrieve
            company_id: Optional company ID to validate ownership

        Returns:
            ConsentPolicy: The policy or None if not found
        """
        query = self.supabase.table("consent_policies").select("*").eq("id", policy_id)

        if company_id:
            query = query.eq("company_id", company_id)

        result = query.execute()

        if not result.data:
            return None

        return ConsentPolicy.from_dict(result.data[0])

    async def list_policies(
        self,
        company_id: str,
        active_only: bool = False,
        limit: int = 50,
        offset: int = 0
    ) -> Dict[str, Any]:
        """
        List policies for a company.

        Args:
            company_id: Company ID
            active_only: If True, only return active policies
            limit: Maximum number of policies to return
            offset: Pagination offset

        Returns:
            Dict: List of policies and pagination info
        """
        query = self.supabase.table("consent_policies").select("*").eq("company_id", company_id)

        if active_only:
            query = query.eq("is_active", True)

        # Order by updated_at desc
        query = query.order("updated_at", desc=True)

        # Apply pagination
        query = query.range(offset, offset + limit - 1)

        result = query.execute()

        # Count total policies
        count_query = self.supabase.table("consent_policies").select("*", count="exact").eq("company_id", company_id)

        if active_only:
            count_query = count_query.eq("is_active", True)

        count_result = count_query.execute()

        policies = [ConsentPolicy.from_dict(item).to_dict() for item in result.data]

        return {
            "policies": policies,
            "total": count_result.count,
            "next_offset": offset + limit if offset + limit < count_result.count else None
        }

    async def deactivate_policy(self, policy_id: str, company_id: str) -> ConsentPolicy:
        """
        Deactivate a policy.

        Args:
            policy_id: ID of the policy to deactivate
            company_id: ID of the company owning the policy

        Returns:
            ConsentPolicy: The deactivated policy
        """
        # Get the policy to verify ownership
        policy = await self.get_policy(policy_id, company_id)
        if not policy:
            raise ValueError(f"Policy {policy_id} not found or does not belong to company {company_id}")

        # Update the policy
        result = self.supabase.table("consent_policies").update({"is_active": False}).eq("id", policy_id).execute()

        if not result.data:
            raise RuntimeError(f"Failed to deactivate policy {policy_id}")

        policy.is_active = False
        return policy

    def _increment_version(self, current_version: str, new_policy_data: Dict[str, Any]) -> str:
        """
        Increment the version number based on the magnitude of changes.

        Args:
            current_version: Current version string (e.g., "1.0")
            new_policy_data: New policy data to compare against

        Returns:
            str: New version string
        """
        if not re.match(r'^\d+\.\d+$', current_version):
            # If invalid format, start with 1.0
            return "1.0"

        major, minor = current_version.split('.')
        major = int(major)
        minor = int(minor)

        # For simplicity in the MVP, we'll just increment the minor version
        # In a full implementation, you'd compare the old and new policies
        # to determine whether it's a major or minor change
        minor += 1

        # If minor gets too high, increment major and reset minor
        if minor >= 10:
            major += 1
            minor = 0

        return f"{major}.{minor}"
