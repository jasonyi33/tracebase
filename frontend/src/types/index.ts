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

export const ConsentStatus = {
  PENDING_ANCHOR: 'pending_anchor',
  ANCHORED: 'anchored',
  REVOKED: 'revoked',
  EXPIRED: 'expired',
} as const;

export type ConsentStatus = typeof ConsentStatus[keyof typeof ConsentStatus];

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
  created_at: string;
  updated_at: string;
  is_active: boolean;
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