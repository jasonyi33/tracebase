from fastapi import APIRouter, Depends, HTTPException, Query, Request
from typing import Optional, List
from datetime import datetime, timezone
import uuid
import copy
import threading
from app.schemas.policy import PolicyCreate, PolicyUpdate, PolicyResponse, RegulationType
from app.services.policy_service import PolicyService
from app.services.regulation_validator import RegulationValidator
from app.core.security import get_secret_key
from app.core.config import settings
from starlette import status
import logging

logger = logging.getLogger(__name__)

router = APIRouter()
policy_service = PolicyService()

# Guard mock data initialization - only allow in development environment
USE_MOCK_STORAGE = settings.ENVIRONMENT == "development"

if not USE_MOCK_STORAGE:
    logger.warning(
        "Policy endpoints running without mock storage. Falling back to real PolicyService handlers."
    )

# Mock data for development (in-memory storage)
mock_policies = []
# Version history storage: policy_id -> list of all versions
mock_policy_versions = {}
# Thread lock for mock data access
_mock_data_lock = threading.Lock()

# Mock company ID (valid UUID for development)
MOCK_COMPANY_ID = "12345678-1234-1234-1234-123456789012"

def get_initial_mock_policies():
    """Initialize mock policies if not already done"""
    # Double-check locking pattern for thread-safe lazy initialization
    if not mock_policies:
        with _mock_data_lock:
            # Re-check inside lock to prevent duplicate initialization
            if not mock_policies:
                mock_policies.extend([
                    {
                        "id": str(uuid.uuid4()),
                        "company_id": MOCK_COMPANY_ID,
                        "name": "GDPR Compliant ML Training Policy",
                        "description": "EU-compliant policy for machine learning training with explicit consent and data protection officer contact.",
                        "version": "1.0",
                        "available_purposes": ["ml_training", "product_improvement"],
                        "available_data_types": ["chat_messages", "user_profile"],
                        "retention_periods": ["1_year", "2_years"],
                        "regulation_type": "GDPR",
                        "legal_basis": "consent",
                        "gdpr_metadata": {
                            "dpo_contact": "dpo@example.com",
                            "legitimate_interest_assessment": None,
                            "data_transfer_mechanisms": ["standard_contractual_clauses"]
                        },
                        "jurisdictions": ["EU", "DE", "FR"],
                        "privacy_contact": "privacy@example.com",
                        "created_at": "2024-01-15T10:30:00Z",
                        "updated_at": "2024-01-15T10:30:00Z",
                        "is_active": True
                    },
                    {
                        "id": str(uuid.uuid4()),
                        "company_id": MOCK_COMPANY_ID,
                        "name": "California CCPA Marketing Policy",
                        "description": "CCPA-compliant policy for marketing and analytics with opt-out mechanisms.",
                        "version": "2.0",
                        "available_purposes": ["marketing", "analytics"],
                        "available_data_types": ["user_profile", "usage_data"],
                        "retention_periods": ["2_years"],
                        "regulation_type": "CCPA",
                        "legal_basis": "notice_and_opportunity",
                        "ccpa_metadata": {
                            "do_not_sell_link": "https://example.com/do-not-sell",
                            "sale_opt_out_enabled": True,
                            "financial_incentive_notice": None
                        },
                        "jurisdictions": ["US-CA"],
                        "privacy_contact": "privacy@example.com",
                        "created_at": "2024-01-10T09:15:00Z",
                        "updated_at": "2024-01-20T14:22:00Z",
                        "is_active": True
                    },
                    {
                        "id": str(uuid.uuid4()),
                        "company_id": MOCK_COMPANY_ID,
                        "name": "Brazilian LGPD Data Processing Policy",
                        "description": "LGPD-compliant policy for data processing activities in Brazil.",
                        "version": "1.5",
                        "available_purposes": ["analytics", "product_improvement"],
                        "available_data_types": ["usage_data", "behavioral_data"],
                        "retention_periods": ["1_year"],
                        "regulation_type": "LGPD",
                        "legal_basis": "consent",
                        "lgpd_metadata": {
                            "dpo_email": "encarregado@example.com",
                            "data_sharing_countries": [],
                            "international_transfer_safeguards": None
                        },
                        "jurisdictions": ["BR"],
                        "privacy_contact": "privacidade@example.com",
                        "created_at": "2024-02-01T08:00:00Z",
                        "updated_at": "2024-02-01T08:00:00Z",
                        "is_active": True
                    },
                    {
                        "id": str(uuid.uuid4()),
                        "company_id": MOCK_COMPANY_ID,
                        "name": "General Data Collection Policy",
                        "description": "Standard policy for basic data collection without specific regulation requirements.",
                        "version": "1.0",
                        "available_purposes": ["analytics", "product_improvement"],
                        "available_data_types": ["usage_data"],
                        "retention_periods": ["90_days", "1_year"],
                        "created_at": "2024-01-05T12:00:00Z",
                        "updated_at": "2024-01-05T12:00:00Z",
                        "is_active": True
                    }
                ])
                
                # Initialize version history for each default policy
                for policy in mock_policies:
                    if policy["id"] not in mock_policy_versions:
                        mock_policy_versions[policy["id"]] = [policy.copy()]
    
    # Return deep copy to prevent external mutations
    return [copy.deepcopy(p) for p in mock_policies]

