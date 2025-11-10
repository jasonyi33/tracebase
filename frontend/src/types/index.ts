export const ConsentPurpose = {
  ML_TRAINING: 'ml_training',
  ANALYTICS: 'analytics',
  PRODUCT_IMPROVEMENT: 'product_improvement',
  MARKETING: 'marketing',
  RESEARCH: 'research',
  DATA_SHARING: 'data_sharing',
} as const;

export type ConsentPurpose = typeof ConsentPurpose[keyof typeof ConsentPurpose];

export const DataType = {
  CHAT_MESSAGES: 'chat_messages',
  USER_PROFILE: 'user_profile',
  BEHAVIORAL_DATA: 'behavioral_data',
  USAGE_STATISTICS: 'usage_statistics',
  USAGE_DATA: 'usage_data',
  GENERATED_CONTENT: 'generated_content',
  VOICE_RECORDINGS: 'voice_recordings',
  LOCATION_DATA: 'location_data',
} as const;

export type DataType = typeof DataType[keyof typeof DataType];

export const RetentionPeriod = {
  THIRTY_DAYS: '30_days',
  NINETY_DAYS: '90_days',
  ONE_YEAR: '1_year',
  TWO_YEARS: '2_years',
  FIVE_YEARS: '5_years',
  INDEFINITE: 'indefinite',
} as const;

export type RetentionPeriod = typeof RetentionPeriod[keyof typeof RetentionPeriod];

// regulation types
export const RegulationType = {
  GDPR: 'GDPR',
  CCPA: 'CCPA',
  CPRA: 'CPRA',
  LGPD: 'LGPD',
  PIPEDA: 'PIPEDA',
  UNSPECIFIED: 'UNSPECIFIED',
} as const;

export type RegulationType = typeof RegulationType[keyof typeof RegulationType];

// GDPR metadata
export interface GDPRMetadata {
  legal_basis: 'consent' | 'contract' | 'legal_obligation' | 'vital_interests' | 'public_task' | 'legitimate_interests';
  dpo_contact?: string;
  data_retention_policy?: string;
  right_to_erasure: boolean;
  right_to_portability: boolean;
  automated_decision_making: boolean;
  profiling_enabled: boolean;
  third_country_transfer?: string;
}

// CCPA/CPRA metadata
export interface CCPAMetadata {
  do_not_sell_link: string;
  opt_out_link: string;
  data_sale_disclosure: string;
  third_party_categories: string[];
  financial_incentive_terms?: string;
  verified_request_process: string;
  sensitive_personal_info_notice?: string;
}

// LGPD metadata
export interface LGPDMetadata {
  legal_basis: 'consent' | 'legal_obligation' | 'public_interest' | 'research' | 'contract' | 'judicial_process' | 'health_protection' | 'credit_protection' | 'legitimate_interests';
  data_protection_officer: string;
  international_transfer_mechanism?: string;
  security_measures: string;
  incident_response_plan?: string;
  data_subject_rights_info: string;
}

// PIPEDA metadata
export interface PIPEDAMetadata {
  consent_type: 'express_consent' | 'implied_consent';
  purpose_limitation: string;
  accuracy_measures: string;
  safeguards: string;
  openness_statement: string;
  individual_access_process: string;
  challenging_compliance: string;
}

export const ConsentStatus = {
  PENDING_ANCHOR: 'pending_anchor',
  ANCHORED: 'anchored',
  REVOKED: 'revoked',
  EXPIRED: 'expired',
} as const;

export type ConsentStatus = typeof ConsentStatus[keyof typeof ConsentStatus];

// Multi-regulation types
export const RegulationType = {
  GDPR: 'GDPR',
  CCPA: 'CCPA',
  LGPD: 'LGPD',
  PIPEDA: 'PIPEDA',
  UNSPECIFIED: 'UNSPECIFIED',
} as const;

export type RegulationType = typeof RegulationType[keyof typeof RegulationType];

export interface ConsentRecord {
  consent_id: string;
  user_id: string;
  user_id_hash: string;
  company_id: string;
  policy_id: string;
  policy_version: string;
  purposes: ConsentPurpose[];
  data_types: DataType[];
  retention_period: RetentionPeriod;
  status: ConsentStatus;
  proof_hash: string;
  blockchain_tx_id: string | null;
  merkle_path: string[] | null;
  created_at: string;
  anchored_at: string | null;
  revoked: boolean;
  revoked_at: string | null;
  revocation_reason: string | null;
  expires_at: string | null;

  // Multi-regulation fields
  regulation_context?: string[];
  user_jurisdiction?: string;
  consent_mechanism?: string;
  granular_permissions?: Record<string, any>;
  consent_evidence?: Record<string, any>;
}

export interface ConsentPolicy {
  id: string;
  company_id: string;
  name: string;
  description: string;
  version: string;
  available_purposes: ConsentPurpose[];
  available_data_types: DataType[];
  retention_periods: RetentionPeriod[];
  
  // regulation fields
  regulation_type?: RegulationType;
  jurisdictions?: string[];
  legal_basis?: string;
  privacy_contact?: string;
  
  // regulation-specific metadata
  gdpr_metadata?: GDPRMetadata;
  ccpa_metadata?: CCPAMetadata;
  lgpd_metadata?: LGPDMetadata;
  pipeda_metadata?: PIPEDAMetadata;
  
