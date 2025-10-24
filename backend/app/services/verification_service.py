"""
Verification service for dataset consent coverage.
This module handles verification of consent coverage for datasets.
"""
from typing import List, Dict, Any, Optional, Set, Union
import logging
from uuid import UUID
from datetime import datetime, timezone
import hashlib

from app.models.consent import ConsentRecord

logger = logging.getLogger(__name__)

class VerificationService:
    """
    Service class for verifying dataset consent coverage.
    """
    
    def __init__(self, db_session=None):
        """
        Initialize the verification service.
        
        Args:
            db_session: Database session for queries
        """
        self.db_session = db_session
    
    def _hash_user_id(self, user_id: str, company_id: str) -> str:
        """
        Hash a user ID with company ID as salt for privacy.
        
        Args:
            user_id: Plain text user ID
            company_id: Company ID to use as salt
            
        Returns:
            str: SHA-256 hex hash of user_id + company_id
        """
        hash_input = f"{user_id}{company_id}"
        return hashlib.sha256(hash_input.encode()).hexdigest()
    
    async def verify_dataset(
        self,
        user_ids: List[str],
        required_purposes: List[str],
        required_data_types: List[str],
        company_id: Union[str, UUID],
        consider_revoked: bool = True
    ) -> Dict[str, Any]:
        """
        Verify consent coverage for a dataset of user IDs.
        
        Args:
            user_ids: List of user IDs in the dataset
            required_purposes: List of purposes that require consent
            required_data_types: List of data types that require consent
            company_id: ID of the company performing verification
            consider_revoked: Whether to consider revoked consents as invalid
            
        Returns:
            Dict: Verification result with coverage statistics
        """
        if not user_ids:
            return {
                "success": True,
                "total_records": 0,
                "coverage_percentage": 100.0,
                "compliant": True,
                "compliance_score": "A+",
                "details": {
                    "with_consent": 0,
                    "without_consent": 0,
                    "revoked": 0,
                    "by_purpose": {},
                    "by_data_type": {}
                },
                "verified_at": datetime.now(timezone.utc).isoformat()
            }
        
        if not self.db_session:
            logger.error("No database session available for verification")
            return {"success": False, "error": "No database session available"}
        
        try:
            # Hash user IDs for lookup
            hashed_user_ids = [self._hash_user_id(user_id, str(company_id)) for user_id in user_ids]
            
            # Query consents for these user IDs
            # This assumes we have a database model and session
            query = self.db_session.query(ConsentRecord)
            query = query.filter(ConsentRecord.user_id_hash.in_(hashed_user_ids))
            query = query.filter(ConsentRecord.company_id == company_id)
            
            if consider_revoked:
                query = query.filter(ConsentRecord.revoked == False)
            
            consents = query.all()
            
            # Create a mapping of user_id_hash to their consents
            user_consents: Dict[str, List[ConsentRecord]] = {}
            for consent in consents:
                if consent.user_id_hash not in user_consents:
                    user_consents[consent.user_id_hash] = []
                user_consents[consent.user_id_hash].append(consent)
            
            # Track statistics
            total_users = len(user_ids)
            users_with_consent = 0
            users_without_consent = 0
            revoked_consents = 0
            
            # Purpose and data type coverage
            purpose_coverage: Dict[str, int] = {purpose: 0 for purpose in required_purposes}
            datatype_coverage: Dict[str, int] = {data_type: 0 for data_type in required_data_types}
            
            # Check each user's consent status
            for i, user_id in enumerate(user_ids):
                user_id_hash = hashed_user_ids[i]
                
                # No consent found for this user
                if user_id_hash not in user_consents:
                    users_without_consent += 1
                    continue
                
                user_consent_records = user_consents[user_id_hash]
                
                # Check if any consent is revoked
                if consider_revoked and any(c.revoked for c in user_consent_records):
                    revoked_consents += 1
                
                # Check coverage for required purposes and data types
                has_all_required = True
                
                # Track which purposes and data types are covered
                covered_purposes: Set[str] = set()
                covered_data_types: Set[str] = set()
                
                for consent in user_consent_records:
                    # Only consider anchored consents
                    if consent.status != "anchored":
                        continue
                        
                    # Only consider non-revoked consents if specified
                    if consider_revoked and consent.revoked:
                        continue
                    
                    # Add all consented purposes and data types
                    for purpose in consent.purposes:
                        if purpose in required_purposes:
                            covered_purposes.add(purpose)
                    
                    for data_type in consent.data_types:
                        if data_type in required_data_types:
                            covered_data_types.add(data_type)
                
                # Check if all required purposes and data types are covered
                if (set(required_purposes).issubset(covered_purposes) and 
                    set(required_data_types).issubset(covered_data_types)):
                    users_with_consent += 1
                else:
                    users_without_consent += 1
                
                # Update purpose coverage stats
                for purpose in covered_purposes:
                    if purpose in purpose_coverage:
                        purpose_coverage[purpose] += 1
                
                # Update data type coverage stats
                for data_type in covered_data_types:
                    if data_type in datatype_coverage:
                        datatype_coverage[data_type] += 1
            
            # Calculate coverage percentage
            coverage_percentage = (users_with_consent / total_users) * 100 if total_users > 0 else 0
            
            # Calculate compliance score
            compliance_score = "F"
            if coverage_percentage >= 99:
                compliance_score = "A+"
            elif coverage_percentage >= 95:
                compliance_score = "A"
            elif coverage_percentage >= 90:
                compliance_score = "B+"
            elif coverage_percentage >= 85:
                compliance_score = "B"
            elif coverage_percentage >= 80:
                compliance_score = "C+"
            elif coverage_percentage >= 75:
                compliance_score = "C"
            elif coverage_percentage >= 70:
                compliance_score = "D+"
            elif coverage_percentage >= 65:
                compliance_score = "D"
            
            # Determine compliance status (configurable threshold, using 95% here)
            compliant = coverage_percentage >= 95
            
            # Format purpose and data type coverage as percentages
            purpose_percentage = {
                purpose: (count / total_users) * 100
                for purpose, count in purpose_coverage.items()
            }
            
            datatype_percentage = {
                data_type: (count / total_users) * 100
                for data_type, count in datatype_coverage.items()
            }
            
            # Prepare result
            result = {
                "success": True,
                "total_records": total_users,
                "coverage_percentage": round(coverage_percentage, 2),
                "compliant": compliant,
                "compliance_score": compliance_score,
                "details": {
                    "with_consent": users_with_consent,
                    "without_consent": users_without_consent,
                    "revoked": revoked_consents,
                    "by_purpose": {
                        purpose: {
                            "count": count,
                            "percentage": round(purpose_percentage[purpose], 2)
                        }
                        for purpose, count in purpose_coverage.items()
                    },
                    "by_data_type": {
                        data_type: {
                            "count": count,
                            "percentage": round(datatype_percentage[data_type], 2)
                        }
                        for data_type, count in datatype_coverage.items()
                    }
                },
                "verified_at": datetime.now(timezone.utc).isoformat()
            }
            
            return result
            
        except Exception as e:
            logger.error(f"Error verifying dataset: {str(e)}")
            return {"success": False, "error": str(e)}
    
    async def verify_single_consent(self, consent_id: Union[str, UUID]) -> Dict[str, Any]:
        """
        Verify a single consent record and its blockchain proof.
        
        Args:
            consent_id: ID of the consent to verify
            
        Returns:
            Dict: Verification result with consent details and proof status
        """
        if not self.db_session:
            logger.error("No database session available for verification")
            return {"success": False, "error": "No database session available"}
        
        try:
            # Query the consent record
            query = self.db_session.query(ConsentRecord)
            query = query.filter(ConsentRecord.consent_id == consent_id)
            consent = query.first()
            
            if not consent:
                return {
                    "success": False,
                    "error": f"Consent record not found: {consent_id}"
                }
            
            # Check if consent is anchored
            if consent.status != "anchored":
                return {
                    "valid": False,
                    "consent_id": str(consent.consent_id),
                    "status": consent.status,
                    "error": "Consent not anchored to blockchain yet",
                    "blockchain_tx_id": None,
                    "anchored_at": None,
                    "revoked": consent.revoked,
                    "verified_at": datetime.now(timezone.utc).isoformat()
                }
            
            # Verify blockchain proof (simplified for now)
            # In a real implementation, this would verify the Merkle proof with the blockchain
            blockchain_verified = bool(consent.blockchain_tx_id)
            
            return {
                "valid": blockchain_verified and not consent.revoked,
                "consent_id": str(consent.consent_id),
                "status": consent.status,
                "blockchain_tx_id": consent.blockchain_tx_id,
                "anchored_at": consent.anchored_at.isoformat() if consent.anchored_at else None,
                "purposes": consent.purposes,
                "data_types": consent.data_types,
                "policy_id": str(consent.policy_id),
                "policy_version": consent.policy_version,
                "revoked": consent.revoked,
                "revoked_at": consent.revoked_at.isoformat() if consent.revoked_at else None,
                "revocation_reason": consent.revocation_reason,
                "verified_at": datetime.now(timezone.utc).isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error verifying consent {consent_id}: {str(e)}")
            return {"success": False, "error": str(e)}