export interface ConsentRecord {
  consent_id: string
  user_id: string
  user_id_hash: string
  policy_id: string
  purposes: string[]
  data_types: string[]
  retention_period: string
  created_at: string
  status: 'pending_anchor' | 'anchored' | 'revoked' | 'expired'
  blockchain_tx_id?: string
  merkle_path?: string[]
  anchored_at?: string
  revoked: boolean
  revoked_at?: string
  revocation_reason?: string
  expires_at?: string
}

export interface ConsentPolicy {
  id: string
  name: string
  description: string
  version: string
  available_purposes: string[]
  available_data_types: string[]
  retention_periods: string[]
  created_at: string
  updated_at: string
  is_active: boolean
}

export interface ConsentVerification {
  id: string
  consent_id: string
  verified_at: string
  verification_method: 'merkle_proof' | 'direct'
  verification_result: boolean
  verifier_ip?: string
  verification_token?: string
}

export interface ConsentRequest {
  user_id: string
  policy_id: string
  purposes: string[]
  data_types: string[]
  retention_period?: string
}

export interface ApiConfig {
  apiKey: string
  baseUrl?: string
  offlineQueue?: boolean
  retries?: number
  environment?: 'production' | 'test'
}

export interface QueuedConsent extends ConsentRequest {
  timestamp: number
  id: string
  lastRetryTimestamp?: number
}

export interface VerificationRequest {
  consent_id: string
  verification_method?: 'merkle_proof' | 'direct'
}

export interface VerificationResponse {
  verification_id: string
  consent_id: string
  verified_at: string
  verification_result: boolean
  verification_method: 'merkle_proof' | 'direct'
  blockchain_tx_id?: string
  merkle_path?: string[]
}

export interface ConsentResponse {
  consent_id: string
  proof_url: string
  timestamp: string
  status: 'pending_anchor' | 'anchored'
}

export interface RevocationRequest {
  consent_id: string
  reason?: string
}

export interface RevocationResponse {
  consent_id: string
  revoked: boolean
  revoked_at: string
  status: 'revoked'
}

export interface TracebaseError {
  code: string
  message: string
  context?: Record<string, unknown>
}

export interface ConsentSelection {
  userId: string
  policyId: string
  purposes: string[]
  dataTypes: string[]
  retentionPeriod?: string
  doNotSell?: boolean
}

/**
 * Asset metadata for per-record provenance tracking.
 * Compatible with C2PA (Content Authenticity Initiative) standards.
 */
export interface AssetMetadata {
  /** Original URL where the data/asset was collected */
  source_url?: string
  /** Unique identifier for the asset this consent covers */
  asset_id?: string
  /** Type of asset (image, text, audio, video, dataset, etc.) */
  asset_type?:
    | 'image'
    | 'text'
    | 'audio'
    | 'video'
    | 'dataset'
    | 'document'
    | 'code'
    | 'other'
  /** SHA-256 hash of the asset content for verification */
  content_hash?: string
  /** Custom metadata fields for the asset */
  custom_metadata?: Record<string, unknown>
}

/**
 * Extended consent request with asset metadata for per-record consent.
 */
export interface AssetConsentRequest extends ConsentRequest {
  /** Asset metadata for provenance tracking */
  asset_metadata: AssetMetadata
}

/**
 * Response from asset consent verification.
 */
export interface AssetVerificationResponse {
  /** Whether the asset has valid consent */
  verified: boolean
  /** The asset ID that was checked */
  asset_id: string
  /** Consent ID if found */
  consent_id?: string
  /** Current consent status */
  status?: 'pending_anchor' | 'anchored' | 'revoked' | 'expired'
  /** Reason for verification failure */
  reason?: string
  /** Purposes covered by the consent */
  purposes?: string[]
  /** Data types covered by the consent */
  data_types?: string[]
  /** Blockchain transaction ID if anchored */
  blockchain_tx_id?: string
  /** Content hash from the consent */
  content_hash?: string
  /** Source URL from the consent */
  source_url?: string
  /** Missing purposes if consent is insufficient */
  missing_purposes?: string[]
  /** Missing data types if consent is insufficient */
  missing_data_types?: string[]
}

/**
 * Request for batch asset verification.
 */
export interface BatchAssetVerificationRequest {
  /** List of asset IDs to verify */
  asset_ids: string[]
  /** Required purposes for verification */
  required_purposes: string[]
  /** Required data types for verification */
  required_data_types: string[]
}

/**
 * Response from batch asset verification.
 */
export interface BatchAssetVerificationResponse {
  /** Total assets checked */
  total: number
  /** Number of assets with valid consent */
  verified_count: number
  /** Number of assets without valid consent */
  failed_count: number
  /** List of verified asset IDs */
  verified_assets: string[]
  /** List of failed asset IDs */
  failed_assets: string[]
  /** Detailed results per asset */
  details: Record<string, AssetVerificationResponse>
}
