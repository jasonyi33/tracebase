import { CommitmentManager } from '../src/commitment-manager'
import { computeCommitment, computeNullifier } from '../src/crypto'

const mockWallet = {
  withNonceLock: jest.fn(async (fn: () => Promise<any>) => fn()),
  createProvider: jest.fn(),
}

const mockProofServer = {
  getUrl: jest.fn().mockReturnValue('http://localhost:6300'),
}

describe('CommitmentManager', () => {
  let manager: CommitmentManager

  beforeEach(() => {
    jest.clearAllMocks()
    manager = new CommitmentManager(mockWallet, mockProofServer, null, true)
  })

  describe('mock mode', () => {
    describe('createCommitment', () => {
      it('creates commitment with correct hash', async () => {
        const input = {
          datasetHash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
          userId: 42,
          salt: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
        }
        const result = await manager.createCommitment(input)
        expect(result.commitment).toBe(computeCommitment(input.datasetHash, input.userId, input.salt))
        expect(result.txId).toMatch(/^mock-tx-/)
        expect(result.timestamp).toBeGreaterThan(0)
      })

      it('rejects invalid datasetHash', async () => {
        await expect(
          manager.createCommitment({ datasetHash: 'short', userId: 1, salt: 'a'.repeat(64) }),
        ).rejects.toThrow('Invalid datasetHash')
      })

      it('rejects invalid userId', async () => {
        await expect(
          manager.createCommitment({ datasetHash: 'a'.repeat(64), userId: -1, salt: 'a'.repeat(64) }),
        ).rejects.toThrow('Invalid userId')
      })

      it('rejects invalid salt', async () => {
        await expect(
          manager.createCommitment({ datasetHash: 'a'.repeat(64), userId: 1, salt: 'bad' }),
        ).rejects.toThrow('Invalid salt')
      })
    })

    describe('spendCommitment', () => {
      it('creates nullifier with correct hash', async () => {
        const commitment = '8d8f85aa1d26b32d0e621db622b3a0d23f277b04f9b714fa137dc62ab7874823'
        const input = {
          commitment,
          modelId: 'f0f1f2f3f4f5f6f7f8f9fafbfcfdfefff0f1f2f3f4f5f6f7f8f9fafbfcfdfeff',
          datasetHash: 'a'.repeat(64),
          userId: 42,
          salt: 'b'.repeat(64),
        }
        const result = await manager.spendCommitment(input)
        expect(result.nullifier).toBe(computeNullifier(commitment, input.modelId))
        expect(result.txId).toMatch(/^mock-tx-/)
      })

      it('rejects invalid commitment', async () => {
        await expect(
          manager.spendCommitment({
            commitment: 'bad',
            modelId: 'a'.repeat(64),
            datasetHash: 'a'.repeat(64),
            userId: 1,
            salt: 'a'.repeat(64),
          }),
        ).rejects.toThrow('Invalid commitment')
      })

      it('rejects invalid modelId', async () => {
        await expect(
          manager.spendCommitment({
            commitment: 'a'.repeat(64),
            modelId: 'bad',
            datasetHash: 'a'.repeat(64),
            userId: 1,
            salt: 'a'.repeat(64),
          }),
        ).rejects.toThrow('Invalid modelId')
      })
    })
  })

  describe('Merkle operations', () => {
    it('builds a Merkle tree from hashes', () => {
      const hashes = [
        'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
        '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d',
      ]
      const { root, tree } = manager.buildMerkleTree(hashes)
      expect(root).toBe('62af5c3cb8da3e4f25061e829ebeea5c7513c54949115b1acc225930a90154da')
      expect(tree).toBeDefined()
    })

    it('verifies a valid Merkle proof', () => {
      const hashes = [
        'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
        '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d',
      ]
      const { root, tree } = manager.buildMerkleTree(hashes)
      const proof = tree.getProof(0)
      expect(manager.verifyMerkleProof(proof, hashes[0], root)).toBe(true)
    })

    it('rejects invalid Merkle proof', () => {
      expect(manager.verifyMerkleProof([], 'a'.repeat(64), 'b'.repeat(64))).toBe(false)
    })
  })

  describe('generateSalt', () => {
    it('returns a 64-char hex string', () => {
      const salt = manager.generateSalt()
      expect(salt).toHaveLength(64)
      expect(/^[0-9a-f]{64}$/.test(salt)).toBe(true)
    })
  })
})