@router.post("/policies", response_model=PolicyResponse, status_code=status.HTTP_201_CREATED)
async def create_policy(policy_data: PolicyCreate):
    """
    Create a new consent policy with regulation support.

    In development mode, this creates a mock policy without requiring authentication.
    In production, this would require a secret API key for authentication.
    
    Supports GDPR, CCPA/CPRA, LGPD, and PIPEDA regulations with specific metadata validation.
    """
    if not USE_MOCK_STORAGE:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Policy endpoints require database backend in production"
        )
    
    try:
        # validate regulation-specific requirements
        validation_result = RegulationValidator.validate_policy(policy_data)
        
        if not validation_result["is_valid"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": "regulation validation failed",
                    "errors": validation_result["errors"],
                    "warnings": validation_result["warnings"]
                }
            )
        
        # create new policy object with regulation metadata
        new_policy = {
            "id": str(uuid.uuid4()),
            "company_id": MOCK_COMPANY_ID,
            "name": policy_data.name,
            "description": policy_data.description,
            "version": "1.0",
            "available_purposes": policy_data.available_purposes,
            "available_data_types": policy_data.available_data_types,
            "retention_periods": policy_data.retention_periods,
            
            # regulation fields
            "regulation_type": policy_data.regulation_type.value if policy_data.regulation_type else "UNSPECIFIED",
            "jurisdictions": policy_data.jurisdictions or [],
            "legal_basis": policy_data.legal_basis,
            "privacy_contact": policy_data.privacy_contact,
            
            # regulation-specific metadata (convert to dict for JSON storage)
            "gdpr_metadata": policy_data.gdpr_metadata.model_dump() if policy_data.gdpr_metadata else None,
            "ccpa_metadata": policy_data.ccpa_metadata.model_dump() if policy_data.ccpa_metadata else None,
            "lgpd_metadata": policy_data.lgpd_metadata.model_dump() if policy_data.lgpd_metadata else None,
            "pipeda_metadata": policy_data.pipeda_metadata.model_dump() if policy_data.pipeda_metadata else None,
            
            "created_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "updated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "is_active": True
        }

        # add to mock storage
        with _mock_data_lock:
            policies = get_initial_mock_policies()
            policies.append(new_policy)
            
            # initialize version history for this policy
            mock_policy_versions[new_policy["id"]] = [new_policy.copy()]

        logger.info(f"created new {new_policy['regulation_type']} policy: {new_policy['name']}")
        
        # log warnings if any
        if validation_result["warnings"]:
            logger.warning(f"policy created with warnings: {validation_result['warnings']}")
        
        return new_policy

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("error creating policy")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"failed to create policy: {str(e)}"
        ) from e

@router.get("/policies")
async def list_policies(
    active_only: bool = False,
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """
    List consent policies for a company.

    In development mode, returns mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not USE_MOCK_STORAGE:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Policy endpoints require database backend in production"
        )
    
    try:
        policies = get_initial_mock_policies()

        # Filter by active status if requested
        if active_only:
            policies = [p for p in policies if p["is_active"]]

        # Apply pagination
        total = len(policies)
        paginated_policies = policies[offset:offset + limit]

        # Calculate next_offset for pagination
        next_offset = offset + len(paginated_policies) if offset + len(paginated_policies) < total else None

        logger.info(f"Listing policies, found {len(paginated_policies)} policies")
        
        # Return pagination object matching PolicyService.list_policies format
        return {
            "policies": paginated_policies,
            "total": total,
            "next_offset": next_offset
        }
    except Exception as e:
        logger.exception("Error listing policies")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list policies: {str(e)}"
        ) from e

@router.get("/policies/{policy_id}", response_model=PolicyResponse)
async def get_policy(policy_id: str):
    """
    Get details of a specific consent policy.

    In development mode, returns mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not USE_MOCK_STORAGE:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Policy endpoints require database backend in production"
        )
    
    try:
        policies = get_initial_mock_policies()
        # Find the policy in mock storage
        policy = next((p for p in policies if p["id"] == policy_id), None)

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

