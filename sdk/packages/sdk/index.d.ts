// Type definitions for Tracebase SDK
// Project: https://github.com/tracebase/sdk
// Definitions by: Tracebase Team

export as namespace Tracebase;

/**
 * Configuration for the Tracebase API client
 */
export interface ApiConfig {
  /** Your Tracebase API key (required) */
  apiKey: string;
  /** API base URL (optional, defaults to "https://api.tracebase.io/v1") */
  baseUrl?: string;
  /** Enable offline queue (optional, defaults to true) */
  offlineQueue?: boolean;
  /** Number of retries for failed requests (optional, defaults to 3) */
  retries?: number;
}

/**
 * Request to record a new consent
 */
export interface ConsentRequest {
  /** Unique identifier for the user (will be hashed) */
  user_id: string;
  /** UUID of the consent policy */
  policy_id: string;
  /** Array of purpose identifiers */
  purposes: string[];
  /** Array of data type identifiers */
  data_types: string[];
  /** Retention period identifier */
  retention_period?: string;
}

/**
 * Consent record stored in Tracebase
 */
export interface ConsentRecord {
  /** Unique identifier for this consent record */
  consent_id: string;
  /** User identifier */
  user_id: string;
  /** Policy identifier */
  policy_id: string;
  /** Policy version at the time of consent */
  policy_version: string;
  /** Consented purposes */
  purposes: string[];
  /** Consented data types */
  data_types: string[];
  /** Retention period */
  retention_period: string;
  /** Consent status */
  status: "pending_anchor" | "anchored" | "revoked" | "expired";
  /** Hash of the consent record used for verification */
  proof_hash: string;
  /** Blockchain transaction ID when anchored */
  blockchain_tx_id: string | null;
  /** Merkle proof path for batch verification */
  merkle_path: string[] | null;
  /** When the consent was created */
  created_at: string;
  /** When the consent was anchored to the blockchain */
  anchored_at: string | null;
  /** Whether the consent has been revoked */
  revoked: boolean;
  /** When the consent was revoked */
  revoked_at: string | null;
  /** Reason for revocation */
  revocation_reason: string | null;
  /** When the consent expires */
  expires_at: string | null;
}

/**
 * Consent policy defining available purposes and data types
 */
export interface ConsentPolicy {
  /** Unique identifier for this policy */
  id: string;
  /** Company identifier */
  company_id: string;
  /** Policy name */
  name: string;
  /** Policy description */
  description: string;
  /** Policy version identifier */
  version: string;
  /** Available purposes that can be consented to */
  available_purposes: string[];
  /** Available data types that can be consented to */
  available_data_types: string[];
  /** Available retention periods */
  retention_periods: string[];
  /** When the policy was created */
  created_at: string;
  /** When the policy was last updated */
  updated_at: string;
  /** Whether the policy is active */
  is_active: boolean;
}

/**
 * Options for a consent selection in the modal
 */
export interface ConsentOption {
  /** Unique identifier for this option */
  id: string;
  /** Display label */
  label?: string;
  /** Longer description */
  description?: string;
  /** Whether this option is required */
  required?: boolean;
}

/**
 * Options for customizing the consent modal
 */
export interface ConsentModalOptions {
  /** Modal title */
  title?: string;
  /** Description text */
  description?: string;
  /** Color theme */
  theme?: 'light' | 'dark';
  /** Modal position */
  position?: 'center' | 'top';
  /** Show close button in header */
  showCloseButton?: boolean;
  /** Enable animations */
  animation?: boolean;
  /** DOM selector for modal container */
  containerSelector?: string;
  /** Custom CSS class */
  customClass?: string;
  /** Available purposes */
  purposes?: ConsentOption[];
  /** Available data types */
  dataTypes?: ConsentOption[];
  /** Retention period options */
  retentionPeriods?: ConsentOption[];
}

/**
 * User selections from the consent modal
 */
export interface ConsentSelection {
  /** Selected purposes */
  purposes: string[];
  /** Selected data types */
  dataTypes: string[];
  /** Selected retention period */
  retentionPeriod: string;
}

/**
 * Request to verify a consent on the blockchain
 */
export interface VerificationRequest {
  /** Consent ID to verify */
  consent_id: string;
  /** Verification method */
  verification_method?: string;
}

/**
 * Response from verification request
 */
export interface VerificationResponse {
  /** Consent ID that was verified */
  consent_id: string;
  /** Whether verification was successful */
  verification_result: boolean;
  /** Blockchain transaction ID */
  blockchain_tx_id: string | null;
  /** When the verification was performed */
  verified_at: string;
  /** Method used for verification */
  verification_method: string;
}

/**
 * Error thrown by the Tracebase SDK
 */
export interface TracebaseError extends Error {
  /** Error code */
  code: string;
  /** Additional error context */
  context?: Record<string, unknown>;
}

/**
 * Main client for interacting with Tracebase API
 */
export class TracebaseClient {
  /**
   * Creates a new TracebaseClient
   */
  constructor(config: ApiConfig);
  
  /**
   * Record a new consent for a user
   */
  recordConsent(request: ConsentRequest): Promise<ConsentRecord>;
  
  /**
   * Retrieve a specific consent record by ID
   */
  getConsent(consentId: string): Promise<ConsentRecord>;
  
  /**
   * Retrieve all consent records for a specific user
   */
  getUserConsents(userId: string): Promise<ConsentRecord[]>;
  
  /**
   * Revoke a previously granted consent
   */
  revokeConsent(consentId: string, reason: string): Promise<ConsentRecord>;
  
  /**
   * Retrieve a consent policy by ID
   */
  getPolicy(policyId: string): Promise<ConsentPolicy>;
  
  /**
   * List all active consent policies
   */
  listPolicies(): Promise<ConsentPolicy[]>;
  
  /**
   * Verify a consent record on the blockchain
   */
  verifyConsent(request: VerificationRequest): Promise<VerificationResponse>;
  
  /**
   * Get the number of consent records in the offline queue
   */
  getQueueLength(): Promise<number>;
  
  /**
   * Clear all records in the offline queue
   */
  clearQueue(): Promise<void>;
}

/**
 * Modal UI for collecting consent preferences
 */
export class ConsentModal {
  /**
   * Creates a new ConsentModal
   */
  constructor(options?: ConsentModalOptions);
  
  /**
   * Show the modal and return a promise that resolves with the user's selections or null if cancelled
   */
  show(): Promise<ConsentSelection | null>;
  
  /**
   * Hide the modal
   */
  hide(): void;
}

/**
 * Offline queue for storing consent records when offline
 */
export class OfflineQueue {
  /**
   * Add a consent record to the queue
   */
  add(record: ConsentRequest): Promise<void>;
  
  /**
   * Get all records in the queue
   */
  getAll(): Promise<ConsentRequest[]>;
  
  /**
   * Remove a record from the queue
   */
  remove(id: string): Promise<void>;
  
  /**
   * Clear all records in the queue
   */
  clear(): Promise<void>;
  
  /**
   * Get the number of records in the queue
   */
  getLength(): Promise<number>;
}

/**
 * Result of a sync operation
 */
export interface SyncResult {
  /** Records successfully synced */
  success: ConsentRecord[];
  /** Records that failed to sync with error details */
  failures: Array<{ record: ConsentRequest; error: TracebaseError }>;
}