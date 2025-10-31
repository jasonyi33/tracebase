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
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://localhost:5174"
    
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
    MIDNIGHT_RPC_URL: Optional[str] = os.getenv("MIDNIGHT_RPC_URL")
    MIDNIGHT_PRIVATE_KEY: Optional[str] = os.getenv("MIDNIGHT_PRIVATE_KEY")
    MIDNIGHT_CONTRACT_ADDRESS: str = os.getenv("MIDNIGHT_CONTRACT_ADDRESS", "0x0000000000000000000000000000000000000000")
    MIDNIGHT_DEPLOYER_KEY: str = os.getenv("MIDNIGHT_DEPLOYER_KEY", "")
    
    # Anchoring settings
    BATCH_ANCHORING_INTERVAL_MINUTES: int = 15
    
    @validator("SUPABASE_URL", "SUPABASE_KEY")
    def validate_supabase_settings(cls, v, values, **kwargs):
        # Always allow running in development with mock data
        # debug_mode = values.get("DEBUG", False)
        # if not v and not debug_mode:
        #     raise ValueError("Supabase credentials are required in production mode")
        return v
    
    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
        "extra": "ignore"
    }

settings = Settings()