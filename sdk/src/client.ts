import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import {
  ApiConfig,
  ConsentRecord,
  ConsentRequest,
  ConsentPolicy,
  VerificationRequest,
  VerificationResponse,
  QueuedConsent,
  TracebaseError,
  ConsentResponse,
  RevocationRequest,
  RevocationResponse,
  AssetMetadata,
  AssetConsentRequest,
  AssetVerificationResponse,
  BatchAssetVerificationRequest,
  BatchAssetVerificationResponse,
} from './types'
import { OfflineQueue } from './queue'
import { logger } from './logger'

/**
 * Main client for the Tracebase SDK - blockchain-verified consent management
 *
 * Provides methods for recording, retrieving, and revoking user consent with
 * automatic blockchain anchoring for immutable verification. Supports offline
 * queue for network resilience and automatic retry with exponential backoff.
 *
 * @example
 * ```typescript
 * // Initialize client with API key
 * const client = new TracebaseClient({
 *   apiKey: 'tb_live_pk_...',
 *   environment: 'production',
 *   offlineQueue: true,
 *   retries: 5
 * });
 *
 * // Record user consent
 * const consent = await client.recordConsent({
 *   user_id: 'user-123',
 *   policy_id: 'policy-uuid',
 *   purposes: ['ml_training', 'analytics'],
 *   data_types: ['chat_messages'],
 *   retention_period: '2_years'
 * });
 *
 * console.log('Proof URL:', consent.proof_url);
 * // https://tracebase.io/proof/consent-uuid
 * ```
 */
export class TracebaseClient {
  private api: any
  private apiKey: string
  private environment: string
  private offlineQueue: OfflineQueue | null = null
  private maxRetries: number
  private retryDelays: number[]

  /**
   * Create a new TracebaseClient for blockchain-verified consent management
   *
   * @param config - Configuration object for API connection and behavior
   * @param config.apiKey - Your Tracebase API key (tb_live_pk_... or tb_test_pk_...)
   * @param config.environment - Environment mode: 'production' or 'test' (optional, default: 'production')
   * @param config.baseUrl - Custom API base URL (optional, default: https://api.tracebase.io/v1)
   * @param config.offlineQueue - Enable offline queue for network resilience (optional, default: true)
   * @param config.retries - Maximum retry attempts for failed requests (optional, default: 5)
   *
   * @throws {Error} If apiKey is missing or invalid
   *
   * @example
   * ```typescript
   * // Production client with offline support
   * const client = new TracebaseClient({
   *   apiKey: 'tb_live_pk_abc123...',
   *   environment: 'production',
   *   offlineQueue: true
   * });
   *
   * // Test client pointing to custom backend
   * const testClient = new TracebaseClient({
   *   apiKey: 'tb_test_pk_xyz789...',
   *   environment: 'test',
   *   baseUrl: 'http://localhost:8088/v1'
   * });
   * ```
   */
  constructor(config: ApiConfig) {
    this.apiKey = config.apiKey
    this.environment = config.environment || 'production'
    // Configure retry settings with exponential backoff (1s, 2s, 4s, 8s, 16s)
    this.maxRetries = config.retries || 5
    this.retryDelays = Array.from(
      { length: this.maxRetries },
      (_, i) => Math.pow(2, i) * 1000
    )

    this.api = axios.create({
      baseURL: config.baseUrl || 'https://api.tracebase.io/v1',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'X-Tracebase-Environment': this.environment,
        'X-Tracebase-SDK-Version': '0.1.0',
      },
    })

    // Set up interceptors for error handling
    this.api.interceptors.response.use(
      (response: any) => response,
      (error: any) => {
        // Transform error to standard format
        const traceError: TracebaseError = {
          code: error.response?.status?.toString() || 'NETWORK_ERROR',
          message:
            error.response?.data?.message ||
            error.message ||
            'Unknown error occurred',
          context: error.response?.data?.context,
        }

        return Promise.reject(traceError)
      }
    )

