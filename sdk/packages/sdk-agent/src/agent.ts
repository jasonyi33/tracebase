import { CommitmentManager } from './commitment-manager'
import { logger, setLogLevel } from './logger'
import { MerkleTree } from './merkle-tree'
import { ProofServer } from './proof-server'
import { HeadlessWallet } from './wallet'
import type {
  AgentStatus,
  CommitmentInput,
  CommitmentResult,
  Hex32,
  MerkleProofNode,
  SpendInput,
  SpendResult,
  TracebaseAgentConfig,
} from './types'

export class TracebaseAgent {
  private proofServer: ProofServer | null = null
  private wallet: HeadlessWallet | null = null
  private commitmentManager: CommitmentManager | null = null
  private _initialized = false
  private readonly mock: boolean
  private readonly contractAddress: string | null

  private constructor(private readonly config: TracebaseAgentConfig) {
    this.mock = config.mock ?? false
    this.contractAddress = config.contractAddress ?? null
  }

  static async init(config: TracebaseAgentConfig): Promise<TracebaseAgent> {
    if (config.logLevel) {
      setLogLevel(config.logLevel)
    }

    const agent = new TracebaseAgent(config)
    logger.info('Initializing Tracebase Agent...', { mock: agent.mock })

    // Start proof server (skip if mock)
    if (!agent.mock) {
      agent.proofServer = new ProofServer(config.proofServer)
      logger.info('Starting proof server...')
      await agent.proofServer.start()
    }

    // Connect wallet (skip if mock)
    if (!agent.mock) {
      agent.wallet = new HeadlessWallet({
        seed: config.seed,
        network: config.network ?? 'testnet',
        proofServerUrl: agent.proofServer?.getUrl() ?? undefined,
      })
      logger.info('Connecting wallet...')
      await agent.wallet.connect()
    }

    // Create CommitmentManager
    agent.commitmentManager = new CommitmentManager(
      agent.wallet,
      agent.proofServer,
      agent.contractAddress,
      agent.mock,
    )

    agent._initialized = true
    logger.info('Tracebase Agent initialized successfully')
    return agent
  }

  async shutdown(): Promise<void> {
    logger.info('Shutting down Tracebase Agent...')
    if (this.wallet) {
      await this.wallet.disconnect()
    }
    if (this.proofServer) {
      await this.proofServer.stop()
    }
    this._initialized = false
    logger.info('Tracebase Agent shut down')
  }

  async createCommitment(input: CommitmentInput): Promise<CommitmentResult> {
    this.ensureInitialized()
    return this.commitmentManager!.createCommitment(input)
  }

  async spendCommitment(input: SpendInput): Promise<SpendResult> {
    this.ensureInitialized()
    return this.commitmentManager!.spendCommitment(input)
  }

  buildMerkleTree(hashes: Hex32[]): { root: string; tree: MerkleTree } {
    this.ensureInitialized()
    return this.commitmentManager!.buildMerkleTree(hashes)
  }

  verifyMerkleProof(proof: MerkleProofNode[], leaf: Hex32, root: Hex32): boolean {
    this.ensureInitialized()
    return this.commitmentManager!.verifyMerkleProof(proof, leaf, root)
  }

  generateSalt(): Hex32 {
    this.ensureInitialized()
    return this.commitmentManager!.generateSalt()
  }

  getStatus(): AgentStatus {
    return {
      initialized: this._initialized,
      mock: this.mock,
      proofServer: this.proofServer?.getStatus() ?? { running: false, mode: 'docker', url: null },
      wallet: this.wallet?.getStatus() ?? { connected: false, address: null, network: this.config.network ?? 'testnet' },
      contractAddress: this.contractAddress,
    }
  }

  isInitialized(): boolean {
    return this._initialized
  }

  private ensureInitialized(): void {
    if (!this._initialized) {
      throw new Error('TracebaseAgent is not initialized. Call TracebaseAgent.init() first.')
    }
  }
}
