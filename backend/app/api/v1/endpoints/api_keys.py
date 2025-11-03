from fastapi import APIRouter, HTTPException, status, Depends
from typing import List, Optional
import logging
from datetime import datetime
import uuid
import secrets
import threading

from app.schemas.api_key import ApiKeyCreate, ApiKeyResponse, ApiKeyWithFullKey
from app.core.config import settings

logger = logging.getLogger(__name__)

router = APIRouter()

# Thread lock for mock data access
_mock_keys_lock = threading.Lock()

# Mock data for development (in-memory storage)
# Note: These IDs are regenerated on each server restart
mock_api_keys = []

def get_initial_mock_keys():
    """Initialize mock keys if not already done"""
    with _mock_keys_lock:
        if not mock_api_keys:
            mock_api_keys.extend([
                {
                    "id": str(uuid.uuid4()),
                    "company_id": "dev-company-123",
                    "name": "Production Publishable Key",
                    "key_prefix": "tb_live_pk_dGVzdF9rZXlfMQ==",
                    "key_hash": "hash123",
                    "type": "publishable",
                    "environment": "live",
                    "created_at": "2024-01-15T10:30:00Z",
                    "last_used_at": "2024-01-28T14:22:00Z",
                    "revoked": False,
                    "revoked_at": None
                },
                {
                    "id": str(uuid.uuid4()),
                    "company_id": "dev-company-123",
                    "name": "Production Secret Key",
                    "key_prefix": "tb_live_sk_c2VjcmV0X2tleV8x",
                    "key_hash": "hash456",
                    "type": "secret",
                    "environment": "live",
                    "created_at": "2024-01-15T10:30:00Z",
                    "last_used_at": "2024-01-28T14:22:00Z",
                    "revoked": False,
                    "revoked_at": None
                },
                {
                    "id": str(uuid.uuid4()),
                    "company_id": "dev-company-123",
                    "name": "Test Publishable Key",
                    "key_prefix": "tb_test_pk_dGVzdF9rZXlfMg==",
                    "key_hash": "hash789",
                    "type": "publishable",
                    "environment": "test",
                    "created_at": "2024-01-10T09:15:00Z",
                    "last_used_at": "2024-01-28T16:45:00Z",
                    "revoked": False,
                    "revoked_at": None
                },
                {
                    "id": str(uuid.uuid4()),
                    "company_id": "dev-company-123",
                    "name": "Test Secret Key",
                    "key_prefix": "tb_test_sk_c2VjcmV0X2tleV8y",
                    "key_hash": "hash101112",
                    "type": "secret",
                    "environment": "test",
                    "created_at": "2024-01-10T09:15:00Z",
                    "last_used_at": "2024-01-28T16:45:00Z",
                    "revoked": False,
                    "revoked_at": None
                }
            ])
        return mock_api_keys

@router.post("/api-keys", response_model=ApiKeyWithFullKey, status_code=status.HTTP_201_CREATED)
async def create_api_key(api_key_data: ApiKeyCreate):
    """
    Create a new API key.

    In development mode, this creates a mock API key without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not settings.DEBUG:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="api key management is only available in development mode"
        )
    
    try:
        # Generate a mock key
        random_part = secrets.token_urlsafe(32)

        # Create prefix
        env_prefix = "live" if api_key_data.environment == "live" else "test"
        type_prefix = "pk" if api_key_data.type == "publishable" else "sk"
        key_prefix = f"tb_{env_prefix}_{type_prefix}_{random_part[:16]}"
        full_key = f"{key_prefix}_{random_part[16:]}"

        # Create new API key object
        new_key = {
            "id": str(uuid.uuid4()),
            "company_id": "dev-company-123",
            "name": api_key_data.name,
            "key_prefix": key_prefix,
            "key_hash": f"hash_{random_part[:8]}",
            "type": api_key_data.type,
            "environment": api_key_data.environment,
            "created_at": datetime.utcnow().isoformat() + "Z",
            "last_used_at": None,
            "revoked": False,
            "revoked_at": None,
            "full_key": full_key  # Only included in creation response
        }

        # Add to mock storage (without full_key for future requests)
        storage_key = {k: v for k, v in new_key.items() if k != "full_key"}
        keys = get_initial_mock_keys()
        with _mock_keys_lock:
            keys.append(storage_key)

        logger.info(f"Created new API key: {new_key['name']}")
        return new_key

    except Exception as e:
        logger.error(f"Error creating API key: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create API key: {str(e)}"
        )

@router.get("/api-keys", response_model=List[ApiKeyResponse])
async def list_api_keys():
    """
    List all API keys.

    In development mode, returns mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not settings.DEBUG:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="api key management is only available in development mode"
        )
    
    try:
        keys = get_initial_mock_keys()
        logger.info(f"Listing API keys, found {len(keys)} keys")
        return keys

    except Exception as e:
        logger.error(f"Error listing API keys: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list API keys: {str(e)}"
        )

@router.get("/api-keys/{key_id}", response_model=ApiKeyResponse)
async def get_api_key(key_id: str):
    """
    Get a specific API key by ID.

    In development mode, searches mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not settings.DEBUG:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="api key management is only available in development mode"
        )
    
    try:
        keys = get_initial_mock_keys()
        # Find the key in mock storage
        api_key = next((key for key in keys if key["id"] == key_id), None)

        if not api_key:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="API key not found"
            )

        return api_key

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting API key: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get API key: {str(e)}"
        )

@router.post("/api-keys/{key_id}/revoke", response_model=ApiKeyResponse)
async def revoke_api_key(key_id: str):
    """
    Revoke an API key. Once revoked, the key can no longer be used for authentication.

    In development mode, updates mock data without requiring authentication.
    In production, this would require a secret API key for authentication.
    """
    if not settings.DEBUG:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="api key management is only available in development mode"
        )
    
    try:
        keys = get_initial_mock_keys()
        # Find the key in mock storage
        with _mock_keys_lock:
            for key in keys:
                if key["id"] == key_id:
                    key["revoked"] = True
                    key["revoked_at"] = datetime.utcnow().isoformat() + "Z"
                    logger.info(f"Revoked API key: {key['name']}")
                    return key

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found"
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error revoking API key: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to revoke API key: {str(e)}"
        )