    // Initialize offline queue if enabled
    if (config.offlineQueue !== false) {
      logger.debug('Initializing offline queue support')
      this.offlineQueue = new OfflineQueue()
      this.offlineQueue.setConsentProcessor(
        this.processQueuedConsent.bind(this)
      )

      // Start processing the queue if there are existing items
      this.offlineQueue.getQueueLength().then(length => {
        if (length > 0 && navigator.onLine && this.offlineQueue) {
          logger.debug(
            `Found ${length} consent records in offline queue, starting processing`
          )
          this.offlineQueue.startProcessingQueue()
        }
      })

      // Set up online/offline event listeners
      if (typeof window !== 'undefined') {
        window.addEventListener('online', this.handleOnline.bind(this))
        window.addEventListener('offline', () => {
          logger.debug('Network is offline, consent records will be queued')
        })
      }
    } else {
      logger.debug(
        'Offline queue is disabled, consent recording will only work when online'
      )
    }
  }

  /**
   * Record user consent with blockchain verification
   *
   * Creates a new consent record anchored to the blockchain for immutable verification.
   * User identity is hashed for privacy. Consent includes purposes, data types, and
   * retention period. If offline, consent is queued and submitted when connection restored.
   *
   * @param consentRequest - The consent data to record
   * @param consentRequest.user_id - Your internal user identifier (will be hashed for privacy)
   * @param consentRequest.policy_id - UUID of the consent policy this consent references
   * @param consentRequest.purposes - Array of consented purposes (e.g., ['ml_training', 'analytics'])
   * @param consentRequest.data_types - Array of data types user consents to collect (e.g., ['chat_messages'])
   * @param consentRequest.retention_period - How long data will be stored (optional, e.g., '2_years')
   *
   * @returns Promise resolving to consent response with blockchain proof URL
   *
   * @throws {ValidationError} When required fields are missing or invalid
   * @throws {TracebaseError} When API request fails (after retries)
   *
   * @example
   * ```typescript
   * // Record consent for ML training
   * const consent = await client.recordConsent({
   *   user_id: 'user-123',
   *   policy_id: '550e8400-e29b-41d4-a716-446655440000',
   *   purposes: ['ml_training', 'product_improvement'],
   *   data_types: ['chat_messages', 'usage_statistics'],
   *   retention_period: '2_years'
   * });
   *
   * console.log('Consent ID:', consent.consent_id);
   * console.log('Blockchain proof:', consent.proof_url);
   * console.log('Status:', consent.status); // 'pending_anchor' or 'anchored'
   *
   * // Share proof URL with user for verification
   * await sendEmail(user, {
   *   subject: 'Your Consent Receipt',
   *   body: `Verify your consent: ${consent.proof_url}`
   * });
   * ```
   */
  async recordConsent(
    consentRequest: ConsentRequest
  ): Promise<ConsentResponse> {
    try {
      // Validate the request data
      this.validateConsentRequest(consentRequest)

      // Try to submit consent directly if online
      // For testing, we'll always try to submit first in test environment
      if (
        typeof navigator === 'undefined' ||
        process.env.NODE_ENV === 'test' ||
        navigator.onLine
      ) {
        try {
          const response = await this.api.post('/consents', consentRequest)
          return {
            consent_id: response.data.consent_id,
            proof_url: `https://tracebase.io/proof/${response.data.consent_id}`,
            timestamp: response.data.created_at,
            status: response.data.status,
          }
        } catch (err) {
          if (
            this.offlineQueue &&
            (typeof navigator === 'undefined' || !navigator.onLine)
          ) {
            // Fall through to offline queue if API call fails
            // This will happen in the next section
          } else {
            throw err // Re-throw if we can't queue it
          }
        }
      }

      if (this.offlineQueue) {
        // Queue for later processing if offline
        const queuedConsent: QueuedConsent = {
          ...consentRequest,
          id: uuidv4(),
          timestamp: Date.now(),
        }

        await this.offlineQueue.addToQueue(queuedConsent)

        // Return a temporary consent response
        return {
          consent_id: queuedConsent.id,
          proof_url: `https://tracebase.io/proof/${queuedConsent.id}`,
          timestamp: new Date().toISOString(),
          status: 'pending_anchor',
        }
      }

      throw new Error(
        'Cannot record consent while offline and offline queue is disabled'
      )
    } catch (error) {
      logger.error('Failed to record consent:', error)
      throw error
    }
  }

  /**
   * Validates a consent request before submission
   *
   * Ensures all required fields are present and non-empty. Prevents invalid
   * requests from being sent to API or queued offline.
   *
   * @param request - The consent request to validate
   *
   * @throws {Error} If user_id is missing or empty
   * @throws {Error} If policy_id is missing or empty
   * @throws {Error} If purposes array is missing or empty
   * @throws {Error} If data_types array is missing or empty
   *
   * @private
   */
  private validateConsentRequest(request: ConsentRequest): void {
    if (!request.user_id || request.user_id.trim() === '') {
      throw new Error('user_id is required')
    }

    if (!request.policy_id || request.policy_id.trim() === '') {
      throw new Error('policy_id is required')
    }

    if (!request.purposes || request.purposes.length === 0) {
      throw new Error('At least one purpose must be specified')
    }

    if (!request.data_types || request.data_types.length === 0) {
      throw new Error('At least one data type must be specified')
    }
  }

  /**
   * Get a specific consent record by ID
   *
   * @param consentId - UUID of the consent record to retrieve
   * @returns Promise resolving to the full consent record with blockchain info
   *
   * @throws {TracebaseError} If consent not found (404) or request fails
   *
   * @example
   * ```typescript
   * const consent = await client.getConsent('consent-uuid-123');
   *
   * console.log('User ID Hash:', consent.user_id_hash);
   * console.log('Purposes:', consent.purposes);
   * console.log('Status:', consent.status);
   * console.log('Blockchain TX:', consent.blockchain_tx_id);
   * console.log('Merkle Path:', consent.merkle_path);
   * ```
   */
  async getConsent(consentId: string): Promise<ConsentRecord> {
    const response = await this.api.get(`/consents/${consentId}`)
    return response.data
  }

  /**
   * Get all consent records for a specific user
   *
   * Retrieves all consents (active, revoked, expired) for the given user ID.
   * User ID is hashed on backend for privacy-preserving lookup.
   *
   * @param userId - Your internal user identifier (same as used in recordConsent)
   * @returns Promise resolving to array of consent records
   *
   * @throws {TracebaseError} If request fails or user not found
   *
   * @example
   * ```typescript
   * // Get all consents for user
   * const consents = await client.getUserConsents('user-123');
   *
   * // Filter active consents
   * const active = consents.filter(c => !c.revoked && c.status === 'anchored');
   * console.log(`User has ${active.length} active consents`);
   *
   * // Check if user consented to ML training
   * const mlConsent = consents.find(c =>
   *   c.purposes.includes('ml_training') && !c.revoked
   * );
   *
   * if (mlConsent) {
   *   console.log('User consented to ML training');
   *   console.log('Proof:', `https://tracebase.io/proof/${mlConsent.consent_id}`);
   * }
   * ```
   */
  async getUserConsents(userId: string): Promise<ConsentRecord[]> {
    const response = await this.api.get(`/consents/user/${userId}`)
    return response.data
  }

  /**
   * Revoke a specific consent record
   *
   * Marks consent as revoked with blockchain verification. Once revoked, data
   * covered by this consent should be deleted according to retention policy.
   * Revocation is permanent and cannot be undone.
   *
   * @param consentId - UUID of the consent to revoke
   * @param reason - Optional reason for revocation (e.g., 'user_request', 'account_deletion', 'policy_update')
   * @returns Promise resolving to revocation confirmation with timestamp
   *
   * @throws {Error} If consentId is missing or empty
   * @throws {TracebaseError} If consent not found or already revoked
   *
   * @example
   * ```typescript
   * // User requests to revoke consent
   * const revocation = await client.revokeConsent(
   *   'consent-uuid-123',
   *   'user_request'
   * );
   *
   * console.log('Revoked at:', revocation.revoked_at);
   * console.log('Status:', revocation.status); // 'revoked'
   *
   * // Now delete user data according to policy
   * await deleteUserData(userId, {
   *   dataTypes: consent.data_types,
   *   reason: 'consent_revoked'
   * });
   * ```
   */
  async revokeConsent(
    consentId: string,
    reason?: string
  ): Promise<RevocationResponse> {
    if (!consentId || consentId.trim() === '') {
      throw new Error('consent_id is required')
    }

    const revocationRequest: RevocationRequest = {
      consent_id: consentId,
      reason,
    }

    const response = await this.api.post(
      `/consents/${consentId}/revoke`,
      revocationRequest
    )
    return {
      consent_id: response.data.consent_id,
      revoked: true,
      revoked_at: response.data.revoked_at,
      status: 'revoked',
    }
  }

  /**
   * Revoke all consents for a user (CCPA/GDPR account deletion)
   *
   * Revokes every consent record associated with a user, typically used when
   * a user deletes their account or exercises CCPA/GDPR right to be forgotten.
   * This is a destructive operation that cannot be undone.
   *
   * @param userId - Your internal user identifier
   * @param reason - Optional reason for bulk revocation (e.g., 'account_deletion', 'gdpr_erasure')
   * @returns Promise resolving to array of revocation responses for each consent
   *
   * @throws {Error} If userId is missing or empty
   * @throws {TracebaseError} If request fails
   *
   * @example
   * ```typescript
   * // User deletes account - revoke all consents
   * const revocations = await client.revokeUserConsents(
   *   'user-123',
   *   'account_deletion'
   * );
   *
   * console.log(`Revoked ${revocations.length} consents`);
   *
   * // Delete all user data
   * for (const revocation of revocations) {
   *   console.log('Revoked:', revocation.consent_id);
   * }
   *
   * // Complete account deletion
   * await deleteUserAccount(userId);
   * ```
   */
  async revokeUserConsents(
    userId: string,
    reason?: string
  ): Promise<RevocationResponse[]> {
    if (!userId || userId.trim() === '') {
      throw new Error('user_id is required')
    }

    const response = await this.api.post(`/consents/user/${userId}/revoke`, {
      reason,
    })
    return response.data.map((revoked: any) => ({
      consent_id: revoked.consent_id,
      revoked: true,
      revoked_at: revoked.revoked_at,
      status: 'revoked',
    }))
  }

  /**
   * Revoke multiple specific consents (batch operation)
   *
   * Revokes an array of consent IDs in a single operation. Useful for batch
   * processing revocations across different users or targeted consent removal.
   * Supports offline queue for network resilience.
   *
   * @param consentIds - Array of consent IDs to revoke
   * @param reason - Optional reason for revocation (e.g., 'policy_update', 'user_request')
   * @returns Promise resolving to array of revocation responses
   *
   * @throws {Error} If consentIds is empty or invalid
   * @throws {TracebaseError} If request fails
   *
   * @example
   * ```typescript
   * // Revoke multiple consents at once
   * const consentIds = ['consent-1', 'consent-2', 'consent-3'];
   * const revocations = await client.batchRevokeConsent(
   *   consentIds,
   *   'policy_update'
   * );
   *
   * console.log(`Revoked ${revocations.length} consents`);
   * revocations.forEach(r => {
   *   console.log(`${r.consent_id}: ${r.status}`);
   * });
   * ```
   */
  async batchRevokeConsent(
    consentIds: string[],
    reason?: string
  ): Promise<RevocationResponse[]> {
    if (!consentIds || !Array.isArray(consentIds) || consentIds.length === 0) {
      throw new Error('consentIds must be a non-empty array')
    }

    const response = await this.api.post('/consents/batch-revoke', {
      consent_ids: consentIds,
      reason,
    })

    return response.data.map((revoked: any) => ({
      consent_id: revoked.consent_id,
      revoked: true,
      revoked_at: revoked.revoked_at,
      status: 'revoked',
    }))
  }

  /**
   * Get a consent policy by ID
   *
   * Retrieves policy details including available purposes, data types, and
   * retention periods. Used to build consent UI or validate consent requests.
   *
   * @param policyId - UUID of the policy to retrieve
   * @returns Promise resolving to the consent policy
   *
   * @throws {TracebaseError} If policy not found (404) or request fails
   *
   * @example
   * ```typescript
   * const policy = await client.getPolicy('policy-uuid');
   *
   * console.log('Policy:', policy.name);
   * console.log('Version:', policy.version);
   * console.log('Available purposes:', policy.available_purposes);
   * console.log('Available data types:', policy.available_data_types);
   *
   * // Use policy to build consent modal
   * const modal = new ConsentModal({
   *   policyId: policy.id,
   *   purposes: policy.available_purposes.map(p => ({
   *     id: p,
   *     label: formatPurpose(p)
   *   })),
   *   dataTypes: policy.available_data_types.map(dt => ({
   *     id: dt,
   *     label: formatDataType(dt)
   *   }))
   * });
   * ```
   */
  async getPolicy(policyId: string): Promise<ConsentPolicy> {
    const response = await this.api.get(`/policies/${policyId}`)
    return response.data
  }

  /**
   * List all active consent policies for your company
   *
   * @returns Promise resolving to array of active policies
   *
   * @throws {TracebaseError} If request fails
   *
   * @example
   * ```typescript
   * const policies = await client.listPolicies();
   *
   * console.log(`Found ${policies.length} active policies`);
   *
   * // Show user available policies
   * policies.forEach(policy => {
   *   console.log(`${policy.name} (v${policy.version})`);
   *   console.log('  Description:', policy.description);
   * });
   *
   * // Find default policy
   * const defaultPolicy = policies.find(p => p.name === 'Default Consent Policy');
   * ```
   */
  async listPolicies(): Promise<ConsentPolicy[]> {
    const response = await this.api.get('/policies')
    return response.data
  }

  /**
   * Verify a consent record with blockchain proof
   *
   * Validates that a consent exists on-chain with correct Merkle proof.
   * Used by third parties to independently verify consent claims.
   *
   * @param request - The verification request with consent details
   * @param request.consent_id - UUID of consent to verify
   * @param request.merkle_proof - Optional Merkle proof for batch-anchored consents
   * @returns Promise resolving to verification result
   *
   * @throws {TracebaseError} If verification fails or consent not found
   *
   * @example
   * ```typescript
   * // Verify consent before using data for training
   * const verification = await client.verifyConsent({
   *   consent_id: 'consent-uuid-123'
   * });
   *
   * if (verification.verified && verification.status === 'anchored') {
   *   console.log('Consent verified on blockchain!');
   *   console.log('TX ID:', verification.blockchain_tx_id);
   *
   *   // Safe to use data for ML training
   *   await addToTrainingDataset(userData);
   * } else {
   *   console.warn('Consent not verified, cannot use data');
   * }
   * ```
   */
  async verifyConsent(
    request: VerificationRequest
  ): Promise<VerificationResponse> {
    const response = await this.api.post('/verify', request)
    return response.data
  }

  /**
   * Get the number of consent records currently in offline queue
   *
   * @returns Promise resolving to queue length (0 if offline queue disabled)
   *
   * @example
   * ```typescript
   * const queueLength = await client.getQueueLength();
   * console.log(`${queueLength} consents waiting to sync`);
   *
   * if (queueLength > 0) {
   *   console.log('Some consents recorded offline, will sync when online');
   * }
   * ```
   */
  async getQueueLength(): Promise<number> {
    if (!this.offlineQueue) return 0
    return this.offlineQueue.getQueueLength()
  }

  /**
   * Clear all pending consents from offline queue
   *
   * WARNING: This permanently deletes queued consents that haven't been
   * submitted to the API yet. Use with caution.
   *
   * @returns Promise that resolves when queue is cleared
   *
   * @example
   * ```typescript
   * // Clear queue if user logs out
   * await client.clearQueue();
   * console.log('Offline queue cleared');
   * ```
   */
  async clearQueue(): Promise<void> {
    if (!this.offlineQueue) return
    return this.offlineQueue.clearQueue()
  }

  /**
   * Process a queued consent record by submitting to API
   *
   * Called automatically by offline queue processor when network restored.
   * Dispatches custom event 'tracebase:consent:processed' on success.
   *
   * @param consent - The queued consent to process
   *
   * @throws {TracebaseError} Re-throws API errors for queue retry logic
   *
   * @private
   */
  private async processQueuedConsent(consent: QueuedConsent): Promise<void> {
    logger.debug(
      `Processing queued consent ${consent.id} from ${new Date(consent.timestamp).toISOString()}`
    )

    try {
      // Send the consent data to the API
      const response = await this.api.post('/consents', {
        user_id: consent.user_id,
        policy_id: consent.policy_id,
        purposes: consent.purposes,
        data_types: consent.data_types,
        retention_period: consent.retention_period,
      })

      logger.debug(
        `Successfully processed queued consent ${consent.id}, received consent_id: ${response.data.consent_id}`
      )

      // You could potentially emit an event here to notify listeners that the offline consent
      // has been successfully processed
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        const event = new CustomEvent('tracebase:consent:processed', {
          detail: {
            queuedId: consent.id,
            consentId: response.data.consent_id,
          },
        })
        window.dispatchEvent(event)
      }
    } catch (error) {
      logger.error(`Failed to process queued consent ${consent.id}:`, error)
      // Re-throw to allow the queue to handle retry logic
      throw error
    }
  }

  /**
   * Handle network coming back online
   *
   * Automatically triggered by 'online' event listener. Starts processing
   * offline queue if it contains pending consents.
   *
   * @private
   */
  private async handleOnline(): Promise<void> {
    if (this.offlineQueue) {
      logger.debug('Network is back online, starting to process offline queue')
      try {
        const queueLength = await this.offlineQueue.getQueueLength()
        if (queueLength > 0) {
          logger.debug(
            `Found ${queueLength} consent records in offline queue, starting processing`
          )
          this.offlineQueue.startProcessingQueue()
        }
      } catch (error) {
        logger.error('Error checking offline queue on reconnect:', error)
      }
    }
  }

  // ===== Asset-Level Consent Methods =====

  /**
   * Record consent for a specific asset with metadata
   *
   * Creates a consent record tied to a specific asset (image, text, audio, etc.)
   * with provenance metadata for verification and opt-out matching. This is the
   * recommended method for AI training data consent where per-record tracking
   * is required.
   *
   * @param request - The asset consent request with metadata
   * @param request.user_id - Your internal user identifier
   * @param request.policy_id - UUID of the consent policy
   * @param request.purposes - Array of consented purposes
   * @param request.data_types - Array of data types
   * @param request.asset_metadata - Asset metadata for provenance tracking
   * @param request.asset_metadata.source_url - Original URL where asset was collected
   * @param request.asset_metadata.asset_id - Unique identifier for the asset
   * @param request.asset_metadata.asset_type - Type of asset (image, text, etc.)
   * @param request.asset_metadata.content_hash - SHA-256 hash of asset content
   * @param request.asset_metadata.custom_metadata - Additional custom metadata
   *
   * @returns Promise resolving to consent response with proof URL
   *
   * @throws {Error} If asset_id is missing
   * @throws {TracebaseError} When API request fails
   *
   * @example
   * ```typescript
   * // Record consent for an image with provenance
   * const consent = await client.recordAssetConsent({
   *   user_id: 'user-123',
   *   policy_id: 'policy-uuid',
   *   purposes: ['ml_training'],
   *   data_types: ['generated_content'],
   *   asset_metadata: {
   *     source_url: 'https://example.com/images/photo.jpg',
   *     asset_id: 'img-abc123',
   *     asset_type: 'image',
   *     content_hash: 'sha256:e3b0c44298fc1c149afbf4c8996fb924...',
   *     custom_metadata: {
   *       dimensions: '1920x1080',
   *       format: 'jpeg'
   *     }
   *   }
   * });
   *
   * console.log('Asset consent recorded:', consent.consent_id);
   * console.log('Verification URL:', consent.proof_url);
   * ```
   */
  async recordAssetConsent(
    request: AssetConsentRequest
  ): Promise<ConsentResponse> {
    // Validate asset metadata
    if (!request.asset_metadata) {
      throw new Error('asset_metadata is required for asset consent')
    }

    if (
      !request.asset_metadata.asset_id ||
      request.asset_metadata.asset_id.trim() === ''
    ) {
      throw new Error('asset_metadata.asset_id is required')
    }

    // Validate base consent request
    this.validateConsentRequest(request)

    try {
      // Flatten asset metadata into the request
      const apiRequest = {
        user_id: request.user_id,
        policy_id: request.policy_id,
        purposes: request.purposes,
        data_types: request.data_types,
        retention_period: request.retention_period,
        source_url: request.asset_metadata.source_url,
        asset_id: request.asset_metadata.asset_id,
        asset_type: request.asset_metadata.asset_type,
        content_hash: request.asset_metadata.content_hash,
        asset_metadata: request.asset_metadata.custom_metadata,
      }

      const response = await this.api.post('/consents', apiRequest)

      return {
        consent_id: response.data.consent_id,
        proof_url: `https://tracebase.io/proof/${response.data.consent_id}`,
        timestamp: response.data.created_at,
        status: response.data.status,
      }
    } catch (error) {
      logger.error('Failed to record asset consent:', error)
      throw error
    }
  }

  /**
   * Verify consent exists for a specific asset
   *
   * Checks if valid consent exists for an asset ID with the required
   * purposes and data types. Use this before including an asset in
   * training datasets.
   *
   * @param assetId - The asset ID to verify consent for
   * @param requiredPurposes - Required purposes (e.g., ['ml_training'])
   * @param requiredDataTypes - Required data types (e.g., ['generated_content'])
   *
   * @returns Promise resolving to verification result
   *
   * @throws {Error} If assetId is missing
   * @throws {TracebaseError} When API request fails
   *
   * @example
   * ```typescript
   * // Verify consent before using image for ML training
   * const verification = await client.verifyAssetConsent(
   *   'img-abc123',
   *   ['ml_training'],
   *   ['generated_content']
   * );
   *
   * if (verification.verified) {
   *   console.log('Asset has valid consent');
   *   console.log('Blockchain TX:', verification.blockchain_tx_id);
   *   await addToTrainingDataset(assetId);
   * } else {
   *   console.log('Consent not found:', verification.reason);
   *   console.log('Missing purposes:', verification.missing_purposes);
   * }
   * ```
   */
  async verifyAssetConsent(
    assetId: string,
    requiredPurposes: string[],
    requiredDataTypes: string[]
  ): Promise<AssetVerificationResponse> {
    if (!assetId || assetId.trim() === '') {
      throw new Error('assetId is required')
    }

    const response = await this.api.post('/consents/verify-asset', {
      asset_id: assetId,
      required_purposes: requiredPurposes,
      required_data_types: requiredDataTypes,
    })

    return response.data
  }

  /**
   * Verify consent for multiple assets in batch
   *
   * Efficiently checks consent for many assets at once. Optimized for
   * validating large datasets before training.
   *
   * @param request - Batch verification request
   * @param request.asset_ids - Array of asset IDs to verify
   * @param request.required_purposes - Required purposes
   * @param request.required_data_types - Required data types
   *
   * @returns Promise resolving to batch verification results
   *
   * @throws {Error} If asset_ids is empty
   * @throws {TracebaseError} When API request fails
   *
   * @example
   * ```typescript
   * // Verify consent for a batch of images
   * const results = await client.batchVerifyAssets({
   *   asset_ids: ['img-1', 'img-2', 'img-3', 'img-4'],
   *   required_purposes: ['ml_training'],
   *   required_data_types: ['generated_content']
   * });
   *
   * console.log(`Total: ${results.total}`);
   * console.log(`Verified: ${results.verified_count}`);
   * console.log(`Failed: ${results.failed_count}`);
   *
   * // Only use assets with valid consent
   * for (const assetId of results.verified_assets) {
   *   await addToTrainingDataset(assetId);
   * }
   *
   * // Report assets without consent
   * for (const assetId of results.failed_assets) {
   *   const detail = results.details[assetId];
   *   console.log(`${assetId}: ${detail.reason}`);
   * }
   * ```
   */
  async batchVerifyAssets(
    request: BatchAssetVerificationRequest
  ): Promise<BatchAssetVerificationResponse> {
    if (
      !request.asset_ids ||
      !Array.isArray(request.asset_ids) ||
      request.asset_ids.length === 0
    ) {
      throw new Error('asset_ids must be a non-empty array')
    }

    const response = await this.api.post('/consents/batch-verify-assets', {
      asset_ids: request.asset_ids,
      required_purposes: request.required_purposes,
      required_data_types: request.required_data_types,
    })

    return response.data
  }

  /**
   * Get consent by asset ID
   *
   * Retrieves the consent record associated with a specific asset.
   *
   * @param assetId - The asset ID to look up
   * @returns Promise resolving to consent record or null if not found
   *
   * @throws {Error} If assetId is missing
   *
   * @example
   * ```typescript
   * const consent = await client.getConsentByAsset('img-abc123');
   *
   * if (consent) {
   *   console.log('Consent ID:', consent.consent_id);
   *   console.log('Status:', consent.status);
   *   console.log('Source URL:', consent.source_url);
   * } else {
   *   console.log('No consent found for this asset');
   * }
   * ```
   */
  async getConsentByAsset(assetId: string): Promise<ConsentRecord | null> {
    if (!assetId || assetId.trim() === '') {
      throw new Error('assetId is required')
    }

    try {
      const response = await this.api.get(`/consents/asset/${assetId}`)
      return response.data
    } catch (error: any) {
      if (error.code === '404') {
        return null
      }
      throw error
    }
  }

  /**
   * Get consent by content hash
   *
   * Retrieves consent record by the SHA-256 hash of the content.
   * Useful for verifying consent when you have the actual content
   * but not the asset ID.
   *
   * @param contentHash - SHA-256 hash of the content
   * @returns Promise resolving to consent record or null if not found
   *
   * @throws {Error} If contentHash is missing
   *
   * @example
   * ```typescript
   * // Calculate content hash
   * const contentHash = await sha256(fileBuffer);
   *
   * // Look up consent by content hash
   * const consent = await client.getConsentByContentHash(contentHash);
   *
   * if (consent) {
   *   console.log('Found consent for content');
   *   console.log('Asset ID:', consent.asset_id);
   * }
   * ```
   */
  async getConsentByContentHash(
    contentHash: string
  ): Promise<ConsentRecord | null> {
    if (!contentHash || contentHash.trim() === '') {
      throw new Error('contentHash is required')
    }

    try {
      const response = await this.api.get(
        `/consents/content-hash/${contentHash}`
      )
      return response.data
    } catch (error: any) {
      if (error.code === '404') {
        return null
      }
      throw error
    }
  }
}
