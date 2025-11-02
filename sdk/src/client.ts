import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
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
  RevocationResponse
} from './types';
import { OfflineQueue } from './queue';
import { logger } from './logger';

/**
 * Main client for the Tracebase SDK
 */
export class TracebaseClient {
  private api: any;
  private apiKey: string;
  private environment: string;
  private offlineQueue: OfflineQueue | null = null;
  private maxRetries: number;
  private retryDelays: number[];
  
  /**
   * Create a new TracebaseClient
   * @param config - Configuration for the client
   */
  constructor(config: ApiConfig) {
    this.apiKey = config.apiKey;
    this.environment = config.environment || 'production';
    // Configure retry settings with exponential backoff (1s, 2s, 4s, 8s, 16s)
    this.maxRetries = config.retries || 5;
    this.retryDelays = Array.from({ length: this.maxRetries }, (_, i) => Math.pow(2, i) * 1000);
    
    this.api = axios.create({
      baseURL: config.baseUrl || 'https://api.tracebase.io/v1',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'X-Tracebase-Environment': this.environment,
        'X-Tracebase-SDK-Version': '0.1.0'
      }
    });
    
    // Set up interceptors for error handling
    this.api.interceptors.response.use(
      (response: any) => response,
      (error: any) => {
        // Transform error to standard format
        const traceError: TracebaseError = {
          code: error.response?.status?.toString() || 'NETWORK_ERROR',
          message: error.response?.data?.message || error.message || 'Unknown error occurred',
          context: error.response?.data?.context
        };
        
        return Promise.reject(traceError);
      }
    );
    
