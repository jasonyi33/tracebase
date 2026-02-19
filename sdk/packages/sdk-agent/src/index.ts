export { TracebaseAgent } from './agent'
export { CommitmentManager } from './commitment-manager'
export { MerkleTree } from './merkle-tree'
export { ProofServer } from './proof-server'
export { HeadlessWallet } from './wallet'
export { computeCommitment, computeNullifier, generateSalt } from './crypto'
export { logger, setLogLevel, getLogLevel } from './logger'
export { validateHex32, validateUserId, hexToBuffer, uint32ToLE, bufferToHex } from './utils'
export type {
  NetworkId,
  ProofServerMode,
  ProofServerConfig,
  WalletConfig,
  TracebaseAgentConfig,
  Hex32,
  CommitmentInput,
  CommitmentResult,
  SpendInput,
  SpendResult,
  MerkleProofNode,
  ProofServerStatus,
  WalletStatus,
  AgentStatus,
} from './types'
