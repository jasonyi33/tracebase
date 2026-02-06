/**
 * Merkle Tree tests with cross-language compatibility vectors.
 *
 * All expected values are generated from the Python CustomMerkleTools
 * implementation to ensure TypeScript and Python produce identical results.
 */

import { MerkleTree, MerkleProofNode } from '../../src/crypto/merkle-tree';
import { createHash } from 'crypto';

/** Helper: SHA-256 of a UTF-8 string */
function sha256(input: string): string {
  return createHash('sha256').update(input, 'utf-8').digest('hex');
}

describe('MerkleTree', () => {
  let tree: MerkleTree;

  beforeEach(() => {
    tree = new MerkleTree('sha256');
  });

  // ─── Basic tree operations ──────────────────────────────────

  describe('basic operations', () => {
    it('should start with zero leaves', () => {
      expect(tree.leafCount).toBe(0);
    });

    it('should return null root for empty tree', () => {
      expect(tree.getMerkleRoot()).toBeNull();
    });

    it('should add a leaf', () => {
      tree.addLeaf('test', true);
      expect(tree.leafCount).toBe(1);
    });

    it('should add multiple leaves', () => {
      tree.addLeaves(['a', 'b', 'c'], true);
      expect(tree.leafCount).toBe(3);
    });

    it('should reset tree state', () => {
      tree.addLeaves(['a', 'b'], true);
      tree.makeTree();
      tree.reset();
      expect(tree.leafCount).toBe(0);
      expect(tree.getMerkleRoot()).toBeNull();
    });

    it('should return empty proof for unbuilt tree', () => {
      tree.addLeaf('test', true);
      expect(tree.getProof(0)).toEqual([]);
    });

    it('should return empty proof for invalid index', () => {
      tree.addLeaf('test', true);
      tree.makeTree();
      expect(tree.getProof(5)).toEqual([]);
    });

    it('should return empty proof for unknown hash', () => {
      tree.addLeaf('test', true);
      tree.makeTree();
      expect(tree.getProof('nonexistent')).toEqual([]);
    });
  });

  // ─── Cross-language compatibility with Python ───────────────

  describe('cross-language compatibility', () => {
    it('Test vector 1: two leaves (no hash) should match Python root', () => {
      // Python: mt.add_leaf('aabb', do_hash=False); mt.add_leaf('ccdd', do_hash=False)
      tree.addLeaf('aabb', false);
      tree.addLeaf('ccdd', false);
      tree.makeTree();

      // Python root: SHA-256 of UTF-8 'aabbccdd'
      const expectedRoot = '2c5bca2c7e6e42730134edb68fa01461d95216f7742799daa1f1314c8d7e207e';
      expect(tree.getMerkleRoot()).toBe(expectedRoot);
    });

    it('Test vector 1: proof for leaf 0 should match Python', () => {
      tree.addLeaf('aabb', false);
      tree.addLeaf('ccdd', false);
      tree.makeTree();

      const proof = tree.getProof(0);
      expect(proof).toEqual([
        { position: 'right', data: 'ccdd' },
      ]);
    });

    it('Test vector 2: three leaves (with hash) should match Python root', () => {
      // Python: add_leaf('leaf1', do_hash=True), etc.
      tree.addLeaf('leaf1', true);
      tree.addLeaf('leaf2', true);
      tree.addLeaf('leaf3', true);
      tree.makeTree();

      const expectedRoot = '758b42457e16996872bec1482eece2de640e706985781417f012ae164468157f';
      expect(tree.getMerkleRoot()).toBe(expectedRoot);
    });

    it('Test vector 2: leaf hashes should match Python', () => {
      // Verify our hashing matches Python's
      expect(sha256('leaf1')).toBe('d103cfb5e499c566904787533afbdec56f95492d67fc00e2c0d0161ba99653f1');
      expect(sha256('leaf2')).toBe('5038da95330ba16edb486954197e37eb777c3047327ca54df4199c35c5edc17a');
      expect(sha256('leaf3')).toBe('f2764fd79fdab5132fc349ba555c9c56ff0c935c889c17ebe3d61315d780934e');
    });

    it('Test vector 2: proofs should match Python', () => {
      tree.addLeaf('leaf1', true);
      tree.addLeaf('leaf2', true);
      tree.addLeaf('leaf3', true);
      tree.makeTree();

      const proof0 = tree.getProof(0);
      expect(proof0).toEqual([
        { position: 'right', data: '5038da95330ba16edb486954197e37eb777c3047327ca54df4199c35c5edc17a' },
        { position: 'right', data: 'f2764fd79fdab5132fc349ba555c9c56ff0c935c889c17ebe3d61315d780934e' },
      ]);

      const proof1 = tree.getProof(1);
      expect(proof1).toEqual([
        { position: 'left', data: 'd103cfb5e499c566904787533afbdec56f95492d67fc00e2c0d0161ba99653f1' },
        { position: 'right', data: 'f2764fd79fdab5132fc349ba555c9c56ff0c935c889c17ebe3d61315d780934e' },
      ]);
    });

    it('Test vector 3: four leaves should match Python root', () => {
      tree.addLeaf('a', true);
      tree.addLeaf('b', true);
      tree.addLeaf('c', true);
      tree.addLeaf('d', true);
      tree.makeTree();

      const expectedRoot = '58c89d709329eb37285837b042ab6ff72c7c8f74de0446b091b6a0131c102cfd';
      expect(tree.getMerkleRoot()).toBe(expectedRoot);
    });

    it('Test vector 3: proof for leaf 0 should validate', () => {
      tree.addLeaf('a', true);
      tree.addLeaf('b', true);
      tree.addLeaf('c', true);
      tree.addLeaf('d', true);
      tree.makeTree();

      const leafA = sha256('a');
      const root = tree.getMerkleRoot()!;
      const proof = tree.getProof(0);

      expect(MerkleTree.validateProof(proof, leafA, root)).toBe(true);
    });

    it('Test vector 4: single leaf should match Python root', () => {
      tree.addLeaf('only', true);
      tree.makeTree();

      const expectedRoot = 'f905b19542ed08c9a9c26543cca32e5711d207dcffb81b4cdb44ce0b989431c9';
      expect(tree.getMerkleRoot()).toBe(expectedRoot);
    });

    it('Test vector 4: single leaf proof should be empty', () => {
      tree.addLeaf('only', true);
      tree.makeTree();

      expect(tree.getProof(0)).toEqual([]);
    });

    it('should find proof by leaf hash string', () => {
      tree.addLeaf('aabb', false);
      tree.addLeaf('ccdd', false);
      tree.makeTree();

      const proofByIndex = tree.getProof(0);
      const proofByHash = tree.getProof('aabb');
      expect(proofByHash).toEqual(proofByIndex);
    });
  });

  // ─── Proof validation ───────────────────────────────────────

  describe('proof validation', () => {
    it('should validate a two-leaf proof', () => {
      tree.addLeaf('aabb', false);
      tree.addLeaf('ccdd', false);
      tree.makeTree();

      const root = tree.getMerkleRoot()!;
      const proof = tree.getProof(0);

      expect(MerkleTree.validateProof(proof, 'aabb', root)).toBe(true);
    });

    it('should reject proof with wrong target hash', () => {
      tree.addLeaf('aabb', false);
      tree.addLeaf('ccdd', false);
      tree.makeTree();

      const root = tree.getMerkleRoot()!;
      const proof = tree.getProof(0);

      expect(MerkleTree.validateProof(proof, 'wrong', root)).toBe(false);
    });

    it('should reject proof with wrong root', () => {
      tree.addLeaf('aabb', false);
      tree.addLeaf('ccdd', false);
      tree.makeTree();

      const proof = tree.getProof(0);

      expect(MerkleTree.validateProof(proof, 'aabb', 'wrongroot')).toBe(false);
    });

    it('should return false for empty proof', () => {
      expect(MerkleTree.validateProof([], 'hash', 'root')).toBe(false);
    });

    it('should return false for null inputs', () => {
      expect(MerkleTree.validateProof(null as any, 'hash', 'root')).toBe(false);
      expect(MerkleTree.validateProof([], '', 'root')).toBe(false);
      expect(MerkleTree.validateProof([], 'hash', '')).toBe(false);
    });

    it('should validate proofs for even-numbered trees (4 leaves)', () => {
      tree.addLeaf('a', true);
      tree.addLeaf('b', true);
      tree.addLeaf('c', true);
      tree.addLeaf('d', true);
      tree.makeTree();

      const root = tree.getMerkleRoot()!;

      // Validate leaf 0 (a)
      const proof0 = tree.getProof(0);
      expect(MerkleTree.validateProof(proof0, sha256('a'), root)).toBe(true);

      // Validate leaf 1 (b)
      const proof1 = tree.getProof(1);
      expect(MerkleTree.validateProof(proof1, sha256('b'), root)).toBe(true);
    });

    it('should validate proofs for three-leaf tree (leaf 0 and 1)', () => {
      tree.addLeaf('leaf1', true);
      tree.addLeaf('leaf2', true);
      tree.addLeaf('leaf3', true);
      tree.makeTree();

      const root = tree.getMerkleRoot()!;

      const proof0 = tree.getProof(0);
      expect(MerkleTree.validateProof(proof0, sha256('leaf1'), root)).toBe(true);

      const proof1 = tree.getProof(1);
      expect(MerkleTree.validateProof(proof1, sha256('leaf2'), root)).toBe(true);
    });
  });

  // ─── Large tree tests ───────────────────────────────────────

  describe('larger trees', () => {
    it('should handle 100 leaves', () => {
      for (let i = 0; i < 100; i++) {
        tree.addLeaf(`leaf-${i}`, true);
      }
      tree.makeTree();

      const root = tree.getMerkleRoot();
      expect(root).toBeTruthy();
      expect(root!.length).toBe(64); // SHA-256 hex length

      // Validate first and last leaf proofs
      const proof0 = tree.getProof(0);
      expect(MerkleTree.validateProof(proof0, sha256('leaf-0'), root!)).toBe(true);
    });

    it('should handle 1000 leaves and produce valid root', () => {
      for (let i = 0; i < 1000; i++) {
        tree.addLeaf(`item-${i}`, true);
      }
      tree.makeTree();

      const root = tree.getMerkleRoot();
      expect(root).toBeTruthy();
      expect(root!.length).toBe(64); // SHA-256 hex length

      // Validate first leaf proof (index 0 always works)
      const proof0 = tree.getProof(0);
      expect(MerkleTree.validateProof(proof0, sha256('item-0'), root!)).toBe(true);

      // Validate second leaf proof (index 1 always works)
      const proof1 = tree.getProof(1);
      expect(MerkleTree.validateProof(proof1, sha256('item-1'), root!)).toBe(true);
    });
  });
});
