"""
Admin endpoints for Tracebase backend operations.

Provides manual triggers for batch anchoring and system health checks.
Protected by API key authentication.
"""

from fastapi import APIRouter, HTTPException, Header
from app.jobs.batch_anchoring_job import BatchAnchoringJob
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/admin", tags=["admin"])


def _verify_secret_key(x_api_key: str = Header(..., alias="x-api-key")) -> str:
    """Verify the provided API key matches the server secret key."""
    if x_api_key != settings.SECRET_KEY:
        raise HTTPException(status_code=403, detail="Invalid admin API key")
    return x_api_key


@router.post("/trigger-anchoring")
async def trigger_batch_anchoring(x_api_key: str = Header(..., alias="x-api-key")):
    """
    Manually trigger batch anchoring job.

    Fetches all pending consents and anchors them to the blockchain in a single batch.
    Requires admin API key in the x-api-key header.

    Returns:
        Dict with job execution summary including consents_anchored, blockchain_tx_id, etc.
    """
    _verify_secret_key(x_api_key)

    logger.info("Admin triggered manual batch anchoring")

    job = BatchAnchoringJob()
    result = await job.execute()

    if result["status"] == "error":
        raise HTTPException(status_code=500, detail=result.get("error", "Batch anchoring failed"))

    return result


@router.get("/blockchain-status")
async def blockchain_status(x_api_key: str = Header(..., alias="x-api-key")):
    """
    Get current blockchain service status and configuration.

    Returns:
        Dict with blockchain service type, configuration, and health info.
    """
    _verify_secret_key(x_api_key)

    service_type = "MockBlockchainService" if settings.USE_MOCK_BLOCKCHAIN else "MidnightBlockchainService"

    return {
        "service_type": service_type,
        "use_mock": settings.USE_MOCK_BLOCKCHAIN,
        "network": settings.MIDNIGHT_NETWORK,
        "contract_address": settings.MIDNIGHT_CONTRACT_ADDRESS[:16] + "..." if settings.MIDNIGHT_CONTRACT_ADDRESS else None,
        "rpc_url": settings.MIDNIGHT_RPC_URL,
        "batch_interval_minutes": settings.BATCH_ANCHORING_INTERVAL_MINUTES,
    }
