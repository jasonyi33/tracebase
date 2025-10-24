"""
Batch anchoring job for consent records.
This module handles batch processing of consent records to the blockchain,
running as a scheduled job every 15 minutes.
"""
import asyncio
import logging
import json
import time
from typing import Dict, Any, List, Optional
from datetime import datetime

# Try importing APScheduler, use fallback if not available
try:
    from apscheduler.schedulers.asyncio import AsyncIOScheduler
    from apscheduler.triggers.interval import IntervalTrigger
    APSCHEDULER_AVAILABLE = True
except ImportError:
    APSCHEDULER_AVAILABLE = False
    
    # Mock classes for development when APScheduler isn't installed yet
    class MockScheduler:
        def __init__(self):
            self.running = False
            
        def add_job(self, *args, **kwargs):
            pass
            
        def start(self):
            self.running = True
            
        def shutdown(self):
            self.running = False
    
    class MockTrigger:
        def __init__(self, *args, **kwargs):
            pass
    
    # Replace with mock versions if not available
    AsyncIOScheduler = MockScheduler
    IntervalTrigger = MockTrigger

from app.models.consent import ConsentRecord
from app.services.merkle_tree import MerkleTreeService

logger = logging.getLogger(__name__)

class AnchoringJob:
    """
    Job for batch anchoring consent records to the blockchain.
    Runs every 15 minutes to collect pending consents and anchor them.
    """
    
    def __init__(self, db_session, blockchain_service):
        """
        Initialize the anchoring job.
        
        Args:
            db_session: Database session for queries and updates
            blockchain_service: Service for blockchain operations
        """
        self.db_session = db_session
        self.blockchain_service = blockchain_service
        self.merkle_tree = MerkleTreeService()
        self.scheduler = None
        self.is_running = False
        self.last_run_time = None
        
        logger.info("Anchoring job initialized")
    
    def start_scheduler(self, minutes: int = 15):
        """
        Start the scheduler to run every X minutes.
        
        Args:
            minutes: Minutes between runs (default: 15)
        """
        if not APSCHEDULER_AVAILABLE:
            logger.warning("APScheduler not available. Install with 'pip install apscheduler'")
            return
        
        if self.scheduler:
            self.stop_scheduler()
        
        try:
            self.scheduler = AsyncIOScheduler()
            self.scheduler.add_job(
                self.run,
                trigger=IntervalTrigger(minutes=minutes),
                id="anchor_pending_consents",
                replace_existing=True
            )
            self.scheduler.start()
            logger.info(f"Started anchoring job scheduler to run every {minutes} minutes")
        except Exception as e:
            logger.error(f"Error starting scheduler: {str(e)}")
    
    def stop_scheduler(self):
        """Stop the scheduler if it's running."""
        if self.scheduler and self.scheduler.running:
            try:
                self.scheduler.shutdown()
                self.scheduler = None
                logger.info("Stopped anchoring job scheduler")
            except Exception as e:
                logger.error(f"Error stopping scheduler: {str(e)}")
    
    async def run(self) -> Dict[str, Any]:
        """
        Run the anchoring job once.
        Collects pending consents and anchors them to blockchain.
        
        Returns:
            Dict: Result of operation
        """
        # Prevent concurrent runs
        if self.is_running:
            logger.info("Anchoring job is already running, skipping this run")
            return {"success": False, "message": "Job already running"}
        
        self.is_running = True
        
        try:
            logger.info("Starting batch anchoring job")
            start_time = time.time()
            
            # Get all pending consents from the blockchain service
            result = await self.blockchain_service.anchor_pending_consents()
            
            duration = time.time() - start_time
            self.last_run_time = datetime.now()
            
            logger.info(f"Anchoring job completed in {duration:.2f} seconds: {result}")
            return result
            
        except Exception as e:
            logger.error(f"Error in batch anchoring job: {str(e)}")
            return {"success": False, "error": str(e)}
        finally:
            self.is_running = False
    
    def get_status(self) -> Dict[str, Any]:
        """Get the current status of the anchoring job."""
        return {
            "is_running": self.is_running,
            "last_run_time": self.last_run_time.isoformat() if self.last_run_time else None,
            "scheduler_active": self.scheduler.running if self.scheduler else False
        }

# Singleton instance for app-wide use
anchoring_job = None

def init_anchoring_job(db_session, blockchain_service):
    """
    Initialize the anchoring job singleton.
    
    Args:
        db_session: Database session
        blockchain_service: Blockchain service
    
    Returns:
        AnchoringJob: The initialized job
    """
    global anchoring_job
    if not anchoring_job:
        anchoring_job = AnchoringJob(db_session, blockchain_service)
    return anchoring_job

def get_anchoring_job():
    """
    Get the anchoring job singleton.
    
    Returns:
        AnchoringJob: The job instance
    """
    global anchoring_job
    return anchoring_job