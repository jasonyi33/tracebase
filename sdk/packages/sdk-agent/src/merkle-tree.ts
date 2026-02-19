import { createHash } from 'node:crypto'
import type { MerkleProofNode } from './types'

/**
 * Hash a pair of hex strings using SHA-256.
 * Matches Python: hashlib.sha256((left + right).encode('utf-8')).hexdigest()
 * This is STRING concatenation hashed as UTF-8, NOT binary concatenation.
 */
function hashPair(left: string, right: string): string {
  return createHash('sha256').update(left + right, 'utf-8').digest('hex')
}

export class MerkleTree {
  private leaves: string[] = []
  private tree: string[][] = []
  private isReady = false

  reset(): void {
    this.leaves = []
    this.tree = []
    this.isReady = false
  }

  addLeaf(value: string, doHash = true): void {
    if (doHash) {
      value = createHash('sha256').update(value, 'utf-8').digest('hex')
    }
    this.leaves.push(value)
    this.isReady = false
  }

  addLeaves(values: string[], doHash = true): void {
    for (const v of values) {
      this.addLeaf(v, doHash)
    }
  }

  makeTree(): boolean {
    if (this.leaves.length === 0) return false

    this.isReady = false
    this.tree = [this.leaves.slice()]
    let levelCount = this.leaves.length

    while (levelCount > 1) {
      const currentLevel = this.tree[this.tree.length - 1]
      const nextLevel: string[] = []

      for (let i = 0; i < levelCount; i += 2) {
        if (i + 1 < levelCount) {
          nextLevel.push(hashPair(currentLevel[i], currentLevel[i + 1]))
        } else {
          // Odd leaf: promoted as-is (NOT duplicated+hashed)
          nextLevel.push(currentLevel[i])
        }
      }

      this.tree.push(nextLevel)
      levelCount = nextLevel.length
    }

    this.isReady = true
    return true
  }

  getMerkleRoot(): string | null {
    if (!this.isReady) {
      this.makeTree()
    }
    if (this.isReady && this.tree.length > 0) {
      return this.tree[this.tree.length - 1][0]
    }
    return null
  }

  getProof(target: number | string): MerkleProofNode[] {
    if (!this.isReady) return []

    let index: number
    if (typeof target === 'string') {
      index = this.leaves.indexOf(target)
      if (index === -1) return []
    } else {
      index = target
    }

    if (index >= this.leaves.length) return []

    const proof: MerkleProofNode[] = []
    for (let i = 0; i < this.tree.length - 1; i++) {
      const levelIndex = Math.floor(index / Math.pow(2, i))
      const level = this.tree[i]
      const isRightNode = levelIndex % 2 === 0

      if (isRightNode && levelIndex + 1 < level.length) {
        proof.push({ direction: 'right', data: level[levelIndex + 1] })
      } else if (!isRightNode) {
        proof.push({ direction: 'left', data: level[levelIndex - 1] })
      }

      index = Math.floor(levelIndex / 2)
    }

    return proof
  }

  static validateProof(proof: MerkleProofNode[], targetHash: string, root: string): boolean {
    if (!proof || proof.length === 0 || !targetHash || !root) return false

    let currentHash = targetHash
    for (const node of proof) {
      if (!node.direction || !node.data) return false

      if (node.direction === 'left') {
        currentHash = hashPair(node.data, currentHash)
      } else {
        currentHash = hashPair(currentHash, node.data)
      }
    }

    return currentHash === root
  }
}
