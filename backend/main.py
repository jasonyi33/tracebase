from fastapi import FastAPI, Depends, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

import datetime
import logging
import sys
import os
from contextlib import asynccontextmanager

from app.api.v1.endpoints import consent, policies, verification, ccpa, api_keys, analytics, search, notifications, auth, geolocation, waitlist
from app.api.v1.endpoints import settings as settings_router
from app.api.v1.endpoints import geolocation, policies_enhanced
from app.core.config import settings
from app.core.sentry import configure_sentry
from app.db.database import get_supabase
from app.services.mock_blockchain_service import MockBlockchainService
# Comment out to avoid circular imports
# from app.services.midnight_blockchain_service import MidnightBlockchainService
from app.services.anchoring_job import init_anchoring_job

# Rate limiting imports
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.rate_limit import limiter, custom_rate_limit_handler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

# Initialize services in lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Log startup
    logger.info("Starting Tracebase API server with multi-regulation support")

    try:
        # Initialize database connection
        supabase = get_supabase()
        logger.info("Connected to Supabase")

        # Database connection is handled by supabase client
        logger.info("Database connection available")

        # Initialize blockchain service (mock only for now)
        # Use direct mock service instead of going through the facade to avoid circular imports
        blockchain_service = MockBlockchainService()
        logger.info("Initialized mock blockchain service (development mode)")

        app.state.blockchain_service = blockchain_service        # Note: Anchoring job temporarily disabled for initial setup
        # Will be implemented in a later phase
        logger.info("Anchoring job scheduler disabled for initial setup")
    except Exception as e:
        logger.error(f"Error during application startup: {str(e)}")
        # Continue anyway - we'll handle errors in the API endpoints

    # Yield control to FastAPI
    yield

    # Shutdown services
    logger.info("Shutting down Tracebase API server")
    try:
        if hasattr(app.state, 'anchoring_job'):
            app.state.anchoring_job.stop_scheduler()
            logger.info("Anchoring job scheduler stopped")
    except Exception as e:
        logger.error(f"Error during shutdown: {str(e)}")

app = FastAPI(
    title="Tracebase API",
    description="Blockchain-verified consent management for AI companies with multi-regulation support",
    version="1.0.0",
    lifespan=lifespan
)

# Configure Sentry error tracking
configure_sentry(app)

# Add rate limiter to app state
app.state.limiter = limiter

# Add custom rate limit exceeded handler
@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    """Handle rate limit exceeded exceptions with custom response"""
    response_data = custom_rate_limit_handler(request, exc)

    # Extract retry_after for header
    retry_after = response_data.get("retry_after", 60)

    return JSONResponse(
        status_code=429,
        content=response_data,
        headers={
            "Retry-After": str(retry_after),
            "X-RateLimit-Limit": str(response_data.get("limit", 100)),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": str(int(datetime.datetime.now().timestamp()) + retry_after)
        }
    )

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth.router, prefix="/api/v1", tags=["auth"])
app.include_router(consent.router, prefix="/api/v1", tags=["consents"])

# Include both legacy and enhanced policy endpoints
# Legacy policies endpoint for backward compatibility
app.include_router(policies.router, prefix="/api/v1", tags=["policies"])
# Enhanced policies endpoint with multi-regulation support (takes precedence)
app.include_router(policies_enhanced.router, prefix="/api/v1", tags=["policies-enhanced"])

# New geolocation endpoint for jurisdiction detection
app.include_router(geolocation.router, prefix="/api/v1", tags=["geolocation"])

app.include_router(verification.router, prefix="/api/v1", tags=["verification"])
app.include_router(ccpa.router, prefix="/api/v1", tags=["ccpa"])
app.include_router(api_keys.router, prefix="/api/v1", tags=["api-keys"])
app.include_router(analytics.router, prefix="/api/v1", tags=["analytics"])
app.include_router(search.router, prefix="/api/v1/search", tags=["search"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["notifications"])
app.include_router(settings_router.router, prefix="/api/v1/settings", tags=["settings"])
app.include_router(geolocation.router, prefix="/api/v1", tags=["geolocation"])
app.include_router(waitlist.router, prefix="/api/v1", tags=["waitlist"])

@app.get("/")
def root():
    return {"message": "Welcome to Tracebase API - Blockchain-verified consent management with multi-regulation support"}

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "version": "1.0.0",
        "features": ["multi-regulation", "geolocation", "validation"],
        "timestamp": datetime.datetime.now().isoformat()
    }

# Endpoint to manually trigger anchoring job (for testing/admin)
@app.post("/admin/trigger-anchoring", tags=["admin"])
async def trigger_anchoring():
    try:
        if hasattr(app.state, 'anchoring_job'):
            result = await app.state.anchoring_job.run()
            return result
        else:
            logger.warning("Anchoring job not initialized")
            return {"success": False, "error": "Anchoring job not initialized"}
    except Exception as e:
        logger.error(f"Error triggering anchoring job: {str(e)}")
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    # Don't try to import and run uvicorn here
    # This creates issues with the module reloader
    print("Run the app with: python -m uvicorn main:app --reload --port 8088")
