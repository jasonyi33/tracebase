"""
Enhanced policy endpoints with multi-regulation support.
This file extends the existing policies.py with regulation-specific features.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
from datetime import datetime, timezone
import uuid
import logging
from app.schemas.policy import PolicyCreate, PolicyUpdate, PolicyResponse, RegulationType
from app.services.policy_service import PolicyService, ValidationError
from app.core.security import get_secret_key
from app.core.config import settings
from starlette import status

logger = logging.getLogger(__name__)

router = APIRouter()
policy_service = PolicyService()

# Use mock storage in development
USE_MOCK_STORAGE = settings.ENVIRONMENT == "development"


@router.post("/policies", response_model=PolicyResponse, status_code=status.HTTP_201_CREATED)
async def create_policy_enhanced(
    policy_data: PolicyCreate,
    api_key_data: dict = Depends(get_secret_key)
):
    """
    Create a new consent policy with multi-regulation support.

    This endpoint accepts regulation-specific fields and validates them
    according to the selected regulation type (GDPR, CCPA, LGPD, PIPEDA).

    Returns 201 with complete policy data on success, or 400 with validation errors.
    """
    try:
        # In development mode without real database, use simplified flow
        if USE_MOCK_STORAGE:
            # Create new policy object with regulation fields
            new_policy = {
                "id": str(uuid.uuid4()),
                "company_id": api_key_data.get("company_id", "mock-company-id"),
                "name": policy_data.name,
                "description": policy_data.description,
                "version": "1.0",
                "available_purposes": policy_data.available_purposes,
                "available_data_types": policy_data.available_data_types,
                "retention_periods": policy_data.retention_periods,
                # Multi-regulation fields
                "regulation_type": policy_data.regulation_type.value,
                "legal_basis": policy_data.legal_basis.value if policy_data.legal_basis else None,
                "is_sensitive_data": policy_data.is_sensitive_data,
                "minimum_consent_age": policy_data.minimum_consent_age,
                "user_rights": policy_data.user_rights,
                "applicable_jurisdictions": policy_data.applicable_jurisdictions,
                "privacy_notice_url": policy_data.privacy_notice_url,
                "privacy_contact_email": policy_data.privacy_contact_email,
                # Regulation-specific metadata
                "gdpr_metadata": policy_data.gdpr_metadata,
                "ccpa_metadata": policy_data.ccpa_metadata,
                "lgpd_metadata": policy_data.lgpd_metadata,
                "pipeda_metadata": policy_data.pipeda_metadata,
                "compliance_metadata": policy_data.compliance_metadata,
                # Timestamps
                "created_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                "updated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                "is_active": True,
                "effective_date": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            }

            logger.info(
                f"Created {new_policy['regulation_type']} policy in dev mode: {new_policy['name']}"
            )
            return new_policy

        # Production mode: use PolicyService with validation
        company_id = api_key_data["company_id"]
        policy_dict = policy_data.model_dump()

        # Call policy service (which includes validation)
        created_policy = await policy_service.create_policy(policy_dict, company_id)

        logger.info(
            f"Created {policy_data.regulation_type} policy {created_policy.id} "
            f"for company {company_id}"
        )

        return created_policy

    except ValidationError as ve:
        # Return structured validation errors
        logger.warning(f"Policy validation failed: {', '.join(ve.errors)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": "ValidationError",
                "message": "Regulation-specific validation failed",
                "details": {
                    "regulation_type": ve.regulation_type,
                    "errors": [{"field": "policy", "message": err} for err in ve.errors]
                }
            }
        )
    except Exception as e:
        logger.exception("Error creating policy")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create policy: {str(e)}"
        ) from e


@router.get("/policies")
async def list_policies_enhanced(
    regulation_type: Optional[RegulationType] = Query(None, description="Filter by regulation type"),
    jurisdiction: Optional[str] = Query(None, description="Filter by jurisdiction"),
    active_only: bool = Query(False, description="Only return active policies"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    api_key_data: dict = Depends(get_secret_key)
):
    """
    List consent policies with multi-regulation filtering.

    Supports filtering by:
    - regulation_type: GDPR, CCPA, LGPD, PIPEDA
    - jurisdiction: e.g., EU, US-CA, BR, CA
    - active_only: boolean

    Returns paginated list of policies with all regulation-specific fields.
    """
    try:
        if USE_MOCK_STORAGE:
            # Mock implementation for development
            # In real implementation, would query database with filters
            mock_policies = [
                {
                    "id": str(uuid.uuid4()),
                    "company_id": api_key_data.get("company_id", "mock-company-id"),
                    "name": "Default GDPR Policy",
                    "description": "Sample GDPR policy for development",
                    "version": "1.0",
                    "available_purposes": ["ml_training", "analytics"],
                    "available_data_types": ["chat_messages", "user_profile"],
                    "retention_periods": ["2_years"],
                    "regulation_type": "GDPR",
                    "legal_basis": "consent",
                    "is_sensitive_data": False,
                    "minimum_consent_age": 16,
                    "user_rights": ["access", "deletion", "portability"],
                    "applicable_jurisdictions": ["EU", "EU-DE"],
                    "privacy_notice_url": "https://example.com/privacy",
                    "privacy_contact_email": "privacy@example.com",
                    "gdpr_metadata": {
                        "dpo_contact": {"email": "dpo@example.com"}
                    },
                    "created_at": "2024-01-15T10:30:00Z",
                    "updated_at": "2024-01-15T10:30:00Z",
                    "is_active": True
                }
            ]

            # Apply filters
            filtered_policies = mock_policies

            if regulation_type:
                filtered_policies = [
                    p for p in filtered_policies
                    if p.get("regulation_type") == regulation_type.value
                ]

            if jurisdiction:
                filtered_policies = [
                    p for p in filtered_policies
                    if jurisdiction in p.get("applicable_jurisdictions", [])
                ]

            if active_only:
                filtered_policies = [
                    p for p in filtered_policies
                    if p.get("is_active", False)
                ]

            # Apply pagination
            total = len(filtered_policies)
            paginated_policies = filtered_policies[offset:offset + limit]

            return {
                "policies": paginated_policies,
                "total": total,
                "next_offset": offset + len(paginated_policies) if offset + len(paginated_policies) < total else None
            }

        # Production mode: use PolicyService
        company_id = api_key_data["company_id"]

        # Get policies from service
        result = await policy_service.list_policies(
            company_id=company_id,
            active_only=active_only,
            limit=limit,
            offset=offset
        )

        # Apply additional filters
        policies = result["policies"]

        if regulation_type:
            policies = [
                p for p in policies
                if p.get("regulation_type") == regulation_type.value
            ]

        if jurisdiction:
            policies = [
                p for p in policies
                if jurisdiction in p.get("applicable_jurisdictions", [])
            ]

        return {
            "policies": policies,
            "total": len(policies),
            "next_offset": result.get("next_offset")
        }

    except Exception as e:
        logger.exception("Error listing policies")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list policies: {str(e)}"
        ) from e


@router.get("/policies/{policy_id}", response_model=PolicyResponse)
async def get_policy_enhanced(
    policy_id: str,
    api_key_data: dict = Depends(get_secret_key)
):
    """
    Get details of a specific consent policy.

    Returns all regulation-specific fields including JSONB metadata.
    """
    try:
        if USE_MOCK_STORAGE:
            # Mock implementation
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Policy not found in dev mode. Use POST to create policies first."
            )

        # Production mode: use PolicyService
        company_id = api_key_data["company_id"]
        policy = await policy_service.get_policy(policy_id, company_id)

        if not policy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Policy not found"
            )

        return policy

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error getting policy")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get policy: {str(e)}"
        ) from e


@router.put("/policies/{policy_id}", response_model=PolicyResponse)
async def update_policy_enhanced(
    policy_id: str,
    policy_data: PolicyUpdate,
    api_key_data: dict = Depends(get_secret_key)
):
    """
    Update an existing consent policy with multi-regulation support.

    Validates regulation-specific fields and prevents changing regulation_type
    after creation (business rule).

    Returns 200 with updated policy on success, or 400 with validation errors.
    """
    try:
        if USE_MOCK_STORAGE:
            raise HTTPException(
                status_code=status.HTTP_501_NOT_IMPLEMENTED,
                detail="Policy update not implemented in dev mode"
            )

        # Production mode: use PolicyService
        company_id = api_key_data["company_id"]

        # Get existing policy to check regulation_type
        existing_policy = await policy_service.get_policy(policy_id, company_id)
        if not existing_policy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Policy not found"
            )

        # Business rule: Cannot change regulation_type after creation
        if policy_data.regulation_type != existing_policy.regulation_type:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": "BusinessRuleViolation",
                    "message": "Cannot change regulation_type after policy creation",
                    "details": {
                        "current_regulation_type": existing_policy.regulation_type,
                        "attempted_regulation_type": policy_data.regulation_type.value
                    }
                }
            )

        policy_dict = policy_data.model_dump()

        # Call policy service (which includes validation)
        updated_policy = await policy_service.update_policy(policy_id, policy_dict, company_id)

        logger.info(
            f"Updated {policy_data.regulation_type} policy {policy_id}"
        )

        return updated_policy

    except ValidationError as ve:
        # Return structured validation errors
        logger.warning(f"Policy validation failed on update: {', '.join(ve.errors)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": "ValidationError",
                "message": "Regulation-specific validation failed",
                "details": {
                    "regulation_type": ve.regulation_type,
                    "errors": [{"field": "policy", "message": err} for err in ve.errors]
                }
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error updating policy")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update policy: {str(e)}"
        ) from e