    // Initialize offline queue if enabled
    if (config.offlineQueue !== false) {
      logger.debug('Initializing offline queue support');
      this.offlineQueue = new OfflineQueue();
      this.offlineQueue.setConsentProcessor(this.processQueuedConsent.bind(this));
      
      // Start processing the queue if there are existing items
      this.offlineQueue.getQueueLength().then(length => {
        if (length > 0 && navigator.onLine && this.offlineQueue) {
          logger.debug(`Found ${length} consent records in offline queue, starting processing`);
          this.offlineQueue.startProcessingQueue();
        }
      });
      
      // Set up online/offline event listeners
      if (typeof window !== 'undefined') {
        window.addEventListener('online', this.handleOnline.bind(this));
        window.addEventListener('offline', () => {
          logger.debug('Network is offline, consent records will be queued');
        });
      }
    } else {
      logger.debug('Offline queue is disabled, consent recording will only work when online');
    }
  }
  
  /**
   * Record user consent
   * @param consentRequest - The consent data to record
   * @returns Promise resolving to the created consent response
   */
  async recordConsent(consentRequest: ConsentRequest): Promise<ConsentResponse> {
    try {
      // Validate the request data
      this.validateConsentRequest(consentRequest);
      
      // Try to submit consent directly if online
      // For testing, we'll always try to submit first in test environment
      if (typeof navigator === 'undefined' || process.env.NODE_ENV === 'test' || navigator.onLine) {
        try {
          const response = await this.api.post('/consents', consentRequest);
          return {
            consent_id: response.data.consent_id,
            proof_url: `https://tracebase.io/proof/${response.data.consent_id}`,
            timestamp: response.data.created_at,
            status: response.data.status
          };
        } catch (err) {
          if (this.offlineQueue && (typeof navigator === 'undefined' || !navigator.onLine)) {
            // Fall through to offline queue if API call fails
            // This will happen in the next section
          } else {
            throw err; // Re-throw if we can't queue it
          }
        }
      }
      
      if (this.offlineQueue) {
        // Queue for later processing if offline
        const queuedConsent: QueuedConsent = {
          ...consentRequest,
          id: uuidv4(),
          timestamp: Date.now()
        };
        
        await this.offlineQueue.addToQueue(queuedConsent);
        
        // Return a temporary consent response
        return {
          consent_id: queuedConsent.id,
          proof_url: `https://tracebase.io/proof/${queuedConsent.id}`,
          timestamp: new Date().toISOString(),
          status: 'pending_anchor'
        };
      }
      
      throw new Error('Cannot record consent while offline and offline queue is disabled');
    } catch (error) {
      logger.error('Failed to record consent:', error);
      throw error;
    }
  }
  
  /**
   * Validates a consent request
   * @param request - The consent request to validate
   * @throws Error if validation fails
   */
  private validateConsentRequest(request: ConsentRequest): void {
    if (!request.user_id || request.user_id.trim() === '') {
      throw new Error('user_id is required');
    }
    
    if (!request.policy_id || request.policy_id.trim() === '') {
      throw new Error('policy_id is required');
    }
    
    if (!request.purposes || request.purposes.length === 0) {
      throw new Error('At least one purpose must be specified');
    }
    
    if (!request.data_types || request.data_types.length === 0) {
      throw new Error('At least one data type must be specified');
    }
  }
  
  /**
   * Get consent record by ID
   * @param consentId - ID of the consent record to retrieve
   * @returns Promise resolving to the consent record
   */
  async getConsent(consentId: string): Promise<ConsentRecord> {
    const response = await this.api.get(`/consents/${consentId}`);
    return response.data;
  }
  
  /**
   * Get all consents for a user
   * @param userId - The user ID to look up consents for
   * @returns Promise resolving to array of consent records
   */
  async getUserConsents(userId: string): Promise<ConsentRecord[]> {
    const response = await this.api.get(`/consents/user/${userId}`);
    return response.data;
  }
  
  /**
   * Revoke a consent record
   * @param consentId - ID of the consent to revoke
   * @param reason - Optional reason for revocation (e.g., "user_request", "account_deletion")
   * @returns Promise resolving to the revocation response
   */
  async revokeConsent(consentId: string, reason?: string): Promise<RevocationResponse> {
    if (!consentId || consentId.trim() === '') {
      throw new Error('consent_id is required');
    }
    
    const revocationRequest: RevocationRequest = {
      consent_id: consentId,
      reason
    };
    
    const response = await this.api.post(`/consents/${consentId}/revoke`, revocationRequest);
    return {
      consent_id: response.data.consent_id,
      revoked: true,
      revoked_at: response.data.revoked_at,
      status: 'revoked'
    };
  }
  
  /**
   * Revoke all consents for a user (for account deletion scenarios)
   * @param userId - ID of the user whose consents should be revoked
   * @param reason - Optional reason for revocation
   * @returns Promise resolving to an array of revocation responses
   */
  async revokeUserConsents(userId: string, reason?: string): Promise<RevocationResponse[]> {
    if (!userId || userId.trim() === '') {
      throw new Error('user_id is required');
    }
    
    const response = await this.api.post(`/consents/user/${userId}/revoke`, { reason });
    return response.data.map((revoked: any) => ({
      consent_id: revoked.consent_id,
      revoked: true,
      revoked_at: revoked.revoked_at,
      status: 'revoked'
    }));
  }
  
  /**
   * Get a consent policy by ID
   * @param policyId - ID of the policy to retrieve
   * @returns Promise resolving to the policy
   */
  async getPolicy(policyId: string): Promise<ConsentPolicy> {
    const response = await this.api.get(`/policies/${policyId}`);
    return response.data;
  }
  
  /**
   * List all active policies
   * @returns Promise resolving to array of policies
   */
  async listPolicies(): Promise<ConsentPolicy[]> {
    const response = await this.api.get('/policies');
    return response.data;
  }
  
  /**
   * Verify a consent record
   * @param request - The verification request
   * @returns Promise resolving to verification result
   */
  async verifyConsent(request: VerificationRequest): Promise<VerificationResponse> {
    const response = await this.api.post('/verify', request);
    return response.data;
  }
  
  /**
   * Get the number of items in the offline queue
   * @returns Promise resolving to the queue length
   */
  async getQueueLength(): Promise<number> {
    if (!this.offlineQueue) return 0;
    return this.offlineQueue.getQueueLength();
  }
  
  /**
   * Clear the offline queue
   */
  async clearQueue(): Promise<void> {
    if (!this.offlineQueue) return;
    return this.offlineQueue.clearQueue();
  }
  
  /**
   * Process a queued consent record
   * @param consent - The queued consent to process
   */
  private async processQueuedConsent(consent: QueuedConsent): Promise<void> {
    logger.debug(`Processing queued consent ${consent.id} from ${new Date(consent.timestamp).toISOString()}`);
    
    try {
      // Send the consent data to the API
      const response = await this.api.post('/consents', {
        user_id: consent.user_id,
        policy_id: consent.policy_id,
        purposes: consent.purposes,
        data_types: consent.data_types,
        retention_period: consent.retention_period
      });
      
      logger.debug(`Successfully processed queued consent ${consent.id}, received consent_id: ${response.data.consent_id}`);
      
      // You could potentially emit an event here to notify listeners that the offline consent
      // has been successfully processed
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        const event = new CustomEvent('tracebase:consent:processed', { 
          detail: { 
            queuedId: consent.id, 
            consentId: response.data.consent_id
          } 
        });
        window.dispatchEvent(event);
      }
    } catch (error) {
      logger.error(`Failed to process queued consent ${consent.id}:`, error);
      // Re-throw to allow the queue to handle retry logic
      throw error;
    }
  }
  
  /**
   * Handle coming back online
   * Start processing the offline queue automatically
   */
  private async handleOnline(): Promise<void> {
    if (this.offlineQueue) {
      logger.debug('Network is back online, starting to process offline queue');
      try {
        const queueLength = await this.offlineQueue.getQueueLength();
        if (queueLength > 0) {
          logger.debug(`Found ${queueLength} consent records in offline queue, starting processing`);
          this.offlineQueue.startProcessingQueue();
        }
      } catch (error) {
        logger.error('Error checking offline queue on reconnect:', error);
      }
    }
  }
}