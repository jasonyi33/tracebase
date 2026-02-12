from typing import List, Dict, Any, Optional
import hashlib
import uuid
from datetime import datetime, timedelta, timezone
import asyncio
from app.db.database import get_supabase
from app.models.consent import ConsentRecord
from app.services.blockchain_factory import get_blockchain_service
from app.services.merkle_tree import MerkleTreeService
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class ConsentService:
    """
    Service for managing consent records, including creation, verification,
    and blockchain anchoring.
    """

    def __init__(self):
        self.supabase = get_supabase()
        # Use factory pattern — automatically selects Mock or Midnight based on config
        self.blockchain_service = get_blockchain_service()
        self.merkle_tree = MerkleTreeService()
        self.pending_consents = []
        self.batch_anchoring_lock = asyncio.Lock()
        # Demo mode: use in-memory storage
        self.demo_mode = settings.ALLOW_DEMO_AUTH
        if self.demo_mode:
            logger.info("Consent service running in demo mode with in-memory storage")
    
    async def create_consent(self, consent_data: Dict[str, Any], company_id: str) -> ConsentRecord:
        """
        Create a new consent record and queue it for blockchain anchoring.

        Args:
            consent_data: Validated consent data from the API
            company_id: ID of the company creating the consent

        Returns:
            ConsentRecord: The created consent record
        """
        # Demo mode: return mock consent without database operations
        if self.demo_mode:
            logger.info(f"Demo mode: creating mock consent for user {consent_data['user_id']}")
            consent_id = str(uuid.uuid4())
            user_id_hash = self._hash_user_id(consent_data["user_id"], company_id)

            consent_record = ConsentRecord(
                consent_id=consent_id,
                user_id=consent_data["user_id"],
                user_id_hash=user_id_hash,
                company_id=company_id,
                policy_id=consent_data["policy_id"],
                policy_version="1.0",
                purposes=consent_data["purposes"],
                data_types=consent_data["data_types"],
                retention_period=consent_data.get("retention_period", "2_years"),
                status="pending_anchor",
                proof_hash=f"0x{uuid.uuid4().hex}",
                blockchain_tx_id=None,
                created_at=datetime.now(timezone.utc),
                anchored_at=None,
                revoked=False,
                # Per-record provenance fields
                source_url=consent_data.get("source_url"),
                asset_id=consent_data.get("asset_id"),
                asset_type=consent_data.get("asset_type"),
                asset_metadata=consent_data.get("asset_metadata"),
                content_hash=consent_data.get("content_hash"),
            )
            return consent_record

        # Get the policy to validate and get the version
        policy = await self._get_policy(consent_data["policy_id"], company_id)
        if not policy:
            raise ValueError(f"Policy {consent_data['policy_id']} not found or does not belong to company {company_id}")
        
        # Hash the user ID for privacy
        user_id_hash = self._hash_user_id(consent_data["user_id"], company_id)
        
        # Calculate expiry date based on retention period
        expires_at = self._calculate_expiry_date(consent_data.get("retention_period"))
        
        # Create the consent record
        consent_record = ConsentRecord(
            user_id=consent_data["user_id"],
            user_id_hash=user_id_hash,
            company_id=company_id,
            policy_id=consent_data["policy_id"],
            policy_version=policy["version"],
            purposes=consent_data["purposes"],
            data_types=consent_data["data_types"],
            retention_period=consent_data.get("retention_period", "indefinite"),
            status="pending_anchor",
            proof_hash=None,  # Will be set below
            created_at=datetime.now(timezone.utc),
            expires_at=expires_at,
            # Per-record provenance fields
            source_url=consent_data.get("source_url"),
            asset_id=consent_data.get("asset_id"),
            asset_type=consent_data.get("asset_type"),
            asset_metadata=consent_data.get("asset_metadata"),
            content_hash=consent_data.get("content_hash"),
        )
        
        # Generate the proof hash
        consent_dict = consent_record.to_dict()
        proof_hash = self.blockchain_service.generate_proof_hash(consent_dict)
        consent_record.proof_hash = proof_hash
        
        # Store in database
        result = self.supabase.table("consent_records").insert(consent_record.to_dict()).execute()
        
        if not result.data:
            raise RuntimeError("Failed to create consent record in database")
        
        # Add to pending consents for batch anchoring
        self.pending_consents.append(consent_record)
        
        # Trigger batch anchoring if needed (don't await to avoid blocking)
        asyncio.create_task(self._check_batch_anchoring())
        
        return consent_record
    
    async def revoke_consent(self, consent_id: str, reason: Optional[str] = None) -> ConsentRecord:
        """
        Revoke a consent record and anchor the revocation to blockchain.
        
        Args:
            consent_id: ID of the consent to revoke
            reason: Optional reason for revocation
            
        Returns:
            ConsentRecord: The updated consent record
        """
        # Get the consent record
        result = self.supabase.table("consent_records").select("*").eq("consent_id", consent_id).execute()
        
        if not result.data:
            raise ValueError(f"Consent record {consent_id} not found")
        
        consent_data = result.data[0]
        
        # Update the record
        now = datetime.now(timezone.utc)
        update_data = {
            "status": "revoked",
            "revoked": True,
            "revoked_at": now.isoformat(),
            "revocation_reason": reason
        }
        
        result = self.supabase.table("consent_records").update(update_data).eq("consent_id", consent_id).execute()
        
        if not result.data:
            raise RuntimeError(f"Failed to revoke consent record {consent_id}")
        
        # Create a ConsentRecord object
        consent_record = ConsentRecord.from_dict(result.data[0])
        
        # Anchor revocation to blockchain (similar to consent creation)
        # This is simplified - in production, you'd use a dedicated revocation mechanism
        revocation_data = {
            "consent_id": consent_id,
            "revoked_at": now.isoformat(),
            "revocation_reason": reason
        }
        
        revocation_hash = f"0x{hashlib.sha256(str(revocation_data).encode()).hexdigest()}"
        
        # In a real implementation, you would anchor this revocation hash
        # For now, we'll just simulate it with a delay
        asyncio.create_task(self._simulate_revocation_anchoring(consent_id, revocation_hash))
        
        return consent_record
    
    async def batch_revoke_user_consents(self, user_id: str, company_id: str, reason: Optional[str] = None) -> Dict[str, Any]:
        """
        Revoke all consents for a specific user.

        Args:
            user_id: ID of the user
            company_id: ID of the company
            reason: Optional reason for revocation

        Returns:
            Dict: Information about the revoked consents
        """
        # Demo mode: return mock data
        if self.demo_mode:
            logger.info(f"Demo mode: simulating batch revoke for user {user_id}")
            # Simulate revoking 2 consents
            mock_consent_ids = [str(uuid.uuid4()), str(uuid.uuid4())]
            return {
                "revoked_count": 2,
                "consent_ids": mock_consent_ids
            }

        # Hash the user ID for privacy
        user_id_hash = self._hash_user_id(user_id, company_id)

        # Find all consents for this user
        result = self.supabase.table("consent_records") \
            .select("consent_id") \
            .eq("user_id_hash", user_id_hash) \
            .eq("company_id", company_id) \
            .eq("revoked", False) \
            .execute()

        if not result.data:
            return {"revoked_count": 0, "consent_ids": []}

        # Get all consent IDs
        consent_ids = [record["consent_id"] for record in result.data]

        # Update all consents
        now = datetime.now(timezone.utc)
        update_data = {
            "status": "revoked",
            "revoked": True,
            "revoked_at": now.isoformat(),
            "revocation_reason": reason or "user_account_deletion"
        }

        result = self.supabase.table("consent_records") \
            .update(update_data) \
            .in_("consent_id", consent_ids) \
            .execute()

        # For each revocation, we would anchor to blockchain
        # Here we'll just simulate it
        for consent_id in consent_ids:
            revocation_hash = f"0x{hashlib.sha256(f'{consent_id}:{now.isoformat()}:{reason}'.encode()).hexdigest()}"
            asyncio.create_task(self._simulate_revocation_anchoring(consent_id, revocation_hash))

        return {
            "revoked_count": len(consent_ids),
            "consent_ids": consent_ids
        }
    
    async def get_consent(self, consent_id: str) -> Optional[ConsentRecord]:
        """
        Retrieve a consent record by ID.

        Args:
            consent_id: ID of the consent to retrieve

        Returns:
            ConsentRecord: The consent record or None if not found
        """
        # Demo mode: return mock consent
        if self.demo_mode:
            logger.info(f"Demo mode: returning mock consent for {consent_id}")
            return ConsentRecord(
                consent_id=consent_id,
                user_id="demo-user",
                user_id_hash=self._hash_user_id("demo-user", "demo-company"),
                company_id="demo-company",
                policy_id="demo-policy",
                policy_version="1.0",
                purposes=["ml_training", "analytics"],
                data_types=["chat_messages", "user_profile"],
                retention_period="2_years",
                status="anchored",
                proof_hash=f"0x{uuid.uuid4().hex}",
                blockchain_tx_id="simulated_tx_" + uuid.uuid4().hex[:16],
                merkle_path=[f"0x{uuid.uuid4().hex[:8]}", f"0x{uuid.uuid4().hex[:8]}"],
                    created_at=datetime.now(timezone.utc),
                anchored_at=datetime.now(timezone.utc),
                revoked=False
            )

        result = self.supabase.table("consent_records").select("*").eq("consent_id", consent_id).execute()

        if not result.data:
            return None

        return ConsentRecord.from_dict(result.data[0])
    
    async def list_consents(
        self,
        company_id: str,
        user_id: Optional[str] = None,
        policy_id: Optional[str] = None,
        status: Optional[str] = None,
        limit: int = 50,
        cursor: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        List consent records with optional filtering.
        
        Args:
            company_id: Company ID
            user_id: Optional user ID to filter by
            policy_id: Optional policy ID to filter by
            status: Optional status to filter by
            limit: Maximum number of records to return
            cursor: Pagination cursor
            
        Returns:
            Dict: List of consent records and pagination info
        """
        query = self.supabase.table("consent_records").select("*").eq("company_id", company_id)
        
        if user_id:
            user_id_hash = self._hash_user_id(user_id, company_id)
            query = query.eq("user_id_hash", user_id_hash)
        
        if policy_id:
            query = query.eq("policy_id", policy_id)
        
        if status:
            query = query.eq("status", status)
        
        # Order by created_at desc
        query = query.order("created_at", desc=True)
        
        # Apply pagination
        if cursor:
            # In a real implementation, you'd use proper cursor-based pagination
            query = query.range(cursor, cursor + limit - 1)
        else:
            query = query.limit(limit)
        
        result = query.execute()
        
        # Count total records matching the filter
        count_query = self.supabase.table("consent_records").select("*", count="exact").eq("company_id", company_id)
        
        if user_id:
            user_id_hash = self._hash_user_id(user_id, company_id)
            count_query = count_query.eq("user_id_hash", user_id_hash)
        
        if policy_id:
            count_query = count_query.eq("policy_id", policy_id)
        
        if status:
            count_query = count_query.eq("status", status)
        
        count_result = count_query.execute()
        
        consent_records = [ConsentRecord.from_dict(item).to_dict() for item in result.data]
        
        return {
            "consents": consent_records,
            "total": count_result.count,
            "next_cursor": cursor + limit if cursor and len(result.data) == limit else None
        }
    
    async def verify_consent(self, consent_id: str) -> Dict[str, Any]:
        """
        Verify a consent record's blockchain anchoring.
        
        Performs real on-chain verification for anchored consents by:
        1. Looking up the consent in the DB
        2. Checking the blockchain transaction status
        3. Verifying the Merkle proof against the anchored root hash
        
        Args:
            consent_id: ID of the consent to verify
            
        Returns:
            Dict: Verification result with on_chain_verified field
        """
        consent = await self.get_consent(consent_id)
        if not consent:
            return {
                "valid": False,
                "error": "Consent record not found"
            }
        
        # If consent is not yet anchored
        if consent.status == "pending_anchor" or not consent.blockchain_tx_id:
            return {
                "valid": True,
                "status": "pending_anchor",
                "consent_id": consent.consent_id,
                "created_at": consent.created_at.isoformat(),
                "proof_hash": consent.proof_hash,
                "revoked": consent.revoked
            }
        
        # If consent is anchored with simulated (mock) transaction
        if consent.blockchain_tx_id and "simulated" in consent.blockchain_tx_id:
            return {
                "valid": True,
                "status": "anchored",
                "consent_id": consent.consent_id,
                "created_at": consent.created_at.isoformat(),
                "anchored_at": consent.anchored_at.isoformat() if consent.anchored_at else None,
                "blockchain_tx_id": consent.blockchain_tx_id,
                "proof_hash": consent.proof_hash,
                "merkle_path": consent.merkle_path,
                "revoked": consent.revoked,
                "simulated": True
            }
        
        # --- Real on-chain verification ---
        base_result = {
            "valid": True,
            "status": consent.status,
            "consent_id": consent.consent_id,
            "created_at": consent.created_at.isoformat(),
            "anchored_at": consent.anchored_at.isoformat() if consent.anchored_at else None,
            "blockchain_tx_id": consent.blockchain_tx_id,
            "proof_hash": consent.proof_hash,
            "merkle_path": consent.merkle_path,
            "revoked": consent.revoked,
        }
        
        try:
            # Step 1: Verify the transaction on-chain
            tx_data = await self.blockchain_service.get_transaction(consent.blockchain_tx_id)
            if tx_data:
                base_result["block_number"] = tx_data.get("block_number")
            
            # Step 2: Verify Merkle proof if we have the data
            if consent.merkle_root and consent.merkle_path and consent.proof_hash:
                on_chain_verified = await self.blockchain_service.verify_proof(
                    consent.proof_hash,
                    consent.merkle_path,
                    consent.merkle_root,
                )
                base_result["on_chain_verified"] = on_chain_verified
            else:
                # No merkle data available — can't do proof verification
                # but the TX itself was checked above
                base_result["on_chain_verified"] = None
                
        except Exception as e:
            logger.warning(f"Blockchain verification failed for {consent_id}: {e}")
            base_result["on_chain_verified"] = None
            base_result["verification_error"] = str(e)
        
        return base_result
    
    async def verify_dataset(
        self,
        user_ids: List[str],
        required_purposes: List[str],
        required_data_types: List[str],
        company_id: str
    ) -> Dict[str, Any]:
        """
        Verify consent coverage for a dataset.
        
        Args:
            user_ids: List of user IDs in the dataset
            required_purposes: List of purposes requiring consent
            required_data_types: List of data types requiring consent
            company_id: Company ID
            
        Returns:
            Dict: Verification results for the dataset
        """
        results = {
            "total_records": len(user_ids),
            "verified_count": 0,
            "missing_consent_count": 0,
            "revoked_count": 0,
            "expired_count": 0,
            "pending_anchor_count": 0,
            "details_by_user": {},
            "verified_at": datetime.now(timezone.utc).isoformat()
        }
        
        for user_id in user_ids:
            user_id_hash = self._hash_user_id(user_id, company_id)
            
            # Find valid consents for this user
            result = self.supabase.table("consent_records") \
                .select("*") \
                .eq("user_id_hash", user_id_hash) \
                .eq("company_id", company_id) \
                .eq("revoked", False) \
                .execute()
            
            user_result = {
                "has_valid_consent": False,
                "status": "missing",
                "purposes_covered": [],
                "data_types_covered": [],
                "consents": []
            }
            
            if result.data:
                # Convert to ConsentRecord objects
                consents = [ConsentRecord.from_dict(item) for item in result.data]
                
                # Check each consent for coverage
                valid_consents = []
                all_purposes_covered = set()
                all_data_types_covered = set()
                
                for consent in consents:
                    # Skip expired consents
                    if consent.expires_at and consent.expires_at < datetime.now(timezone.utc):
                        continue
                    
                    # Add purposes and data types covered by this consent
                    for purpose in consent.purposes:
                        all_purposes_covered.add(purpose)
                    
                    for data_type in consent.data_types:
                        all_data_types_covered.add(data_type)
                    
                    # Track the consent
                    valid_consents.append({
                        "consent_id": consent.consent_id,
                        "status": consent.status,
                        "purposes": consent.purposes,
                        "data_types": consent.data_types,
                        "created_at": consent.created_at.isoformat(),
                        "anchored_at": consent.anchored_at.isoformat() if consent.anchored_at else None,
                        "expires_at": consent.expires_at.isoformat() if consent.expires_at else None,
                        "blockchain_tx_id": consent.blockchain_tx_id
                    })
                
                # Check if required purposes and data types are covered
                missing_purposes = [p for p in required_purposes if p not in all_purposes_covered]
                missing_data_types = [dt for dt in required_data_types if dt not in all_data_types_covered]
                
                if not missing_purposes and not missing_data_types:
                    user_result["has_valid_consent"] = True
                    user_result["status"] = "verified"
                    results["verified_count"] += 1
                else:
                    user_result["status"] = "incomplete"
                    results["missing_consent_count"] += 1
                
                user_result["purposes_covered"] = list(all_purposes_covered)
                user_result["data_types_covered"] = list(all_data_types_covered)
                user_result["missing_purposes"] = missing_purposes
                user_result["missing_data_types"] = missing_data_types
                user_result["consents"] = valid_consents
            else:
                results["missing_consent_count"] += 1
            
            results["details_by_user"][user_id] = user_result
        
        return results
    
    async def _get_policy(self, policy_id: str, company_id: str) -> Optional[Dict[str, Any]]:
        """Get a policy by ID and company ID"""
        # Demo mode: return mock policy
        if self.demo_mode:
            logger.info(f"Demo mode: returning mock policy for {policy_id}")
            return {
                "id": policy_id,
                "company_id": company_id,
                "name": "Demo Policy",
                "version": "1.0",
                "available_purposes": ["ml_training", "analytics", "product_improvement"],
                "available_data_types": ["chat_messages", "user_profile", "usage_data"],
                "retention_periods": ["1_year", "2_years"],
                    "created_at": datetime.now(timezone.utc).isoformat(),
                "is_active": True
            }

        result = self.supabase.table("consent_policies") \
            .select("*") \
            .eq("id", policy_id) \
            .eq("company_id", company_id) \
            .execute()

        if not result.data:
            return None

        return result.data[0]
    
    def _hash_user_id(self, user_id: str, company_id: str) -> str:
        """Hash a user ID with company ID as salt for privacy"""
        hash_obj = hashlib.sha256(f"{user_id}{company_id}".encode())
        return hash_obj.hexdigest()
    
    def _calculate_expiry_date(self, retention_period: Optional[str]) -> Optional[datetime]:
        """Calculate expiry date based on retention period"""
        if not retention_period or retention_period == "indefinite":
            return None
        
        now = datetime.now(timezone.utc)
        
        if retention_period == "30_days":
            return now + timedelta(days=30)
        elif retention_period == "90_days":
            return now + timedelta(days=90)
        elif retention_period == "1_year":
            return now + timedelta(days=365)
        elif retention_period == "2_years":
            return now + timedelta(days=365 * 2)
        elif retention_period == "5_years":
            return now + timedelta(days=365 * 5)
        
        return None
    
    async def _check_batch_anchoring(self) -> None:
        """Check if batch anchoring should be triggered"""
        # Use a lock to prevent multiple anchoring processes
        if self.batch_anchoring_lock.locked():
            return
        
        # If we have pending consents, anchor them
        if self.pending_consents:
            async with self.batch_anchoring_lock:
                # Copy the current pending consents and clear the list
                # This allows new consents to be added while we process the current batch
                current_batch = self.pending_consents.copy()
                self.pending_consents = []
                
                await self._anchor_batch(current_batch)
    
    async def _anchor_batch(self, consents: List[ConsentRecord]) -> None:
        """
        Anchor a batch of consents to blockchain.
        
        Args:
            consents: List of consent records to anchor
        """
        if not consents:
            return
        
        # Extract proof hashes - filter out any None values
        hashes = [consent.proof_hash for consent in consents if consent.proof_hash]
        
        # Generate a Merkle tree
        merkle_root = self.merkle_tree.build_tree(hashes)
        if not merkle_root:
            logger.error("Failed to build Merkle tree")
            return
        
        try:
            # Anchor to blockchain
            anchor_result = await self.blockchain_service.anchor_batch([merkle_root])
            
            # Update all consents with anchoring info
            for consent in consents:
                # Skip consents without proof hash
                if not consent.proof_hash:
                    continue
                    
                # Generate Merkle proof for this consent
                proof = self.merkle_tree.get_proof(consent.proof_hash)
                serialized_proof = self.merkle_tree.serialize_proof(proof)
                
                # Update consent record
                update_data = {
                    "status": "anchored",
                    "blockchain_tx_id": anchor_result["tx_id"],
                    "merkle_path": serialized_proof,
                            "anchored_at": datetime.now(timezone.utc).isoformat()
                }
                
                self.supabase.table("consent_records") \
                    .update(update_data) \
                    .eq("consent_id", consent.consent_id) \
                    .execute()
        
        except Exception as e:
            logger.error("Error anchoring batch to blockchain: {e}")
            # In production, you would implement retry logic here
    
    async def _simulate_revocation_anchoring(self, consent_id: str, revocation_hash: str) -> None:
        """Simulate anchoring a revocation to blockchain"""
        # In production, this would actually anchor to blockchain
        # Here we just wait to simulate network delay
        await asyncio.sleep(1.0)

        # Update the consent record with the revocation info
        update_data = {
            "revocation_blockchain_tx_id": f"simulated_tx_{uuid.uuid4()}"
        }

        self.supabase.table("consent_records") \
            .update(update_data) \
            .eq("consent_id", consent_id) \
            .execute()

    async def get_consent_by_asset(
        self,
        asset_id: str,
        company_id: str,
        include_revoked: bool = False,
    ) -> Optional[ConsentRecord]:
        """
        Get consent record by asset ID.

        Args:
            asset_id: The unique asset identifier
            company_id: Company ID
            include_revoked: Whether to include revoked consents

        Returns:
            ConsentRecord if found, None otherwise
        """
        if self.demo_mode:
            logger.info(f"Demo mode: searching for consent with asset_id {asset_id}")
            return None

        query = (
            self.supabase.table("consent_records")
            .select("*")
            .eq("company_id", company_id)
            .eq("asset_id", asset_id)
        )

        if not include_revoked:
            query = query.eq("revoked", False)

        result = query.limit(1).execute()

        if not result.data:
            return None

        return ConsentRecord.from_dict(result.data[0])

    async def get_consent_by_content_hash(
        self,
        content_hash: str,
        company_id: str,
        include_revoked: bool = False,
    ) -> Optional[ConsentRecord]:
        """
        Get consent record by content hash.

        Args:
            content_hash: SHA-256 hash of the content
            company_id: Company ID
            include_revoked: Whether to include revoked consents

        Returns:
            ConsentRecord if found, None otherwise
        """
        if self.demo_mode:
            logger.info(f"Demo mode: searching for consent with content_hash {content_hash}")
            return None

        query = (
            self.supabase.table("consent_records")
            .select("*")
            .eq("company_id", company_id)
            .eq("content_hash", content_hash)
        )

        if not include_revoked:
            query = query.eq("revoked", False)

        result = query.limit(1).execute()

        if not result.data:
            return None

        return ConsentRecord.from_dict(result.data[0])

    async def list_consents_by_domain(
        self,
        source_domain: str,
        company_id: str,
        include_revoked: bool = False,
        limit: int = 100,
    ) -> List[ConsentRecord]:
        """
        List consent records by source domain.

        Args:
            source_domain: Domain to filter by
            company_id: Company ID
            include_revoked: Whether to include revoked consents
            limit: Maximum records to return

        Returns:
            List of matching ConsentRecords
        """
        if self.demo_mode:
            logger.info(f"Demo mode: searching for consents with source_domain {source_domain}")
            return []

        query = (
            self.supabase.table("consent_records")
            .select("*")
            .eq("company_id", company_id)
            .eq("source_domain", source_domain.lower())
        )

        if not include_revoked:
            query = query.eq("revoked", False)

        result = query.limit(limit).execute()

        if not result.data:
            return []

        return [ConsentRecord.from_dict(item) for item in result.data]

    async def verify_asset_consent(
        self,
        asset_id: str,
        required_purposes: List[str],
        required_data_types: List[str],
        company_id: str,
    ) -> Dict[str, Any]:
        """
        Verify consent exists for a specific asset.

        Args:
            asset_id: The asset to verify consent for
            required_purposes: Required purposes
            required_data_types: Required data types
            company_id: Company ID

        Returns:
            Dict with verification results
        """
        consent = await self.get_consent_by_asset(asset_id, company_id)

        if not consent:
            return {
                "verified": False,
                "asset_id": asset_id,
                "reason": "no_consent_found",
            }

        # Check if consent is expired
        if consent.expires_at and consent.expires_at < datetime.now(timezone.utc):
            return {
                "verified": False,
                "asset_id": asset_id,
                "consent_id": consent.consent_id,
                "reason": "consent_expired",
                "expired_at": consent.expires_at.isoformat(),
            }

        # Check if required purposes are covered
        missing_purposes = [p for p in required_purposes if p not in consent.purposes]
        missing_data_types = [dt for dt in required_data_types if dt not in consent.data_types]

        if missing_purposes or missing_data_types:
            return {
                "verified": False,
                "asset_id": asset_id,
                "consent_id": consent.consent_id,
                "reason": "insufficient_consent",
                "missing_purposes": missing_purposes,
                "missing_data_types": missing_data_types,
            }

        return {
            "verified": True,
            "asset_id": asset_id,
            "consent_id": consent.consent_id,
            "status": consent.status,
            "purposes": consent.purposes,
            "data_types": consent.data_types,
            "blockchain_tx_id": consent.blockchain_tx_id,
            "content_hash": consent.content_hash,
            "source_url": consent.source_url,
        }

    async def batch_verify_assets(
        self,
        asset_ids: List[str],
        required_purposes: List[str],
        required_data_types: List[str],
        company_id: str,
    ) -> Dict[str, Any]:
        """
        Verify consent for multiple assets.

        Args:
            asset_ids: List of asset IDs to verify
            required_purposes: Required purposes
            required_data_types: Required data types
            company_id: Company ID

        Returns:
            Dict with batch verification results
        """
        results = {
            "total": len(asset_ids),
            "verified_count": 0,
            "failed_count": 0,
            "verified_assets": [],
            "failed_assets": [],
            "details": {},
        }

        for asset_id in asset_ids:
            verification = await self.verify_asset_consent(
                asset_id=asset_id,
                required_purposes=required_purposes,
                required_data_types=required_data_types,
                company_id=company_id,
            )

            results["details"][asset_id] = verification

            if verification["verified"]:
                results["verified_count"] += 1
                results["verified_assets"].append(asset_id)
            else:
                results["failed_count"] += 1
                results["failed_assets"].append(asset_id)

        return results