import { useWalletStore } from '../store/walletStore';

interface ContractState {
  consentRecords: Record<string, string>;
  userConsents: Record<string, Record<string, boolean>>;
  policyVersions: Record<string, string>;
  nonce: number;
}

interface TransactionResult {
  success: boolean;
  transactionId?: string;
  blockNumber?: number;
  message: string;
  error?: string;
}

export class ContractService {
  private contract: any = null;
  private useMockMode: boolean = false;
  
  // Mock state for fallback
  private mockState: ContractState = {
    consentRecords: {},
    userConsents: {},
    policyVersions: {},
    nonce: 0,
  };

  constructor() {
    this.initializeContract();
  }

  /**
   * Initialize the contract from build artifacts
   */
  private async initializeContract() {
    try {
      // Attempt to load the compiled contract
      const contractPath = '../../../build/compact/ConsentManager/contract/index.cjs';
      const contractModule = await import(contractPath);
      
      if (contractModule && contractModule.ConsentManager) {
        this.contract = contractModule.ConsentManager;
        console.log('✅ Midnight contract loaded successfully');
        this.useMockMode = false;
      } else {
        console.warn('⚠️ Contract module found but ConsentManager not exported, using mock mode');
        this.useMockMode = true;
      }
    } catch (error) {
      console.warn('⚠️ Failed to load Midnight contract, using mock mode:', error);
      this.useMockMode = true;
    }
  }

  /**
   * Convert hex string to Bytes<32> for Compact contract
   */
  private hexToBytes32(hex: string): Uint8Array {
    // Validate input
    if (!hex || typeof hex !== 'string') {
      throw new Error('Invalid hex string: hex value is required');
    }
    
    // Remove 0x prefix if present
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    
    // Pad to 64 characters (32 bytes) if needed
    const paddedHex = cleanHex.padEnd(64, '0');
    
    // Convert to byte array
    const bytes = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
      bytes[i] = parseInt(paddedHex.substr(i * 2, 2), 16);
    }
    