  created_at: string;
  updated_at: string;
  is_active: boolean;

  // Multi-regulation fields
  regulation_type?: RegulationType;
  legal_basis?: string;
  is_sensitive_data?: boolean;
  minimum_consent_age?: number;
  user_rights?: string[];
  applicable_jurisdictions?: string[];
  privacy_notice_url?: string;
  privacy_contact_email?: string;
  effective_date?: string;
  last_reviewed_date?: string;

  // Regulation-specific metadata
  gdpr_metadata?: GDPRMetadata;
  ccpa_metadata?: CCPAMetadata;
  lgpd_metadata?: LGPDMetadata;
  pipeda_metadata?: PIPEDAMetadata;
  compliance_metadata?: Record<string, any>;
}

// GDPR-specific metadata
export interface GDPRMetadata {
  special_category_data?: {
    is_special_category: boolean;
    categories?: string[];
    safeguards?: string;
  };
  dpo_contact?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  cross_border_transfers?: {
    enabled: boolean;
    mechanism?: string;
    destination_countries?: string[];
    safeguards?: string;
  };
  legitimate_interest_assessment?: {
    necessity?: string;
    balancing_test?: string;
    data_subject_interests?: string;
  };
  automated_decision_making?: {
    exists: boolean;
    logic?: string;
    significance?: string;
    safeguards?: string;
  };
}

// CCPA-specific metadata
export interface CCPAMetadata {
  personal_info_categories?: string[];
  business_purposes?: string[];
  sale_of_personal_info?: {
    is_sold: boolean;
    categories_sold?: string[];
    third_parties?: string[];
  };
  sharing_for_ads?: {
    is_shared: boolean;
    categories_shared?: string[];
  };
  do_not_sell_mechanism?: {
    webpage_url?: string;
    toll_free_number?: string;
  };
  gpc_honored?: boolean;
  service_providers?: Array<{
    name: string;
    purpose: string;
  }>;
}

// LGPD-specific metadata
export interface LGPDMetadata {
  sensitive_data_categories?: string[];
  data_protection_officer?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  international_transfers?: {
    countries?: string[];
    adequacy_decision?: boolean;
    safeguards?: string;
  };
  children_data?: {
    collects_children_data: boolean;
    parental_consent_mechanism?: string;
  };
  anpd_registration?: {
    is_registered: boolean;
    registration_number?: string;
  };
}

// PIPEDA-specific metadata
export interface PIPEDAMetadata {
  consent_type?: {
    type: 'express' | 'implied' | 'opt_out';
    mechanism?: string;
  };
  accountability?: {
    responsible_person?: string;
    contact_email?: string;
    policies_url?: string;
  };
  reasonable_purposes?: {
    reasonableness_justification?: string;
    identified_purposes?: string[];
  };
  third_party_disclosure?: {
    disclosed_to_third_parties: boolean;
    third_parties?: Array<{
      name: string;
      purpose: string;
    }>;
  };
  safeguards?: {
    security_measures?: string;
    retention_policy?: string;
  };
}

// geolocation response
export interface GeolocationResponse {
  success: boolean;
  country_code?: string;
  country_name?: string;
  region?: string;
  region_code?: string;
  city?: string;
  suggested_regulation: RegulationType;
  applicable_regulations?: RegulationType[];
  regulation_info?: RegulationInfo;
  error?: string;
}

// regulation info
export interface RegulationInfo {
  name: string;
  abbreviation: string;
  jurisdictions: string[];
  jurisdiction_name: string;
  color: string;
  emoji: string;
  effective_date?: string;
  url?: string;
}

export interface ApiKey {
  id: string;
  company_id: string;
  name: string;
  key_prefix: string;
  key_hash: string;
  type: 'publishable' | 'secret';
  environment: 'test' | 'live';
  created_at: string;
  last_used_at: string | null;
  revoked: boolean;
  revoked_at: string | null;
}

export interface ApiKeyCreationResponse extends ApiKey {
  key: string; // full secret key only returned on creation
}

export interface VerificationRecord {
  id: string;
  consent_id: string;
  verified_at: string;
  verification_method: 'merkle_proof' | 'direct';
  verification_result: boolean;
  verifier_ip: string | null;
  verification_token: string | null;
}

export interface Company {
  id: string;
  name: string;
  email: string;
  domain: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  company_id: string;
  role: 'admin' | 'member';
}

// API request and response types
export interface CreateConsentRequest {
  user_id: string;
  policy_id: string;
  purposes: ConsentPurpose[];
  data_types: DataType[];
  retention_period?: RetentionPeriod;
  metadata?: Record<string, unknown>;
}

export interface CreateConsentResponse {
  consent_id: string;
  proof_url: string;
  timestamp: string;
  status: ConsentStatus;
}

export interface RevokeConsentRequest {
  reason?: string;
}

export interface AnalyticsData {
  totalConsents: number;
  activeConsents: number;
  revokedConsents: number;
  revocationRate: number;
  consentsByPurpose: Record<ConsentPurpose, number>;
  consentsByDataType: Record<DataType, number>;
  anchoringStatus: {
    pending: number;
    anchored: number;
  };
  last30DaysConsents: number;
}
