import { useWalletStore } from '../store/walletStore';

interface ContractState {
  consentRecords: Record<string, string>;
  userConsents: Record<string, Record<string, boolean>>;
  policyVersions: Record<string, string>;
  nonce: number;
}

export class ContractService {
  private mockState: ContractState = {
    consentRecords: {},
    userConsents: {},
    policyVersions: {},
    nonce: 0,
  };

  /**
   * Call a contract function
   */
  async callFunction(functionName: string, params: any[] = []): Promise<any> {
    const { walletState } = useWalletStore.getState();

    if (!walletState?.address) {
      throw new Error('Wallet not connected');
    }

    console.log(`Calling ${functionName} with params:`, params);
    
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Mock function logic based on the contract functions
    switch (functionName) {
      case 'record_consent': {
        const [userId, consentDataCommitment] = params;
        if (!this.mockState.consentRecords[userId]) {
          this.mockState.consentRecords[userId] = consentDataCommitment;
        }
        this.mockState.nonce++;
        return { 
          success: true, 
          newNonce: this.mockState.nonce,
          message: `Consent recorded for user ${userId}`
        };
      }
      
      case 'revoke_consent': {
        const [userId, purposeId] = params;
        if (
          this.mockState.userConsents[userId] &&
          this.mockState.userConsents[userId][purposeId] !== undefined
        ) {
          this.mockState.userConsents[userId][purposeId] = false;
          this.mockState.nonce++;
          return { 
            success: true, 
            newNonce: this.mockState.nonce,
            message: `Consent revoked for user ${userId}, purpose ${purposeId}`
          };
        }
        throw new Error('Consent not found or already revoked');
      }
      
      case 'update_policy': {
        const [policyId, policyDataCommitment] = params;
        this.mockState.policyVersions[policyId] = policyDataCommitment;
        this.mockState.nonce++;
        return { 
          success: true, 
          newNonce: this.mockState.nonce,
          message: `Policy ${policyId} updated`
        };
      }
      
      case 'verify_consent': {
        const [userId, purposeId] = params;
        const isConsented =
          this.mockState.userConsents[userId] &&
          this.mockState.userConsents[userId][purposeId] === true;
        this.mockState.nonce++;
        return { 
          success: isConsented, 
          newNonce: this.mockState.nonce,
          message: isConsented 
            ? `Consent verified for user ${userId}, purpose ${purposeId}`
            : `Consent NOT verified for user ${userId}, purpose ${purposeId}`
        };
      }
      
      case 'batch_anchor': {
        const [batchCommitment] = params;
        console.log('Batch anchoring commitment:', batchCommitment);
        this.mockState.nonce++;
        return { 
          success: true, 
          newNonce: this.mockState.nonce,
          message: 'Batch anchored successfully'
        };
      }
      
      default:
        throw new Error(`Unknown function: ${functionName}`);
    }
  }

  /**
   * Get current contract state
   */
  getState(): ContractState {
    return { ...this.mockState };
  }

  /**
   * Record consent on blockchain
   */
  async recordConsent(userId: string, consentData: any): Promise<any> {
    const consentCommitment = JSON.stringify(consentData);
    return this.callFunction('record_consent', [userId, consentCommitment]);
  }

  /**
   * Revoke consent on blockchain
   */
  async revokeConsent(userId: string, purposeId: string): Promise<any> {
    return this.callFunction('revoke_consent', [userId, purposeId]);
  }

  /**
   * Update policy on blockchain
   */
  async updatePolicy(policyId: string, policyData: any): Promise<any> {
    const policyCommitment = JSON.stringify(policyData);
    return this.callFunction('update_policy', [policyId, policyCommitment]);
  }

  /**
   * Verify consent on blockchain
   */
  async verifyConsent(userId: string, purposeId: string): Promise<any> {
    return this.callFunction('verify_consent', [userId, purposeId]);
  }

  /**
   * Batch anchor multiple consents
   */
  async batchAnchor(consents: any[]): Promise<any> {
    const batchCommitment = JSON.stringify(consents);
    return this.callFunction('batch_anchor', [batchCommitment]);
  }
}

// Singleton instance
export const contractService = new ContractService();