    return bytes;
  }

  /**
   * Convert hex string to Bytes<64> for Compact contract
   */
  private hexToBytes64(hex: string): Uint8Array {
    // Validate input
    if (!hex || typeof hex !== 'string') {
      throw new Error('Invalid hex string: hex value is required');
    }
    
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    const paddedHex = cleanHex.padEnd(128, '0');
    
    const bytes = new Uint8Array(64);
    for (let i = 0; i < 64; i++) {
      bytes[i] = parseInt(paddedHex.substr(i * 2, 2), 16);
    }
    
    return bytes;
  }

  /**
   * Convert string to Uint<32> for Compact contract
   */
  private stringToUint32(value: string): number {
    // Hash the string to get a consistent numeric ID
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      const char = value.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash) >>> 0; // Ensure positive uint32
  }

  /**
   * Call a contract function (real implementation)
   */
  private async callRealContract(functionName: string, params: any[]): Promise<TransactionResult> {
    const { walletState } = useWalletStore.getState();

    if (!walletState?.address) {
      throw new Error('Wallet not connected');
    }

    if (!this.contract) {
      throw new Error('Contract not initialized');
    }

    try {
      console.log(`📞 Calling ${functionName} on Midnight contract with params:`, params);
      
      // Call the contract function
      const result = await this.contract[functionName](...params);
      
      console.log(`✅ Transaction successful:`, result);
      
      return {
        success: true,
        transactionId: result.transactionId || result.txHash || 'unknown',
        blockNumber: result.blockNumber || result.block || 0,
        message: `${functionName} executed successfully`
      };
    } catch (error: any) {
      console.error(`❌ Contract call failed:`, error);
      throw new Error(`Contract call failed: ${error.message || error}`);
    }
  }

  /**
   * Mock contract call for fallback
   */
  private async callMockContract(functionName: string, params: any[]): Promise<TransactionResult> {
    console.log(`🎭 Mock: Calling ${functionName} with params:`, params);
    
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
          transactionId: `mock_tx_${Date.now()}`,
          blockNumber: this.mockState.nonce,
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
            transactionId: `mock_tx_${Date.now()}`,
            blockNumber: this.mockState.nonce,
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
          transactionId: `mock_tx_${Date.now()}`,
          blockNumber: this.mockState.nonce,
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
          transactionId: `mock_tx_${Date.now()}`,
          blockNumber: this.mockState.nonce,
          message: isConsented 
            ? `Consent verified for user ${userId}, purpose ${purposeId}`
            : `Consent NOT verified for user ${userId}, purpose ${purposeId}`
        };
      }
      
      case 'batch_anchor': {
        params; // Used for validation
        this.mockState.nonce++;
        return { 
          success: true,
          transactionId: `mock_tx_${Date.now()}`,
          blockNumber: this.mockState.nonce,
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
   * Check if using mock mode
   */
  isMockMode(): boolean {
    return this.useMockMode;
  }

  /**
   * Record consent on blockchain
   * @param userId - User identifier (will be converted to Uint<32>)
   * @param proofHash - 32-byte proof hash from backend
   */
  async recordConsent(userId: string, proofHash: string): Promise<TransactionResult> {
    try {
      // Validate inputs
      if (!userId) {
        throw new Error('User ID is required');
      }
      
      if (!proofHash) {
        throw new Error('Proof hash is required from backend response');
      }
      
      console.log('📝 Recording consent:', { userId, proofHash });
      
      // Convert userId to Uint<32>
      const userIdNum = this.stringToUint32(userId);
      
      // Convert proof hash to Bytes<32>
      const consentBytes = this.hexToBytes32(proofHash);
      
      if (this.useMockMode) {
        return await this.callMockContract('record_consent', [userIdNum, consentBytes]);
      }
      
      return await this.callRealContract('record_consent', [userIdNum, consentBytes]);
    } catch (error: any) {
      console.error('❌ Failed to record consent:', error);
      return {
        success: false,
        message: 'Failed to record consent',
        error: error.message
      };
    }
  }

  /**
   * Revoke consent on blockchain
   * @param userId - User identifier
   * @param purposeId - Purpose identifier to revoke
   */
  async revokeConsent(userId: string, purposeId: string): Promise<TransactionResult> {
    try {
      const userIdNum = this.stringToUint32(userId);
      const purposeIdNum = this.stringToUint32(purposeId);
      
      if (this.useMockMode) {
        return await this.callMockContract('revoke_consent', [userIdNum, purposeIdNum]);
      }
      
      return await this.callRealContract('revoke_consent', [userIdNum, purposeIdNum]);
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to revoke consent',
        error: error.message
      };
    }
  }

  /**
   * Update policy on blockchain
   * @param policyId - Policy identifier
   * @param policyHash - 32-byte policy hash
   */
  async updatePolicy(policyId: string, policyHash: string): Promise<TransactionResult> {
    try {
      const policyIdNum = this.stringToUint32(policyId);
      const policyBytes = this.hexToBytes32(policyHash);
      
      if (this.useMockMode) {
        return await this.callMockContract('update_policy', [policyIdNum, policyBytes]);
      }
      
      return await this.callRealContract('update_policy', [policyIdNum, policyBytes]);
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to update policy',
        error: error.message
      };
    }
  }

  /**
   * Verify consent on blockchain
   * @param userId - User identifier
   * @param purposeId - Purpose identifier
   * @param consentProof - 64-byte proof data
   */
  async verifyConsent(userId: string, purposeId: string, consentProof: string): Promise<TransactionResult> {
    try {
      const userIdNum = this.stringToUint32(userId);
      const purposeIdNum = this.stringToUint32(purposeId);
      const proofBytes = this.hexToBytes64(consentProof);
      
      if (this.useMockMode) {
        return await this.callMockContract('verify_consent', [userIdNum, purposeIdNum, proofBytes]);
      }
      
      return await this.callRealContract('verify_consent', [userIdNum, purposeIdNum, proofBytes]);
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to verify consent',
        error: error.message
      };
    }
  }

  /**
   * Batch anchor multiple consents
   * @param merkleRoot - Merkle tree root hash (32 bytes)
   */
  async batchAnchor(merkleRoot: string): Promise<TransactionResult> {
    try {
      const batchBytes = this.hexToBytes32(merkleRoot);
      
      if (this.useMockMode) {
        return await this.callMockContract('batch_anchor', [batchBytes]);
      }
      
      return await this.callRealContract('batch_anchor', [batchBytes]);
    } catch (error: any) {
      return {
        success: false,
        message: 'Failed to batch anchor',
        error: error.message
      };
    }
  }
}

// Singleton instance
export const contractService = new ContractService();
