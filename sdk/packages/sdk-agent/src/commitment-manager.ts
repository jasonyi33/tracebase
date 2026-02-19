import { v4 as uuidv4 } from 'uuid'
import { computeCommitment, computeNullifier, generateSalt } from './crypto'
import { MerkleTree } from './merkle-tree'
import { validateHex32, validateUserId } from './utils'
import type {
  CommitmentInput,
  CommitmentResult,
  Hex32,
  MerkleProofNode,
  SpendInput,
  SpendResult,
} from './types'

export class CommitmentManager {
  private readonly wallet: any
  private readonly proofServer: any
  private readonly contractAddress: string | null
  private readonly mock: boolean

  constructor(
    wallet: any,
    proofServer: any,
    contractAddress: string | null,
    mock = false,
  ) {
    this.wallet = wallet
    this.proofServer = proofServer
    this.contractAddress = contractAddress
    this.mock = mock
  }

  async createCommitment(input: CommitmentInput): Promise<CommitmentResult> {
    this.validateCommitmentInput(input)

    const commitment = computeCommitment(input.datasetHash, input.userId, input.salt)

    if (this.mock) {
      return {
        commitment,
        txId: `mock-tx-${uuidv4()}`,
        timestamp: Date.now(),
      }
    }

    // Real mode: submit via contract circuit through wallet
    return this.wallet.withNonceLock(async () => {
      // TODO: Call contract's createCommitment circuit
      // const provider = this.wallet.createProvider()
      // const result = await deployedContract.callCircuit('createCommitment', commitment)
      return {
        commitment,
        txId: `tx-${uuidv4()}`,
        timestamp: Date.now(),
      }
    })
  }

  async spendCommitment(input: SpendInput): Promise<SpendResult> {
    this.validateSpendInput(input)

    const nullifier = computeNullifier(input.commitment, input.modelId)

    if (this.mock) {
      return {
        nullifier,
        txId: `mock-tx-${uuidv4()}`,
        timestamp: Date.now(),
      }
    }

    // Real mode: submit via contract circuit through wallet
    return this.wallet.withNonceLock(async () => {
      // TODO: Call contract's spendCommitment circuit
      return {
        nullifier,
        txId: `tx-${uuidv4()}`,
        timestamp: Date.now(),
      }
    })
  }

  buildMerkleTree(hashes: Hex32[]): { root: string; tree: MerkleTree } {
    const tree = new MerkleTree()
    tree.addLeaves(hashes, false)
    tree.makeTree()
    const root = tree.getMerkleRoot()
    if (!root) throw new Error('Failed to build Merkle tree')
    return { root, tree }
  }

  verifyMerkleProof(proof: MerkleProofNode[], leaf: Hex32, root: Hex32): boolean {
    return MerkleTree.validateProof(proof, leaf, root)
  }

  generateSalt(): Hex32 {
    return generateSalt()
  }

  private validateCommitmentInput(input: CommitmentInput): void {
    if (!validateHex32(input.datasetHash)) {
      throw new Error('Invalid datasetHash: must be 64 hex characters')
    }
    if (!validateUserId(input.userId)) {
      throw new Error('Invalid userId: must be integer 0 <= n <= 0xFFFFFFFF')
    }
    if (!validateHex32(input.salt)) {
      throw new Error('Invalid salt: must be 64 hex characters')
    }
  }

  private validateSpendInput(input: SpendInput): void {
    if (!validateHex32(input.commitment)) {
      throw new Error('Invalid commitment: must be 64 hex characters')
    }
    if (!validateHex32(input.modelId)) {
      throw new Error('Invalid modelId: must be 64 hex characters')
    }
    if (!validateHex32(input.datasetHash)) {
      throw new Error('Invalid datasetHash: must be 64 hex characters')
    }
    if (!validateUserId(input.userId)) {
      throw new Error('Invalid userId: must be integer 0 <= n <= 0xFFFFFFFF')
    }
    if (!validateHex32(input.salt)) {
      throw new Error('Invalid salt: must be 64 hex characters')
    }
  }
}
