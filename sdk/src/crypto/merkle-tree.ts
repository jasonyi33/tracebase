/**
 * MerkleTree - TypeScript port of Python CustomMerkleTools
 *
 * CRITICAL: Hash semantics must match the Python implementation exactly.
 * Python concatenates hex strings and hashes the UTF-8 encoding of the concatenation.
 * For odd leaf counts, the last leaf is promoted (NOT duplicated + hashed).
 *
 * Reference: backend/app/services/custom_merkle.py
 */

import { createHash } from 'crypto';

export interface MerkleProofNode {
  position: 'left' | 'right';
  data: string; // hex string without 0x prefix
}

export class MerkleTree {
  private leaves: string[] = [];
  private tree: string[][] = [];
  private levels: number = 0;
  private isReady: boolean = false;

  constructor(private hashType: string = 'sha256') {}

  /** Reset the tree state */
  reset(): void {
    this.leaves = [];
    this.tree = [];
    this.levels = 0;
    this.isReady = false;
  }

  /**
   * Add a single leaf.
   * @param value - hex string (no 0x prefix)
   * @param doHash - if true, SHA-256 the value first; if false, use as-is
   */
  addLeaf(value: string, doHash: boolean = true): void {
    if (doHash) {
      value = createHash(this.hashType)
        .update(value, 'utf-8')
        .digest('hex');
    }
    this.leaves.push(value);
    this.isReady = false;
  }

  /** Add multiple leaves at once */
  addLeaves(values: string[], doHash: boolean = true): void {
    for (const value of values) {
      this.addLeaf(value, doHash);
    }
  }

  /**
   * Build the Merkle tree from leaves.
   * Matches Python: concatenate hex strings, SHA-256 of UTF-8 encoding.
   * Odd leaf is promoted (not duplicated + hashed).
   */
  makeTree(): boolean {
    if (this.leaves.length === 0) {
      return false;
    }

    this.isReady = false;
    this.tree = [this.leaves.slice()]; // copy
    let levelCount = this.leaves.length;

    while (levelCount > 1) {
      const currentLevel = this.tree[this.tree.length - 1];
      const nextLevel: string[] = [];

      for (let i = 0; i < levelCount; i += 2) {
        if (i + 1 < levelCount) {
          // Concatenate hex strings and hash as UTF-8
          const combined = currentLevel[i] + currentLevel[i + 1];
          const nextHash = createHash(this.hashType)
            .update(combined, 'utf-8')
            .digest('hex');
          nextLevel.push(nextHash);
        } else {
          // Odd number of elements: promote the last one (no duplication)
          nextLevel.push(currentLevel[i]);
        }
      }

      this.tree.push(nextLevel);
      levelCount = nextLevel.length;
    }

    this.levels = this.tree.length;
    this.isReady = true;
    return true;
  }

  /** Get the Merkle root (hex string, no 0x prefix) */
  getMerkleRoot(): string | null {
    if (!this.isReady) {
      this.makeTree();
    }

    if (this.isReady && this.tree.length > 0) {
      return this.tree[this.tree.length - 1][0];
    }

    return null;
  }

  /**
   * Get the proof path for a leaf.
   * @param target - leaf index (number) or leaf hash (string)
   *
   * Matches Python get_proof() behavior exactly, including the known
   * index-calculation pattern for odd trees.
   */
  getProof(target: number | string): MerkleProofNode[] {
    if (!this.isReady) {
      return [];
    }

    let index: number;

    if (typeof target === 'string') {
      index = this.leaves.indexOf(target);
      if (index === -1) {
        return [];
      }
    } else {
      index = target;
    }

    if (index >= this.leaves.length) {
      return [];
    }

    const proof: MerkleProofNode[] = [];

    for (let i = 0; i < this.levels - 1; i++) {
      const levelIndex = Math.floor(index / Math.pow(2, i));
      const level = this.tree[i];
      const isRightNode = levelIndex % 2 === 0;

      if (isRightNode && levelIndex + 1 < level.length) {
        proof.push({
          position: 'right',
          data: level[levelIndex + 1],
        });
      } else if (!isRightNode) {
        proof.push({
          position: 'left',
          data: level[levelIndex - 1],
        });
      }

      // Update index for next level (matches Python: index = level_index // 2)
      index = Math.floor(levelIndex / 2);
    }

    return proof;
  }

  /**
   * Validate a proof path.
   * Walks from the target hash up the tree using the proof nodes.
   */
  static validateProof(
    proof: MerkleProofNode[],
    targetHash: string,
    merkleRoot: string,
    hashType: string = 'sha256'
  ): boolean {
    if (!proof || proof.length === 0 || !targetHash || !merkleRoot) {
      return false;
    }

    let currentHash = targetHash;

    for (const node of proof) {
      if (!node.position || !node.data) {
        return false;
      }

      let combined: string;
      if (node.position === 'left') {
        combined = node.data + currentHash;
      } else {
        combined = currentHash + node.data;
      }

      currentHash = createHash(hashType)
        .update(combined, 'utf-8')
        .digest('hex');
    }

    return currentHash === merkleRoot;
  }

  /** Get the number of leaves */
  get leafCount(): number {
    return this.leaves.length;
  }

  /** Get a specific leaf by index */
  getLeaf(index: number): string | null {
    if (index < 0 || index >= this.leaves.length) {
      return null;
    }
    return this.leaves[index];
  }
}
