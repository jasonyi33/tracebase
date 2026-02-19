import { TracebaseAgent } from '../src/agent'

// Mock proof server and wallet since we test in mock mode
jest.mock('../src/proof-server')
jest.mock('../src/wallet')

describe('TracebaseAgent', () => {
  describe('mock mode', () => {
    let agent: TracebaseAgent

    beforeEach(async () => {
      agent = await TracebaseAgent.init({
        seed: 'a'.repeat(64),
        mock: true,
        logLevel: 'error', // suppress logs in tests
      })
    })

    afterEach(async () => {
      if (agent.isInitialized()) {
        await agent.shutdown()
      }
    })

    it('initializes successfully', () => {
      expect(agent.isInitialized()).toBe(true)
    })

    it('createCommitment works in mock mode', async () => {
      const result = await agent.createCommitment({
        datasetHash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
        userId: 42,
        salt: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
      })
      expect(result.commitment).toBe('8d8f85aa1d26b32d0e621db622b3a0d23f277b04f9b714fa137dc62ab7874823')
      expect(result.txId).toMatch(/^mock-tx-/)
      expect(result.timestamp).toBeGreaterThan(0)
    })

    it('spendCommitment works in mock mode', async () => {
      const result = await agent.spendCommitment({
        commitment: '8d8f85aa1d26b32d0e621db622b3a0d23f277b04f9b714fa137dc62ab7874823',
        modelId: 'f0f1f2f3f4f5f6f7f8f9fafbfcfdfefff0f1f2f3f4f5f6f7f8f9fafbfcfdfeff',
        datasetHash: 'a'.repeat(64),
        userId: 42,
        salt: 'b'.repeat(64),
      })
      expect(result.nullifier).toHaveLength(64)
      expect(result.txId).toMatch(/^mock-tx-/)
    })

    it('shutdown lifecycle', async () => {
      expect(agent.isInitialized()).toBe(true)
      await agent.shutdown()
      expect(agent.isInitialized()).toBe(false)
    })

    it('generateSalt returns valid hex', () => {
      const salt = agent.generateSalt()
      expect(salt).toHaveLength(64)
      expect(/^[0-9a-f]{64}$/.test(salt)).toBe(true)
    })

    it('buildMerkleTree works', () => {
      const hashes = [
        'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
        '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d',
      ]
      const { root } = agent.buildMerkleTree(hashes)
      expect(root).toBe('62af5c3cb8da3e4f25061e829ebeea5c7513c54949115b1acc225930a90154da')
    })

    it('verifyMerkleProof works', () => {
      const hashes = [
        'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
        '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d',
      ]
      const { root, tree } = agent.buildMerkleTree(hashes)
      const proof = tree.getProof(0)
      expect(agent.verifyMerkleProof(proof, hashes[0], root)).toBe(true)
    })

    it('getStatus returns correct shape', () => {
      const status = agent.getStatus()
      expect(status.initialized).toBe(true)
      expect(status.mock).toBe(true)
      expect(status.proofServer).toHaveProperty('running')
      expect(status.proofServer).toHaveProperty('mode')
      expect(status.proofServer).toHaveProperty('url')
      expect(status.wallet).toHaveProperty('connected')
      expect(status.wallet).toHaveProperty('address')
      expect(status.wallet).toHaveProperty('network')
      expect(status.contractAddress).toBeNull()
    })
  })

  describe('not initialized', () => {
    it('methods throw when not initialized', async () => {
      // Create agent that we never init properly — use a non-initialized instance
      const uninitAgent = await TracebaseAgent.init({
        seed: 'a'.repeat(64),
        mock: true,
        logLevel: 'error',
      })
      await uninitAgent.shutdown()

      expect(() => uninitAgent.generateSalt()).toThrow('not initialized')
      await expect(
        uninitAgent.createCommitment({
          datasetHash: 'a'.repeat(64),
          userId: 1,
          salt: 'b'.repeat(64),
        }),
      ).rejects.toThrow('not initialized')
      expect(() => uninitAgent.buildMerkleTree(['a'.repeat(64)])).toThrow('not initialized')
    })
  })
})
