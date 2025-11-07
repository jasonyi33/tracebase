import { TracebaseClient } from './client';
import { ConsentModal, ConsentModalOptions } from './modal';
import { GeolocationDetector, GeolocationResult } from './geolocation';
import type { 
  ApiConfig,
  ConsentRecord,
  ConsentRequest,
  ConsentPolicy,
  VerificationRequest,
  VerificationResponse,
  ConsentResponse,
  RevocationResponse,
  RevocationRequest,
  ConsentSelection
} from './types';
import './modal.css';

/**
 * Tracebase SDK - Blockchain-verified consent management for AI companies
 */
class Tracebase {
  private client: TracebaseClient | null = null;
  private modal: ConsentModal | null = null;

  /**
   * Initialize the Tracebase SDK with API key and configuration
   * @param config - Configuration for the SDK
   */
  init(config: ApiConfig): void {
    if (!config.apiKey) {
      throw new Error('API key is required');
    }
    this.client = new TracebaseClient(config);
  }
  
  /**
   * Record user consent
   * @param data - Consent data to record
   * @returns Promise resolving to the consent response
   */
  async recordConsent(data: ConsentRequest): Promise<ConsentResponse> {
    if (!this.client) {
      throw new Error('SDK not initialized. Call init() first');
    }
    return this.client.recordConsent(data);
  }
  
  /**
   * Revoke a consent record
   * @param consentId - ID of the consent to revoke
   * @param reason - Optional reason for revocation
   * @returns Promise resolving to revocation result
   */
  async revokeConsent(consentId: string, reason?: string): Promise<RevocationResponse> {
    if (!this.client) {
      throw new Error('SDK not initialized. Call init() first');
    }
    return this.client.revokeConsent(consentId, reason);
  }
  
  /**
   * Revoke all consents for a user (for account deletion scenarios)
   * @param userId - ID of the user whose consents should be revoked
   * @param reason - Optional reason for revocation
   */
  async revokeUserConsents(userId: string, reason?: string): Promise<RevocationResponse[]> {
    if (!this.client) {
      throw new Error('SDK not initialized. Call init() first');
    }
    return this.client.revokeUserConsents(userId, reason);
  }
  
  /**
   * Revoke multiple specific consents in a batch operation
   * @param consentIds - Array of consent IDs to revoke
   * @param reason - Optional reason for revocation
   * @returns Promise resolving to array of revocation responses
   */
  async batchRevokeConsent(consentIds: string[], reason?: string): Promise<RevocationResponse[]> {
    if (!this.client) {
      throw new Error('SDK not initialized. Call init() first');
    }
    return this.client.batchRevokeConsent(consentIds, reason);
  }
  
  /**
   * Show the consent modal UI
   * @param options - Configuration for the modal
   * @returns Promise resolving to the consent selection or null if declined
   */
  async showModal(options: ConsentModalOptions = {}): Promise<ConsentResponse | null> {
    if (!this.client) {
      throw new Error('SDK not initialized. Call init() first');
    }
    
    // Make sure userId and policyId are included in options
    if (!options.userId) {
      throw new Error('userId is required in modal options');
    }
    
    if (!options.policyId) {
      throw new Error('policyId is required in modal options');
    }
    
    this.modal = new ConsentModal(options);
    const selection = await this.modal.show();
    
    if (!selection) {
      return null;
    }
    
    // Record consent if user accepted
    return this.recordConsent({
      user_id: selection.userId,
      policy_id: selection.policyId,
      purposes: selection.purposes,
      data_types: selection.dataTypes,
      retention_period: selection.retentionPeriod
    });
  }
}

// Create and export a singleton instance
const instance = new Tracebase();

export default instance;

// Also export classes for advanced usage
export { TracebaseClient, ConsentModal, GeolocationDetector };
export type { 
  ApiConfig,
  ConsentRecord,
  ConsentRequest,
  ConsentPolicy,
  VerificationRequest,
  VerificationResponse,
  ConsentResponse,
  RevocationResponse,
  RevocationRequest,
  GeolocationResult
};