"""
Batch Anchoring Job

Periodically collects pending consents and anchors them to blockchain in batches.
Uses the blockchain factory pattern so it works with both Mock and Midnight services.
"""

import logging
from datetime import datetime, timezone
from typing import List, Dict, Any

from app.services.blockchain_factory import get_blockchain_service
from app.db.database import get_supabase
from app.core.config import settings

logger = logging.getLogger(__name__)


class BatchAnchoringJob:
    """Handles periodic batch anchoring of consents to blockchain."""

    def __init__(self):
        self.blockchain_service = get_blockchain_service()
        self.supabase = get_supabase()
        self.is_running = False

    async def execute(self) -> Dict[str, Any]:
        """
        Execute batch anchoring job.

        Fetches all consents with status='pending_anchor', generates a Merkle
        tree from their proof hashes, anchors the root to blockchain, and
        updates each consent record with the transaction data.

        Returns:
            Job execution summary with statistics.
        """
        if self.is_running:
            logger.warning("Batch anchoring job already running, skipping this execution")
            return {"status": "skipped", "reason": "already_running"}

        self.is_running = True
        start_time = datetime.now(timezone.utc)

        try:
            logger.info("Starting batch anchoring job...")

            # 1. Fetch pending consents
            pending_consents = await self._fetch_pending_consents()

            if not pending_consents:
                logger.info("No pending consents to anchor")
                return {
                    "status": "success",
                    "consents_anchored": 0,
                    "duration_seconds": (datetime.now(timezone.utc) - start_time).total_seconds(),
                }

            logger.info(f"Found {len(pending_consents)} consents to anchor")

            # 2. Prepare proof hashes for batch anchoring
            proof_hashes = []
            for consent in pending_consents:
                proof_hash = consent.get("proof_hash")
                consent_id = consent.get("consent_id") or consent.get("id")
                if proof_hash and consent_id:
                    proof_hashes.append(proof_hash)

            if not proof_hashes:
                logger.warning("No valid proof hashes found in pending consents")
                return {
                    "status": "success",
                    "consents_anchored": 0,
                    "duration_seconds": (datetime.now(timezone.utc) - start_time).total_seconds(),
                }

            # 3. Anchor batch to blockchain
            result = await self.blockchain_service.anchor_batch(proof_hashes)

            tx_id = result.get("tx_id") or result.get("blockchain_tx_id") or "unknown"
            merkle_root = result.get("merkle_root") or "unknown"
            anchored_at = datetime.now(timezone.utc)

            logger.info(f"Batch anchored successfully. TX ID: {tx_id}")

            # 4. Update consent records with blockchain data
            await self._update_consents_with_blockchain_data(
                pending_consents,
                tx_id,
                merkle_root,
                anchored_at,
            )

            duration = (datetime.now(timezone.utc) - start_time).total_seconds()

            logger.info(f"Batch anchoring completed in {duration:.2f}s — {len(pending_consents)} consents anchored")

            return {
                "status": "success",
                "consents_anchored": len(pending_consents),
                "blockchain_tx_id": tx_id,
                "merkle_root": merkle_root,
                "duration_seconds": duration,
            }

        except Exception as e:
            logger.error(f"Batch anchoring job failed: {str(e)}", exc_info=True)
            return {
                "status": "error",
                "error": str(e),
                "duration_seconds": (datetime.now(timezone.utc) - start_time).total_seconds(),
            }

        finally:
            self.is_running = False

    async def _fetch_pending_consents(self) -> List[Dict[str, Any]]:
        """Fetch consents with pending_anchor status from Supabase."""
        try:
            response = (
                self.supabase.table("consent_records")
                .select("*")
                .eq("status", "pending_anchor")
                .order("created_at")
                .limit(100)
                .execute()
            )
            return response.data if response.data else []
        except Exception as e:
            logger.error(f"Failed to fetch pending consents: {e}")
            return []

    async def _update_consents_with_blockchain_data(
        self,
        consents: List[Dict[str, Any]],
        tx_id: str,
        merkle_root: str,
        anchored_at: datetime,
    ) -> None:
        """Update consent records with blockchain anchoring data."""
        for consent in consents:
            consent_id = consent.get("consent_id") or consent.get("id")
            if not consent_id:
                continue

            update_data = {
                "status": "anchored",
                "blockchain_tx_id": tx_id,
                "merkle_root": merkle_root,
                "anchored_at": anchored_at.isoformat(),
            }

            try:
                self.supabase.table("consent_records") \
                    .update(update_data) \
                    .eq("consent_id", consent_id) \
                    .execute()

                logger.debug(f"Updated consent {consent_id} with blockchain data")
            except Exception as e:
                logger.error(f"Failed to update consent {consent_id}: {e}")
