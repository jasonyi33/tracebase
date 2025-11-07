import { TracebaseClient } from './client';
import { ConsentModal, ConsentModalOptions } from './modal';
import { GeolocationDetector } from './geolocation';
import { getModalTemplate } from './modal-templates';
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
 *
 * Now with multi-regulation support:
 * - Auto-detects user jurisdiction via IP geolocation
 * - Renders regulation-specific consent modals (GDPR, CCPA, LGPD, PIPEDA)
 * - Collects consent with appropriate granularity per regulation
 *
 * @example
 * ```typescript
 * import Tracebase from '@tracebase/sdk';
 *
 * // Initialize with API endpoint for geolocation support
 * Tracebase.init({
 *   apiKey: 'your-api-key',
 *   baseUrl: 'https://api.tracebase.io'
 * });
 *
 * // Show modal with auto-detection
 * const consent = await Tracebase.showModal({
 *   userId: 'user-123',
 *   policyId: 'policy-uuid',
 *   purposes: [...],
 *   // Auto-detects regulation, or specify explicitly:
 *   regulationType: 'GDPR'
 * });
 * ```
 */
class Tracebase {
  private client: TracebaseClient | null = null;
  private modal: ConsentModal | null = null;
  private config: ApiConfig | null = null;

  /**
   * Initialize the Tracebase SDK with API key and configuration
   * @param config - Configuration for the SDK
   */
  init(config: ApiConfig): void {
    if (!config.apiKey) {
      throw new Error('API key is required');
    }
    this.client = new TracebaseClient(config);
    this.config = config;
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
   * Show the consent modal UI with automatic regulation detection
   *
   * The modal will:
   * 1. Auto-detect user jurisdiction via IP (if apiEndpoint provided)
   * 2. Select appropriate regulation (GDPR, CCPA, LGPD, PIPEDA)
   * 3. Render regulation-specific UI and language
   * 4. Collect consent with appropriate granularity
   *
   * @param options - Configuration for the modal
   * @returns Promise resolving to the consent response or null if declined
   *
   * @example
   * ```typescript
   * // Show modal with auto-detection
   * const consent = await Tracebase.showModal({
   *   userId: 'user-123',
   *   policyId: 'policy-uuid',
   *   purposes: [
   *     { id: 'ml_training', label: 'AI Training' },
   *     { id: 'analytics', label: 'Analytics' }
   *   ],
   *   dataTypes: [
   *     { id: 'chat_messages', label: 'Chat Messages' }
   *   ]
   * });
   *
   * // Or specify regulation explicitly
   * const consent = await Tracebase.showModal({
   *   userId: 'user-123',
   *   policyId: 'policy-uuid',
   *   regulationType: 'GDPR',
   *   purposes: [...],
   *   dataTypes: [...]
   * });
   * ```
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

    // Pass API endpoint from config to modal for geolocation
    const modalOptions: ConsentModalOptions = {
      ...options,
      apiEndpoint: options.apiEndpoint || this.config?.baseUrl
    };

    this.modal = new ConsentModal(modalOptions);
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
export {
  TracebaseClient,
  ConsentModal,
  GeolocationDetector,
  getModalTemplate
};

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
  ConsentSelection
};
