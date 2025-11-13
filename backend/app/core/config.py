from pydantic_settings import BaseSettings
from pydantic import ValidationInfo, field_validator
from typing import List, Optional
import os


class Settings(BaseSettings):
    # Application settings
    PROJECT_NAME: str = "Tracebase"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> feature/midnight-merge
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # CORS settings
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://localhost:5174"

    @field_validator("CORS_ORIGINS")
    @classmethod
<<<<<<< HEAD
=======

    # CORS settings
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    @validator("CORS_ORIGINS")
from pydantic_settings import BaseSettings
from pydantic import ValidationInfo, field_validator
from typing import List, Optional
import os


class Settings(BaseSettings):
    # Application settings
    PROJECT_NAME: str = "Tracebase"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    # CORS settings: accept either comma-separated string or list
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            return [origin.strip() for origin in v.split(",")] if v else []
        return v
=======
    def parse_cors_origins(cls, v, info: ValidationInfo):
        return [origin.strip() for origin in v.split(",")] if v else []
>>>>>>> feature/midnight-merge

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
    MIDNIGHT_CONTRACT_ADDRESS: str = os.getenv(
        "MIDNIGHT_CONTRACT_ADDRESS", "0xdb7cac57b9c8dae8525216ce019347bfe71784a3"
    )
    MIDNIGHT_DEPLOYER_KEY: str = os.getenv("MIDNIGHT_DEPLOYER_KEY", "")

    # Midnight RPC Configuration
    MIDNIGHT_RPC_URL: Optional[str] = os.getenv("MIDNIGHT_RPC_URL", "https://rpc.ankr.com/midnight_testnet")
    MIDNIGHT_PRIVATE_KEY: Optional[str] = os.getenv("MIDNIGHT_PRIVATE_KEY", "")
    # expose chain id to avoid hard-coded values during signing
    MIDNIGHT_CHAIN_ID: int = int(os.getenv("MIDNIGHT_CHAIN_ID", "0"))

    # Gas Configuration
    MIDNIGHT_GAS_PRICE: int = int(os.getenv("MIDNIGHT_GAS_PRICE", "20000000000"))
    MIDNIGHT_GAS_LIMIT: int = int(os.getenv("MIDNIGHT_GAS_LIMIT", "100000"))

    # Transaction Confirmation and Timeout Settings
    MIDNIGHT_TX_TIMEOUT: int = int(os.getenv("MIDNIGHT_TX_TIMEOUT", "120"))
    MIDNIGHT_MIN_CONFIRMATIONS: int = int(os.getenv("MIDNIGHT_MIN_CONFIRMATIONS", "1"))
    MIDNIGHT_POLL_INTERVAL: int = int(os.getenv("MIDNIGHT_POLL_INTERVAL", "2"))

    # Retry Configuration
    MIDNIGHT_MAX_RETRIES: int = int(os.getenv("MIDNIGHT_MAX_RETRIES", "5"))
    MIDNIGHT_RETRY_BASE_DELAY: float = float(os.getenv("MIDNIGHT_RETRY_BASE_DELAY", "1.0"))

    # Anchoring settings
    BATCH_ANCHORING_INTERVAL_MINUTES: int = 15

    @field_validator("SUPABASE_URL", "SUPABASE_KEY")
    @classmethod
    def validate_supabase_settings(cls, v, info: ValidationInfo):
        # Enforce non-empty credentials in production, allow empty in development/demo
        environment = info.data.get("ENVIRONMENT") or os.getenv("ENVIRONMENT", "development")
        if environment == "production" and not v:
            raise ValueError("Supabase credentials are required in production: set SUPABASE_URL and SUPABASE_KEY")
        return v

    @field_validator("MIDNIGHT_PRIVATE_KEY")
    @classmethod
    def validate_midnight_private_key(cls, v, info: ValidationInfo):
        """Validate private key when using real blockchain"""
        use_mock = info.data.get("USE_MOCK_BLOCKCHAIN", True)

        if not use_mock:
            if not v:
                raise ValueError(
                    "MIDNIGHT_PRIVATE_KEY is required when USE_MOCK_BLOCKCHAIN=false. Please provide a valid private key in your environment variables."
                )

            if not isinstance(v, str) or not v.startswith("0x"):
                raise ValueError("MIDNIGHT_PRIVATE_KEY must be a hex string with 0x prefix (e.g., 0x1234...)")

            if len(v) != 66:
                raise ValueError("MIDNIGHT_PRIVATE_KEY must be 66 characters long (0x + 64 hex digits)")

        return v

    @field_validator("MIDNIGHT_RPC_URL")
    @classmethod
    def validate_midnight_rpc_url(cls, v, info: ValidationInfo):
        """Validate RPC URL when using real blockchain"""
        use_mock = info.data.get("USE_MOCK_BLOCKCHAIN", True)

        if not use_mock:
            if not v:
                raise ValueError("MIDNIGHT_RPC_URL is required when USE_MOCK_BLOCKCHAIN=false. Please provide a valid RPC endpoint URL.")

            if not (v.startswith("http://") or v.startswith("https://")):
                raise ValueError("MIDNIGHT_RPC_URL must be a valid HTTP or HTTPS URL")

        return v

    @field_validator("MIDNIGHT_CHAIN_ID")
    @classmethod
    def validate_midnight_chain_id(cls, v, info: ValidationInfo):
        """Validate chain id when using real blockchain"""
        use_mock = info.data.get("USE_MOCK_BLOCKCHAIN", True)
        if not use_mock and (not isinstance(v, int) or v <= 0):
            raise ValueError("MIDNIGHT_CHAIN_ID must be a positive integer when USE_MOCK_BLOCKCHAIN=false.")
        return v

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore",
    }


settings = Settings()
