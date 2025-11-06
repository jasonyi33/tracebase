"""
regulation validator service for multi-regulation policy compliance

validates that policies meet regulatory requirements for GDPR, CCPA/CPRA, LGPD, and PIPEDA.
ensures required metadata fields are present and properly formatted based on regulation type.
"""

from typing import List, Dict, Any, Optional
from pydantic import ValidationError

from app.schemas.policy import (
    RegulationType,
    GDPRMetadata,
    CCPAMetadata,
    LGPDMetadata,
    PIPEDAMetadata,
    PolicyCreate,
    PolicyUpdate
)


class RegulationValidationError(Exception):
    """raised when regulation-specific validation fails"""
    def __init__(self, errors: List[str]):
        self.errors = errors
        super().__init__(f"regulation validation failed: {', '.join(errors)}")


class RegulationValidator:
    """validates policies against regulation-specific requirements"""
    
    @staticmethod
    def validate_gdpr_policy(metadata: Optional[GDPRMetadata]) -> List[str]:
        """
        validate GDPR policy requirements
        
        GDPR requirements:
        - legal_basis must be specified
        - dpo_contact required (Article 37)
        - if legal_basis is legitimate_interests, legitimate_interest_assessment required
        - if automated_decision_making is true, profiling_enabled must be disclosed
        - if third_country_transfer exists, mechanism must be specified
        """
        errors = []
        
        if not metadata:
            errors.append("gdpr_metadata is required for GDPR policies")
            return errors
        
        # legal basis is required (enforced by pydantic schema)
        if not metadata.legal_basis:
            errors.append("legal_basis is required for GDPR compliance")
        
        # dpo contact required for gdpr (article 37)
        if not metadata.dpo_contact:
            errors.append("dpo_contact is required for GDPR compliance")
        
        # legitimate interests requires assessment (article 6)
        if metadata.legal_basis == "legitimate_interests":
            # in real implementation would check for legitimate_interest_assessment field
            # but schema doesn't have it, so check data_retention_policy as proxy
            if not metadata.data_retention_policy or "legitimate" not in metadata.data_retention_policy.lower():
                errors.append("legitimate_interest_assessment required when legal basis is legitimate interests")
        
        # automated decision making disclosure
        if metadata.automated_decision_making and metadata.profiling_enabled:
            # both enabled - needs explicit user consent
            if metadata.legal_basis != "consent":
                errors.append("automated decision making with profiling requires explicit consent")
        
        # third country transfer validation
        if metadata.third_country_transfer:
            valid_mechanisms = [
                "standard_contractual_clauses",
                "adequacy_decision",
                "binding_corporate_rules",
                "explicit_consent"
            ]
            if metadata.third_country_transfer not in valid_mechanisms:
                errors.append(f"invalid third_country_transfer mechanism: {metadata.third_country_transfer}")
        
        return errors
    
    @staticmethod
    def validate_ccpa_policy(metadata: Optional[CCPAMetadata]) -> List[str]:
        """
        validate CCPA/CPRA policy requirements
        
        CCPA requirements:
        - do_not_sell_link must be valid URL
        - opt_out_link must be valid URL
        - data_sale_disclosure must describe sales practices
        - verified_request_process must be documented
        - legal basis must be ccpa-compatible (notice_and_opportunity, not consent)
        """
        errors = []
        
        if not metadata:
            errors.append("ccpa_metadata is required for CCPA/CPRA policies")
            return errors
        
        # required links are validated by pydantic HttpUrl type
        # but we check they're not None
        if not metadata.do_not_sell_link:
            errors.append("do_not_sell_link is required for CCPA compliance")
        
        if not metadata.opt_out_link:
            errors.append("opt_out_link is required for CCPA compliance")
        
        # data sale disclosure validation
        if not metadata.data_sale_disclosure or len(metadata.data_sale_disclosure) < 50:
            errors.append("data_sale_disclosure must be detailed (minimum 50 characters)")
        
        # verified request process
        if not metadata.verified_request_process or len(metadata.verified_request_process) < 30:
            errors.append("verified_request_process must be documented (minimum 30 characters)")
        
        # third party categories validation
        if metadata.data_sale_disclosure and "sell" in metadata.data_sale_disclosure.lower():
            if not metadata.third_party_categories:
                errors.append("third_party_categories required when disclosing data sales")
        
        return errors
    
    @staticmethod
    def validate_lgpd_policy(metadata: Optional[LGPDMetadata]) -> List[str]:
        """
        validate LGPD policy requirements
        
        LGPD requirements:
        - legal_basis must be specified
        - data_protection_officer contact required
        - security_measures must be documented
        - data_subject_rights_info must be provided
        """
        errors = []
        
        if not metadata:
            errors.append("lgpd_metadata is required for LGPD policies")
            return errors
        
        # legal basis required (enforced by schema)
        if not metadata.legal_basis:
            errors.append("legal_basis is required for LGPD compliance")
        
        # data protection officer required
        if not metadata.data_protection_officer:
            errors.append("data_protection_officer contact is required for LGPD")
        elif "@" not in metadata.data_protection_officer:
            errors.append("data_protection_officer must be valid email address")
        
        # security measures must be documented
        if not metadata.security_measures or len(metadata.security_measures) < 50:
            errors.append("security_measures must be detailed (minimum 50 characters)")
        
        # data subject rights information required
        if not metadata.data_subject_rights_info or len(metadata.data_subject_rights_info) < 50:
            errors.append("data_subject_rights_info must be comprehensive (minimum 50 characters)")
        
        # international transfer validation
        if metadata.international_transfer_mechanism:
            valid_mechanisms = [
                "adequacy_decision",
                "standard_contractual_clauses",
                "specific_safeguards",
                "explicit_consent"
            ]
            if metadata.international_transfer_mechanism not in valid_mechanisms:
                errors.append(f"invalid international_transfer_mechanism: {metadata.international_transfer_mechanism}")
        
        return errors
    
    @staticmethod
    def validate_pipeda_policy(metadata: Optional[PIPEDAMetadata]) -> List[str]:
        """
        validate PIPEDA policy requirements
        
        PIPEDA requirements:
        - consent_type must be specified (express or implied)
        - purpose_limitation must be clear
        - safeguards must be documented
        - individual_access_process must be described
        """
        errors = []
        
        if not metadata:
            errors.append("pipeda_metadata is required for PIPEDA policies")
            return errors
        
        # consent type required (enforced by schema)
        if not metadata.consent_type:
            errors.append("consent_type is required for PIPEDA compliance")
        
        # purpose limitation must be specific
        if not metadata.purpose_limitation or len(metadata.purpose_limitation) < 30:
            errors.append("purpose_limitation must be specific (minimum 30 characters)")
        
        # safeguards documentation
        if not metadata.safeguards or len(metadata.safeguards) < 30:
            errors.append("safeguards must be documented (minimum 30 characters)")
        
        # individual access process
        if not metadata.individual_access_process or len(metadata.individual_access_process) < 30:
            errors.append("individual_access_process must be documented (minimum 30 characters)")
        
        # openness statement required
        if not metadata.openness_statement or len(metadata.openness_statement) < 30:
            errors.append("openness_statement must be provided (minimum 30 characters)")
        
        # challenging compliance process
        if not metadata.challenging_compliance or len(metadata.challenging_compliance) < 30:
            errors.append("challenging_compliance process must be documented (minimum 30 characters)")
        
        return errors
    
    @staticmethod
    def validate_policy(policy: PolicyCreate) -> Dict[str, Any]:
        """
        validate complete policy against regulation-specific requirements
        
        returns:
            dict with is_valid, errors, and warnings
        """
        errors = []
        warnings = []
        
        # validate regulation type is specified
        if policy.regulation_type == RegulationType.UNSPECIFIED:
            warnings.append("regulation_type is UNSPECIFIED - policy may not meet compliance requirements")
        
        # validate jurisdiction alignment
        if policy.jurisdictions:
            regulation_jurisdiction_map = {
                RegulationType.GDPR: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", 
                                     "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", 
                                     "PL", "PT", "RO", "SK", "SI", "ES", "SE", "EU"],  # added EU
                RegulationType.CCPA: ["US"],
                RegulationType.CPRA: ["US"],
                RegulationType.LGPD: ["BR"],
                RegulationType.PIPEDA: ["CA"]
            }
            
            expected_jurisdictions = regulation_jurisdiction_map.get(policy.regulation_type, [])
            if expected_jurisdictions:
                mismatches = [j for j in policy.jurisdictions if j not in expected_jurisdictions]
                if mismatches:
                    warnings.append(f"jurisdictions {mismatches} may not match regulation type {policy.regulation_type}")
        
        # regulation-specific validation
        if policy.regulation_type == RegulationType.GDPR:
            errors.extend(RegulationValidator.validate_gdpr_policy(policy.gdpr_metadata))
        elif policy.regulation_type in [RegulationType.CCPA, RegulationType.CPRA]:
            errors.extend(RegulationValidator.validate_ccpa_policy(policy.ccpa_metadata))
            # ccpa/cpra doesn't use consent model - uses notice_and_opportunity
            if policy.legal_basis == "consent":
                errors.append("CCPA/CPRA uses notice_and_opportunity model, not consent")
        elif policy.regulation_type == RegulationType.LGPD:
            errors.extend(RegulationValidator.validate_lgpd_policy(policy.lgpd_metadata))
        elif policy.regulation_type == RegulationType.PIPEDA:
            errors.extend(RegulationValidator.validate_pipeda_policy(policy.pipeda_metadata))
            # pipeda requires privacy officer contact (accountability principle)
            if not policy.privacy_contact:
                errors.append("privacy_contact (privacy officer) is required for PIPEDA compliance")


        
        # validate privacy contact if provided
        if policy.privacy_contact and "@" not in policy.privacy_contact:
            errors.append("privacy_contact must be valid email address")
        
        # validate legal basis if provided
        if policy.legal_basis:
            valid_legal_bases = [
                "consent", "contract", "legal_obligation", "vital_interests",
                "public_task", "legitimate_interests", "public_interest",
                "research", "judicial_process", "health_protection", "credit_protection",
                "notice_and_opportunity"  # ccpa/cpra legal basis
            ]
            if policy.legal_basis not in valid_legal_bases:
                errors.append(f"invalid legal_basis: {policy.legal_basis}")
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors,
            "warnings": warnings
        }
    
    @staticmethod
    def validate_policy_update(policy: PolicyUpdate) -> Dict[str, Any]:
        """validate policy update against regulation requirements"""
        # for updates, only validate fields that are being changed
        errors = []
        warnings = []
        
        # if regulation_type is being changed, validate new metadata
        if policy.regulation_type:
            if policy.regulation_type == RegulationType.GDPR and policy.gdpr_metadata:
                errors.extend(RegulationValidator.validate_gdpr_policy(policy.gdpr_metadata))
            elif policy.regulation_type in [RegulationType.CCPA, RegulationType.CPRA] and policy.ccpa_metadata:
                errors.extend(RegulationValidator.validate_ccpa_policy(policy.ccpa_metadata))
            elif policy.regulation_type == RegulationType.LGPD and policy.lgpd_metadata:
                errors.extend(RegulationValidator.validate_lgpd_policy(policy.lgpd_metadata))
            elif policy.regulation_type == RegulationType.PIPEDA and policy.pipeda_metadata:
                errors.extend(RegulationValidator.validate_pipeda_policy(policy.pipeda_metadata))
        
        return {
            "is_valid": len(errors) == 0,
            "errors": errors,
            "warnings": warnings
        }


def validate_regulation_compliance(
    regulation_type: RegulationType,
    metadata: Dict[str, Any]
) -> Dict[str, Any]:
    """
    validate regulation-specific metadata for compliance
    
    convenience function for API endpoints
    """
    errors = []
    
    try:
        if regulation_type == RegulationType.GDPR:
            parsed_metadata = GDPRMetadata(**metadata)
            errors = RegulationValidator.validate_gdpr_policy(parsed_metadata)
        elif regulation_type in [RegulationType.CCPA, RegulationType.CPRA]:
            parsed_metadata = CCPAMetadata(**metadata)
            errors = RegulationValidator.validate_ccpa_policy(parsed_metadata)
        elif regulation_type == RegulationType.LGPD:
            parsed_metadata = LGPDMetadata(**metadata)
            errors = RegulationValidator.validate_lgpd_policy(parsed_metadata)
        elif regulation_type == RegulationType.PIPEDA:
            parsed_metadata = PIPEDAMetadata(**metadata)
            errors = RegulationValidator.validate_pipeda_policy(parsed_metadata)
    except ValidationError as e:
        errors = [str(err) for err in e.errors()]
    
    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "warnings": []
    }
