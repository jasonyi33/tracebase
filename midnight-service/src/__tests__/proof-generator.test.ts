import { ProofGenerator } from '../proof-generator';

describe('ProofGenerator', () => {
  let proofGen: ProofGenerator;

  beforeAll(async () => {
    // Note: This test requires:
    // 1. Docker proof server running (docker compose up)
    // 2. CONTRACT_ADDRESS set in .env
    // 3. DEPLOYER_PRIVATE_KEY set in .env
    
    proofGen = new ProofGenerator();
    
    try {
      await proofGen.initialize();
    } catch (error) {
      console.warn('⚠️  Failed to initialize proof generator - tests will be skipped');
      console.warn('⚠️  Make sure Docker proof server is running and .env is configured');
    }
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const health = await proofGen.healthCheck();
      
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('services');
      expect(health.services).toHaveProperty('proof_server');
      expect(health.services).toHaveProperty('midnight_node');
      expect(health.services).toHaveProperty('contract');
    });
  });

  describe('Consent Proof Generation', () => {
    it('should generate valid ZK proof for consent', async () => {
      // Skip if not initialized
      if (!proofGen) {
        console.warn('Skipping test - proof generator not initialized');
        return;
      }

      const userId = 'test-user-' + Date.now();
      const consentData = {
        policy_id: '550e8400-e29b-41d4-a716-446655440000',
        purposes: ['ml_training', 'product_improvement'],
        data_types: ['chat_messages', 'user_profile'],
        retention_period: '2_years',
        timestamp: new Date().toISOString()
      };

      const proof = await proofGen.createConsentProof(userId, consentData);

      // Verify proof structure
      expect(proof).toHaveProperty('zk_proof');
      expect(proof).toHaveProperty('commitment');
      expect(proof).toHaveProperty('transaction_id');
      expect(proof).toHaveProperty('block_number');
      expect(proof).toHaveProperty('anchored_at');

      // Verify proof format
      expect(proof.commitment).toMatch(/^0x[a-fA-F0-9]+$/);
      expect(proof.transaction_id).toBeDefined();
      expect(proof.block_number).toBeGreaterThan(0);
      
      console.log('✅ Proof generated:', {
        transaction_id: proof.transaction_id,
        block_number: proof.block_number
      });

    }, 60000);  // 60 second timeout for ZK proof generation
  });

  describe('Proof Verification', () => {
    it('should verify proof on-chain', async () => {
      // Skip if not initialized
      if (!proofGen) {
        console.warn('Skipping test - proof generator not initialized');
        return;
      }

      // First generate a proof
      const userId = 'test-user-verify-' + Date.now();
      const consentData = {
        policy_id: '550e8400-e29b-41d4-a716-446655440000',
        purposes: ['ml_training'],
        data_types: ['chat_messages'],
        timestamp: new Date().toISOString()
      };

      const proof = await proofGen.createConsentProof(userId, consentData);

      // Now verify it
      const result = await proofGen.verifyConsentProof(
        'consent-123',
        proof.zk_proof,
        proof.commitment
      );

      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('verified_at');
      expect(result).toHaveProperty('on_chain');
      expect(result.valid).toBe(true);

    }, 90000);  // 90 second timeout (generate + verify)
  });

  describe('Transaction Status', () => {
    it('should get transaction status', async () => {
      // Skip if not initialized
      if (!proofGen) {
        console.warn('Skipping test - proof generator not initialized');
        return;
      }

      // First generate a proof to get a transaction ID
      const userId = 'test-user-tx-' + Date.now();
      const consentData = {
        policy_id: '550e8400-e29b-41d4-a716-446655440000',
        purposes: ['analytics'],
        data_types: ['usage_statistics'],
        timestamp: new Date().toISOString()
      };

      const proof = await proofGen.createConsentProof(userId, consentData);

      // Query transaction status
      const status = await proofGen.getTransactionStatus(proof.transaction_id);

      expect(status).toHaveProperty('transaction_id');
      expect(status).toHaveProperty('status');
      expect(status).toHaveProperty('confirmations');
      expect(status.transaction_id).toBe(proof.transaction_id);

    }, 90000);
  });
});
