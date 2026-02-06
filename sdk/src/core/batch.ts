/**
 * Batch anchoring for consent records.
 *
 * Builds a Merkle tree from consent hashes, submits the root to the
 * ComplianceRegistry contract, and provides individual proofs.
 */

import { MerkleTree, MerkleProofNode } from '../crypto/merkle-tree';
import { normalizeHash } from '../crypto/hash';
import { BatchConfig, BatchResult } from './types';

const DEFAULT_BATCH_CONFIG: Required<BatchConfig> = {
  maxSize: 1000,
  autoSubmit: false,
};

export class ConsentBatch {
  private hashes: string[] = [];
  private merkleTree: MerkleTree;
  private config: Required<BatchConfig>;
  private submitted: boolean = false;
  private builtRoot: string | null = null;

  constructor(config?: BatchConfig) {
    this.config = { ...DEFAULT_BATCH_CONFIG, ...config };
    this.merkleTree = new MerkleTree('sha256');
  }

  /** Add a consent hash to the batch (will be normalized — 0x stripped) */
  addConsent(consentHash: string): void {
    if (this.submitted) {
      throw new Error('Batch already submitted. Create a new batch.');
    }
    if (this.hashes.length >= this.config.maxSize) {
      throw new Error(`Batch full (max ${this.config.maxSize}). Submit or create a new batch.`);
    }

    const normalized = normalizeHash(consentHash);
    this.hashes.push(normalized);
    this.builtRoot = null; // Invalidate cached root
  }

  /** Add a pre-computed proof hash to the batch */
  addHash(hash: string): void {
    this.addConsent(hash);
  }

  /** Get current batch size */
  get size(): number {
    return this.hashes.length;
  }

  /** Check if batch is full */
  get isFull(): boolean {
    return this.hashes.length >= this.config.maxSize;
  }

  /** Get the Merkle root (builds tree if not already built). Returns 0x-prefixed. */
  getMerkleRoot(): string {
    if (this.hashes.length === 0) {
      throw new Error('Cannot compute root of empty batch.');
    }

    if (!this.builtRoot) {
      this.merkleTree.reset();
      // Add hashes as raw leaves (already hashed, don't double-hash)
      this.merkleTree.addLeaves(this.hashes, false);
      this.merkleTree.makeTree();
      this.builtRoot = this.merkleTree.getMerkleRoot();
    }

    return `0x${this.builtRoot}`;
  }

  /** Get Merkle proof for a specific hash in the batch. Returns proof path. */
  getProof(hash: string): MerkleProofNode[] {
    if (!this.builtRoot) {
      this.getMerkleRoot(); // Force tree build
    }

    const normalized = normalizeHash(hash);
    return this.merkleTree.getProof(normalized);
  }

  /**
   * Submit the batch to the blockchain.
   *
   * In real mode, calls the anchorBatch circuit on ComplianceRegistry.
   * In mock mode, the mock provider handles it.
   *
   * @param context - wallet and provider context
   */
  async submit(context: {
    callTx: (circuitName: string, ...args: unknown[]) => Promise<{
      txId: string;
      blockNumber: number;
      timestamp: string;
      proofId: string;
    }>;
  }): Promise<BatchResult> {
    if (this.submitted) {
      throw new Error('Batch already submitted.');
    }
    if (this.hashes.length === 0) {
      throw new Error('Cannot submit empty batch.');
    }

    const merkleRoot = this.getMerkleRoot();
    const rootBytes = Buffer.from(normalizeHash(merkleRoot), 'hex');

    const txResult = await context.callTx(
      'anchorBatch',
      rootBytes,
      this.hashes.length
    );

    this.submitted = true;

    // Build proofs map
    const proofs = new Map<string, MerkleProofNode[]>();
    for (const hash of this.hashes) {
      proofs.set(`0x${hash}`, this.getProof(hash));
    }

    return {
      txId: txResult.txId,
      merkleRoot,
      batchSize: this.hashes.length,
      blockNumber: txResult.blockNumber,
      timestamp: txResult.timestamp,
      proofs,
    };
  }
}