@router.get("/policies/{policy_id}/versions")
async def get_policy_versions(policy_id: str):
    """
    Get all versions of a specific consent policy.
    
    Returns a list of all historical versions of the policy,
    ordered from oldest to newest.
    
    In development mode, returns mock version history.
    In production, this would require a secret API key for authentication.
    """
    if not USE_MOCK_STORAGE:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Policy endpoints require database backend in production"
        )
    
    try:
        # Check if policy exists
        policies = get_initial_mock_policies()
        policy = next((p for p in policies if p["id"] == policy_id), None)
        
        if not policy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Policy not found"
            )
        
        # Get version history from mock storage
        versions = mock_policy_versions.get(policy_id, [])
        
        if not versions:
            # If no version history, return current policy as only version
            versions = [policy]
        
        logger.info(f"Retrieved {len(versions)} versions for policy {policy_id}")
        return {"versions": versions}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error getting policy versions")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get policy versions: {str(e)}"
        ) from e

@router.put("/policies/{policy_id}", response_model=PolicyResponse)
async def update_policy(policy_id: str, policy_data: PolicyUpdate):
    """
    Update an existing consent policy (creates a new version).

    In development mode, updates mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not USE_MOCK_STORAGE:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Policy endpoints require database backend in production"
        )
    
    try:
        with _mock_data_lock:
            policies = get_initial_mock_policies()
            # Find the policy in mock storage
            for i, policy in enumerate(policies):
                if policy["id"] == policy_id:
                    # Derive local values with fallbacks to preserve omitted fields
                    new_purposes = policy_data.available_purposes if policy_data.available_purposes is not None else policy["available_purposes"]
                    new_data_types = policy_data.available_data_types if policy_data.available_data_types is not None else policy["available_data_types"]
                    new_retention = policy_data.retention_periods if policy_data.retention_periods is not None else policy["retention_periods"]
                    
                    # Determine if major or minor version change
                    # Major change: available_purposes or available_data_types changed
                    is_major_change = (
                        set(new_purposes) != set(policy["available_purposes"]) or
                        set(new_data_types) != set(policy["available_data_types"])
                    )
                    
                    # Increment version with validation
                    try:
                        version_parts = policy["version"].split(".")
                        if len(version_parts) != 2:
                            raise ValueError(f"Invalid version format: {policy['version']}")
                        major_int = int(version_parts[0])
                        minor_int = int(version_parts[1])
                    except (ValueError, TypeError) as ve:
                        logger.warning(f"Invalid version format: {policy['version']}, resetting to 1.0")
                        major_int, minor_int = 1, 0
                    
                    if is_major_change:
                        new_version = f"{major_int + 1}.0"
                    else:
                        new_version = f"{major_int}.{minor_int + 1}"

                    # Update policy using local variables to preserve omitted fields
                    updated_policy = {
                        **policy,
                        "name": policy_data.name,
                        "description": policy_data.description,
                        "version": new_version,
                        "available_purposes": new_purposes,
                        "available_data_types": new_data_types,
                        "retention_periods": new_retention,
                        "updated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
                    }
                    policies[i] = updated_policy
                    
                    # Store this version in history
                    if policy_id not in mock_policy_versions:
                        mock_policy_versions[policy_id] = []
                    mock_policy_versions[policy_id].append(updated_policy.copy())
                    
                    logger.info(f"Updated policy: {updated_policy['name']}")
                    return updated_policy

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Policy not found"
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error updating policy")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update policy: {str(e)}"
        ) from e

@router.delete("/policies/{policy_id}", response_model=PolicyResponse)
async def deactivate_policy(policy_id: str):
    """
    Deactivate a consent policy.

    In development mode, updates mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not USE_MOCK_STORAGE:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Policy endpoints require database backend in production"
        )
    
    try:
        with _mock_data_lock:
            policies = get_initial_mock_policies()
            # Find the policy in mock storage
            for policy in policies:
                if policy["id"] == policy_id:
                    policy["is_active"] = False
                    policy["updated_at"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
                    logger.info(f"Deactivated policy: {policy['name']}")
                    return policy

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Policy not found"
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error deactivating policy")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to deactivate policy: {str(e)}"
        ) from e