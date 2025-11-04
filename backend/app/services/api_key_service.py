import secrets
import hashlib
from datetime import datetime, timezone
from typing import List, Optional, Tuple
from app.models.api_key import ApiKey
from app.db.database import get_supabase

def generate_key_fingerprint(full_key: str) -> str:
    """
    Generate a unique fingerprint from the full API key.
    Uses first 16 characters of SHA-256 hash for uniqueness.
    """
    return hashlib.sha256(full_key.encode()).hexdigest()[:16]

def generate_lookup_token(key_prefix: str, full_key: str) -> str:
    """
    Generate a unique lookup token for database queries.
    Combines key_prefix with fingerprint to create a unique identifier.
    
    Example: "tb_live_sk_a1b2c3d4"
    """
    fingerprint = generate_key_fingerprint(full_key)
    return f"{key_prefix}_{fingerprint}"

def generate_api_key(key_type: str, environment: str) -> Tuple[str, str]:
    """
    Generate a new API key with the appropriate prefix and return both the key and its hash.

    Returns:
        Tuple of (full_key, key_prefix) where:
        - full_key is the complete API key to show to the user (only once)
        - key_prefix is the prefix to store in database for matching
    """
    # Generate a random 32-byte key
    random_key = secrets.token_urlsafe(32)

    # Create prefix based on type and environment
    if environment == "live":
        if key_type == "publishable":
            prefix = "tb_live_pk"
        else:  # secret
            prefix = "tb_live_sk"
    else:  # test
        if key_type == "publishable":
            prefix = "tb_test_pk"
        else:  # secret
            prefix = "tb_test_sk"

    # Combine prefix with random key
    full_key = f"{prefix}_{random_key}"

    return full_key, prefix

def hash_api_key(key: str) -> str:
    """
    Hash an API key for secure storage.
    """
    return hashlib.sha256(key.encode()).hexdigest()

class ApiKeyService:
    def __init__(self):
        self.supabase = get_supabase()

    def _row_to_api_key(self, row: dict) -> ApiKey:
        """
        Normalize Supabase row to ApiKey model.
        Supabase returns 'id' but ApiKey expects 'api_key_id'.
        """
        normalized = {**row}
        if "id" in normalized:
            normalized["api_key_id"] = normalized.pop("id")
        for field in ("created_at", "last_used_at", "revoked_at"):
            value = normalized.get(field)
            if isinstance(value, str):
                normalized[field] = datetime.fromisoformat(
                    value.replace("Z", "+00:00")
                )
        return ApiKey.from_dict(normalized)

    def create_api_key(self, company_id: str, name: str, key_type: str, environment: str) -> Tuple[ApiKey, str]:
        """
        Create a new API key for a company.

        Args:
            company_id: The company ID (must be non-empty)
            name: The API key name (must be non-empty)
            key_type: The key type ("publishable" or "secret")
            environment: The environment ("live" or "test")

        Returns:
            Tuple of (ApiKey instance, full_key_string)

        Raises:
            ValueError: If any input validation fails
        """
        # Validate inputs
        if not company_id or not company_id.strip():
            raise ValueError("company_id is required")
        if not name or not name.strip():
            raise ValueError("name is required")
        if key_type not in ("publishable", "secret"):
            raise ValueError(f"Invalid key_type: {key_type}")
        if environment not in ("live", "test"):
            raise ValueError(f"Invalid environment: {environment}")

        # Generate the API key
        full_key, key_prefix = generate_api_key(key_type, environment)
        key_hash = hash_api_key(full_key)
        key_lookup = generate_lookup_token(key_prefix, full_key)

        # Create API key record
        api_key_data = {
            "company_id": company_id,
            "name": name,
            "key_prefix": key_prefix,
            "key_hash": key_hash,
            "key_lookup": key_lookup,
            "type": key_type,
            "environment": environment,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "revoked": False
        }

        # Insert into database
        result = self.supabase.table("api_keys").insert(api_key_data).execute()

        if not result.data:
            raise Exception("Failed to create API key")

        # Convert to ApiKey model
        api_key = self._row_to_api_key(result.data[0])

        return api_key, full_key

    def list_api_keys(self, company_id: str) -> List[ApiKey]:
        """
        List all API keys for a company.
        """
        result = self.supabase.table("api_keys") \
            .select("*") \
            .eq("company_id", company_id) \
            .execute()

        if not result.data:
            return []

        return [self._row_to_api_key(key_data) for key_data in result.data]

    def get_api_key(self, key_id: str, company_id: str) -> Optional[ApiKey]:
        """
        Get a specific API key by ID.
        """
        result = self.supabase.table("api_keys") \
            .select("*") \
            .eq("id", key_id) \
            .eq("company_id", company_id) \
            .execute()

        if not result.data:
            return None

        return self._row_to_api_key(result.data[0])

    def revoke_api_key(self, key_id: str, company_id: str) -> Optional[ApiKey]:
        """
        Revoke an API key.
        """
        # Update the key to mark it as revoked
        result = self.supabase.table("api_keys") \
            .update({
                "revoked": True,
                "revoked_at": datetime.now(timezone.utc).isoformat()
            }) \
            .eq("id", key_id) \
            .eq("company_id", company_id) \
            .execute()

        if not result.data:
            return None

        return self._row_to_api_key(result.data[0])
