#!/usr/bin/env python3
"""
Migration script to move consent records from mock blockchain to Midnight blockchain.
This script:
1. Finds all consents with mock blockchain_tx_id (starts with "mock-tx-")
2. Re-anchors each consent hash to the real Midnight blockchain
3. Updates the consent record with the real blockchain transaction ID
"""
import asyncio
import logging
from typing import List, Dict, Any
import os
import sys
from datetime import datetime, timezone

# Add parent directory to path to import from app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db.database import SessionLocal
from app.models.consent import ConsentRecord
from app.services.midnight_blockchain_service import MidnightBlockchainService
from app.core.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler('migration.log')
    ]
)
logger = logging.getLogger(__name__)

async def migrate_consent(consent: ConsentRecord, blockchain_service: MidnightBlockchainService) -> Dict[str, Any]:
    """
    Migrate a single consent record to the Midnight blockchain.
    
    Args:
        consent: The consent record to migrate
        blockchain_service: Initialized Midnight blockchain service
        
    Returns:
        Dict: Migration result
    """
    try:
        logger.info(f"Migrating consent {consent.consent_id} with mock tx {consent.blockchain_tx_id}")
        
        # Skip if proof_hash is None
        if not consent.proof_hash:
            logger.warning(f"Skipping consent {consent.consent_id} - missing proof_hash")
            return {
                "success": False,
                "consent_id": consent.consent_id,
                "error": "Missing proof_hash"
            }
            
        # Re-anchor to Midnight blockchain
        result = await blockchain_service.anchor_batch([consent.proof_hash])
        
        if not result["tx_id"]:
            logger.error(f"Failed to anchor consent {consent.consent_id} - no transaction ID returned")
            return {
                "success": False,
                "consent_id": consent.consent_id,
                "error": "No transaction ID returned"
            }
        
        # Update consent record
        consent.blockchain_tx_id = result["tx_id"]
        consent.anchored_at = datetime.now(timezone.utc)
        consent.status = "anchored"
        
        logger.info(f"Successfully migrated consent {consent.consent_id} with real tx {result['tx_id']}")
        
        return {
            "success": True,
            "consent_id": consent.consent_id,
            "old_tx_id": consent.blockchain_tx_id,
            "new_tx_id": result["tx_id"]
        }
        
    except Exception as e:
        logger.error(f"Failed to migrate consent {consent.consent_id}: {str(e)}")
        return {
            "success": False,
            "consent_id": consent.consent_id,
            "error": str(e)
        }

async def migrate_all_consents():
    """
    Migrate all consent records from mock blockchain to Midnight blockchain.
    """
    db = SessionLocal()
    try:
        # Initialize blockchain service
        blockchain_service = MidnightBlockchainService()
        
        # Get all consents with mock transaction IDs
        all_consents = db.query(ConsentRecord).all()
        mock_consents = [
            consent for consent in all_consents
            if consent.blockchain_tx_id and consent.blockchain_tx_id.startswith("mock-tx-")
        ]
        
        logger.info(f"Found {len(mock_consents)} consents with mock transaction IDs")
        
        # Process in batches of 10 to avoid overloading the blockchain
        batch_size = 10
        success_count = 0
        failure_count = 0
        
        for i in range(0, len(mock_consents), batch_size):
            batch = mock_consents[i:i+batch_size]
            
            logger.info(f"Processing batch {i//batch_size + 1} with {len(batch)} consents")
            
            tasks = [migrate_consent(consent, blockchain_service) for consent in batch]
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for result in results:
                if isinstance(result, Exception):
                    logger.error(f"Exception during migration: {str(result)}")
                    failure_count += 1
                elif isinstance(result, dict) and result.get("success") is True:
                    success_count += 1
                else:
                    failure_count += 1
            
            # Commit changes for this batch
            db.commit()
            
            # Avoid rate limiting
            await asyncio.sleep(5)
        
        logger.info(f"Migration complete. Successes: {success_count}, Failures: {failure_count}")
        
    except Exception as e:
        logger.error(f"Migration failed: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    logger.info("Starting migration from mock to Midnight blockchain")
    asyncio.run(migrate_all_consents())
    logger.info("Migration script completed")