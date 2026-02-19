import { MerkleTree } from '../src/merkle-tree'

// Pre-computed Python test vectors (CustomMerkleTools)
const LEAF_A = 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb'
const LEAF_B = '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d'
const LEAF_C = '2e7d2c03a9507ae265ecf5b5356885a53393a2029d241394997265a1a25aefc6'
const LEAF_D = '18ac3e7343f016890c510e93f935261169d9e3f565436429830faf0934f4f8e4'
const ROOT_2LEAF = '62af5c3cb8da3e4f25061e829ebeea5c7513c54949115b1acc225930a90154da'
const ROOT_3LEAF = 'd71dc32fa2cd95be60b32dbb3e63009fa8064407ee19f457c92a09a5ff841a8a'
const ROOT_4LEAF = '58c89d709329eb37285837b042ab6ff72c7c8f74de0446b091b6a0131c102cfd'
const HASH_CD = 'd3a0f1c792ccf7f1708d5422696263e35755a86917ea76ef9242bd4a8cf4891a'

describe('MerkleTree', () => {
  let tree: MerkleTree

  beforeEach(() => {
    tree = new MerkleTree()
  })

  describe('empty tree', () => {
    it('returns null root', () => {
      expect(tree.getMerkleRoot()).toBeNull()
    })

    it('makeTree returns false', () => {
      expect(tree.makeTree()).toBe(false)
    })
  })

  describe('single-leaf tree', () => {
    it('root equals the single leaf hash', () => {
      tree.addLeaf('a')
      tree.makeTree()
      expect(tree.getMerkleRoot()).toBe(LEAF_A)
    })
  })

  describe('2-leaf tree', () => {
    beforeEach(() => {
      tree.addLeaves(['a', 'b'])
      tree.makeTree()
    })

    it('produces correct root', () => {
      expect(tree.getMerkleRoot()).toBe(ROOT_2LEAF)
    })

    it('generates proof for first leaf', () => {
      const proof = tree.getProof(0)
      expect(proof).toEqual([{ direction: 'right', data: LEAF_B }])
    })

    it('generates proof for second leaf', () => {
      const proof = tree.getProof(1)
      expect(proof).toEqual([{ direction: 'left', data: LEAF_A }])
    })
  })

  describe('3-leaf tree (odd promotion)', () => {
    beforeEach(() => {
      tree.addLeaves(['a', 'b', 'c'])
      tree.makeTree()
    })

    it('produces correct root with odd-leaf promotion', () => {
      expect(tree.getMerkleRoot()).toBe(ROOT_3LEAF)
    })
  })

  describe('4-leaf tree', () => {
    beforeEach(() => {
      tree.addLeaves(['a', 'b', 'c', 'd'])
      tree.makeTree()
    })

    it('produces correct root', () => {
      expect(tree.getMerkleRoot()).toBe(ROOT_4LEAF)
    })

    it('generates correct proof for leaf a', () => {
      const proof = tree.getProof(0)
      expect(proof).toEqual([
        { direction: 'right', data: LEAF_B },
        { direction: 'right', data: HASH_CD },
      ])
    })
  })

  describe('doHash=false (pre-hashed leaves)', () => {
    it('uses leaves as-is without hashing', () => {
      tree.addLeaf(LEAF_A, false)
      tree.addLeaf(LEAF_B, false)
      tree.makeTree()
      expect(tree.getMerkleRoot()).toBe(ROOT_2LEAF)
    })
  })

  describe('lookup by hash string', () => {
    it('finds proof by hash', () => {
      tree.addLeaves(['a', 'b'])
      tree.makeTree()
      const proof = tree.getProof(LEAF_A)
      expect(proof).toEqual([{ direction: 'right', data: LEAF_B }])
    })

    it('returns empty array for non-existent hash', () => {
      tree.addLeaves(['a', 'b'])
      tree.makeTree()
      expect(tree.getProof('0000')).toEqual([])
    })
  })

  describe('proof validation', () => {
    it('validates a correct proof', () => {
      tree.addLeaves(['a', 'b', 'c', 'd'])
      tree.makeTree()
      const proof = tree.getProof(0)
      expect(MerkleTree.validateProof(proof, LEAF_A, ROOT_4LEAF)).toBe(true)
    })

    it('rejects proof with wrong root', () => {
      tree.addLeaves(['a', 'b', 'c', 'd'])
      tree.makeTree()
      const proof = tree.getProof(0)
      expect(MerkleTree.validateProof(proof, LEAF_A, 'deadbeef'.repeat(8))).toBe(false)
    })

    it('rejects proof with wrong target', () => {
      tree.addLeaves(['a', 'b', 'c', 'd'])
      tree.makeTree()
      const proof = tree.getProof(0)
      expect(MerkleTree.validateProof(proof, LEAF_C, ROOT_4LEAF)).toBe(false)
    })

    it('rejects empty proof', () => {
      expect(MerkleTree.validateProof([], LEAF_A, ROOT_4LEAF)).toBe(false)
    })

    it('rejects null inputs', () => {
      expect(MerkleTree.validateProof([], '', '')).toBe(false)
    })

    it('round-trips all leaves in a 4-leaf tree', () => {
      tree.addLeaves(['a', 'b', 'c', 'd'])
      tree.makeTree()
      const leaves = [LEAF_A, LEAF_B, LEAF_C, LEAF_D]
      for (let i = 0; i < 4; i++) {
        const proof = tree.getProof(i)
        expect(MerkleTree.validateProof(proof, leaves[i], ROOT_4LEAF)).toBe(true)
      }
    })
  })

  describe('reset', () => {
    it('clears the tree state', () => {
      tree.addLeaves(['a', 'b'])
      tree.makeTree()
      expect(tree.getMerkleRoot()).toBe(ROOT_2LEAF)

      tree.reset()
      expect(tree.getMerkleRoot()).toBeNull()
    })
  })

  describe('getMerkleRoot auto-builds', () => {
    it('builds tree automatically if not yet built', () => {
      tree.addLeaves(['a', 'b'])
      expect(tree.getMerkleRoot()).toBe(ROOT_2LEAF)
    })
  })
})
