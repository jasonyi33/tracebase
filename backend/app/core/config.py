from pydantic import BaseSettings, validator
from typing import List, Optional
import os

class Settings(BaseSettings):
    # Application settings
    PROJECT_NAME: str = "Tracebase"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    
    # CORS settings
    CORS_ORIGIN_WHITELIST: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    
    # Security settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "supersecretkey")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Supabase settings
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    
    # Blockchain settings
    MIDNIGHT_NETWORK: str = os.getenv("MIDNIGHT_NETWORK", "testnet")
    MIDNIGHT_RPC_URL: Optional[str] = os.getenv("MIDNIGHT_RPC_URL")
    MIDNIGHT_PRIVATE_KEY: Optional[str] = os.getenv("MIDNIGHT_PRIVATE_KEY")
    
    # Anchoring settings
    BATCH_ANCHORING_INTERVAL_MINUTES: int = 15
    
    @validator("SUPABASE_URL", "SUPABASE_KEY")
    def validate_supabase_settings(cls, v, values, **kwargs):
        if not v and not values.get("DEBUG"):
            raise ValueError("Supabase credentials are required in production mode")
        return v
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()