export interface ConsentRecord {
  consent_id: string;
  user_id: string;
  user_id_hash: string;
  policy_id: string;
  purposes: string[];
  data_types: string[];
  retention_period: string;
  created_at: string;
  status: 'pending_anchor' | 'anchored' | 'revoked' | 'expired';
  blockchain_tx_id?: string;
  merkle_path?: string[];
  anchored_at?: string;
  revoked: boolean;
  revoked_at?: string;
  revocation_reason?: string;
  expires_at?: string;
}

export interface ConsentPolicy {
  id: string;
  name: string;
  description: string;
  version: string;
  available_purposes: string[];
  available_data_types: string[];
  retention_periods: string[];
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface ConsentVerification {
  id: string;
  consent_id: string;
  verified_at: string;
  verification_method: 'merkle_proof' | 'direct';
  verification_result: boolean;
  verifier_ip?: string;
  verification_token?: string;
}

export interface ConsentRequest {
  user_id: string;
  policy_id: string;
  purposes: string[];
  data_types: string[];
  retention_period?: string;
}

export interface ApiConfig {
  apiKey: string;
  baseUrl?: string;
  offlineQueue?: boolean;
  retries?: number;
  environment?: 'production' | 'test';
}

export interface QueuedConsent extends ConsentRequest {
  timestamp: number;
  id: string;
  lastRetryTimestamp?: number;
}

export interface VerificationRequest {
  consent_id: string;
  verification_method?: 'merkle_proof' | 'direct';
}

export interface VerificationResponse {
  verification_id: string;
  consent_id: string;
  verified_at: string;
  verification_result: boolean;
  verification_method: 'merkle_proof' | 'direct';
  blockchain_tx_id?: string;
  merkle_path?: string[];
}

export interface ConsentResponse {
  consent_id: string;
  proof_url: string;
  timestamp: string;
  status: 'pending_anchor' | 'anchored';
}

export interface RevocationRequest {
  consent_id: string;
  reason?: string;
}

export interface RevocationResponse {
  consent_id: string;
  revoked: boolean;
  revoked_at: string;
  status: 'revoked';
}

export interface TracebaseError {
  code: string;
  message: string;
  context?: Record<string, unknown>;
}

export interface ConsentSelection {
  userId: string;
  policyId: string;
  purposes: string[];
  dataTypes: string[];
  retentionPeriod?: string;
  doNotSell?: boolean;
}