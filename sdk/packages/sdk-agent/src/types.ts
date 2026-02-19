// --- Network & Config ---

export type NetworkId = 'testnet' | 'mainnet'

export type ProofServerMode = 'docker' | 'external'

export interface ProofServerConfig {
  mode: ProofServerMode
  port?: number
  host?: string
  startTimeout?: number
  healthTimeout?: number
  dockerImage?: string
  dockerTag?: string
  externalUrl?: string
}

export interface WalletConfig {
  seed: string
  network: NetworkId
  indexerUrl?: string
  indexerWsUrl?: string
  proofServerUrl?: string
  syncTimeout?: number
}

export interface TracebaseAgentConfig {
  seed: string
  network?: NetworkId
  proofServer?: Partial<ProofServerConfig>
  contractAddress?: string
  mock?: boolean
  logLevel?: 'debug' | 'info' | 'warn' | 'error'
}

// --- Hex / Data ---

/** 64 hex characters (32 bytes), no 0x prefix */
export type Hex32 = string

export interface CommitmentInput {
  datasetHash: Hex32
  userId: number
  salt: Hex32
}

export interface CommitmentResult {
  commitment: Hex32
  txId: string
  blockHeight?: number
  timestamp: number
}

export interface SpendInput {
  commitment: Hex32
  modelId: Hex32
  datasetHash: Hex32
  userId: number
  salt: Hex32
}

export interface SpendResult {
  nullifier: Hex32
  txId: string
  blockHeight?: number
  timestamp: number
}

// --- Merkle ---

export interface MerkleProofNode {
  direction: 'left' | 'right'
  data: Hex32
}

// --- Status ---

export interface ProofServerStatus {
  running: boolean
  mode: ProofServerMode
  url: string | null
}

export interface WalletStatus {
  connected: boolean
  address: string | null
  network: NetworkId
}

export interface AgentStatus {
  initialized: boolean
  mock: boolean
  proofServer: ProofServerStatus
  wallet: WalletStatus
  contractAddress: string | null
}
