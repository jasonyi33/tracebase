from pydantic_settings import BaseSettings
from pydantic import validator
from typing import List, Optional
import os

class Settings(BaseSettings):
    # Application settings
    PROJECT_NAME: str = "Tracebase"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"

    # CORS settings
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    @validator("CORS_ORIGINS")
    def parse_cors_origins(cls, v):
        return [origin.strip() for origin in v.split(",")] if v else []

    # Security settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "supersecretkey")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Supabase settings
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")

    # Database settings
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./test.db")

    # Blockchain settings
    USE_MOCK_BLOCKCHAIN: bool = os.getenv("USE_MOCK_BLOCKCHAIN", "true").lower() == "true"
    MIDNIGHT_NETWORK: str = os.getenv("MIDNIGHT_NETWORK", "testnet")
    MIDNIGHT_CONTRACT_ADDRESS: str = os.getenv("MIDNIGHT_CONTRACT_ADDRESS", "0xdb7cac57b9c8dae8525216ce019347bfe71784a3")
    MIDNIGHT_DEPLOYER_KEY: str = os.getenv("MIDNIGHT_DEPLOYER_KEY", "")

    # Midnight RPC Configuration
    MIDNIGHT_RPC_URL: Optional[str] = os.getenv("MIDNIGHT_RPC_URL", "https://rpc.ankr.com/midnight_testnet")
    MIDNIGHT_PRIVATE_KEY: Optional[str] = os.getenv("MIDNIGHT_PRIVATE_KEY", "")

    # Gas Configuration
    MIDNIGHT_GAS_PRICE: int = int(os.getenv("MIDNIGHT_GAS_PRICE", "20000000000"))  # 20 gwei in wei
    MIDNIGHT_GAS_LIMIT: int = int(os.getenv("MIDNIGHT_GAS_LIMIT", "100000"))

    # Transaction Confirmation and Timeout Settings
    MIDNIGHT_TX_TIMEOUT: int = int(os.getenv("MIDNIGHT_TX_TIMEOUT", "120"))  # seconds
    MIDNIGHT_MIN_CONFIRMATIONS: int = int(os.getenv("MIDNIGHT_MIN_CONFIRMATIONS", "1"))
    MIDNIGHT_POLL_INTERVAL: int = int(os.getenv("MIDNIGHT_POLL_INTERVAL", "2"))  # seconds

    # Retry Configuration
    MIDNIGHT_MAX_RETRIES: int = int(os.getenv("MIDNIGHT_MAX_RETRIES", "5"))
    MIDNIGHT_RETRY_BASE_DELAY: float = float(os.getenv("MIDNIGHT_RETRY_BASE_DELAY", "1.0"))  # seconds

    # Anchoring settings
    BATCH_ANCHORING_INTERVAL_MINUTES: int = 15

    @validator("SUPABASE_URL", "SUPABASE_KEY")
    def validate_supabase_settings(cls, v, values, **kwargs):
        # Always allow running in development with mock data
        # debug_mode = values.get("DEBUG", False)
        # if not v and not debug_mode:
        #     raise ValueError("Supabase credentials are required in production mode")
        return v

    @validator("MIDNIGHT_PRIVATE_KEY")
    def validate_midnight_private_key(cls, v, values, **kwargs):
        """Validate private key when using real blockchain"""
        use_mock = values.get("USE_MOCK_BLOCKCHAIN", True)

        if not use_mock:
            # Real blockchain mode - private key is required
            if not v:
                raise ValueError(
                    "MIDNIGHT_PRIVATE_KEY is required when USE_MOCK_BLOCKCHAIN=false. "
                    "Please provide a valid private key in your environment variables."
                )

            # Validate private key format (should be 0x-prefixed hex string, 64 characters after 0x)
            if not v.startswith("0x"):
                raise ValueError(
                    "MIDNIGHT_PRIVATE_KEY must be a hex string with 0x prefix (e.g., 0x1234...)"
                )

            if len(v) != 66:  # 0x + 64 hex characters
                raise ValueError(
                    "MIDNIGHT_PRIVATE_KEY must be 66 characters long (0x + 64 hex digits)"
                )

        return v

    @validator("MIDNIGHT_RPC_URL")
    def validate_midnight_rpc_url(cls, v, values, **kwargs):
        """Validate RPC URL when using real blockchain"""
        use_mock = values.get("USE_MOCK_BLOCKCHAIN", True)

        if not use_mock:
            # Real blockchain mode - RPC URL is required
            if not v:
                raise ValueError(
                    "MIDNIGHT_RPC_URL is required when USE_MOCK_BLOCKCHAIN=false. "
                    "Please provide a valid RPC endpoint URL."
                )

            # Validate URL format
            if not (v.startswith("http://") or v.startswith("https://")):
                raise ValueError(
                    "MIDNIGHT_RPC_URL must be a valid HTTP or HTTPS URL"
                )

        return v

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore"
    }

settings = Settings()
