from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.endpoints import consent, policies, verification, ccpa
from app.core.config import settings

app = FastAPI(
    title="Tracebase API",
    description="Blockchain-verified consent management for AI companies",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGIN_WHITELIST,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(consent.router, prefix="/api/v1", tags=["consents"])
app.include_router(policies.router, prefix="/api/v1", tags=["policies"])
app.include_router(verification.router, prefix="/api/v1", tags=["verification"])
app.include_router(ccpa.router, prefix="/api/v1", tags=["ccpa"])

@app.get("/")
def root():
    return {"message": "Welcome to Tracebase API - Blockchain-verified consent management"}

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": datetime.datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    import datetime
    
    uvicorn.run(app, host="0.0.0.0", port=8000)