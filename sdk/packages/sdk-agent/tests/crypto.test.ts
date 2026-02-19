import { computeCommitment, computeNullifier, generateSalt } from '../src/crypto'
import { validateHex32 } from '../src/utils'

// Expected values from contracts/src/test-vectors.mjs
const BASIC = {
  datasetHash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  userId: 42,
  salt: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
  expectedCommitment: '8d8f85aa1d26b32d0e621db622b3a0d23f277b04f9b714fa137dc62ab7874823',
}

const NULLIFIER = {
  modelId: 'f0f1f2f3f4f5f6f7f8f9fafbfcfdfefff0f1f2f3f4f5f6f7f8f9fafbfcfdfeff',
  expectedNullifier: '2222c27475bf6b93c45e0f85a2b3756541683b5be975ef49f661c93e7fb5a8b3',
}

const ZERO_USER = {
  datasetHash: '0000000000000000000000000000000000000000000000000000000000000001',
  userId: 0,
  salt: '1111111111111111111111111111111111111111111111111111111111111111',
  expectedCommitment: 'b77c095a685488b5f35ac87c36b1a43a0e2bcfd0bbe743103d53cae7c96cf253',
}

const MAX_USER = {
  datasetHash: 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
  userId: 4294967295,
  salt: 'abcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcd',
  expectedCommitment: 'c9337d1e8079b6f0313c1de8e9ed47d21e401c2e547d3fb818ee684ac58ea27f',
}

const DOUBLE_SPEND = {
  modelIdA: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  modelIdB: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  expectedNullifierA: '16858663b15cec07b1ca3538bcfbdc93582d02266f9306ad3c3c297e101f1af4',
  expectedNullifierB: '64e534baa739ca797c8733b2cd630ee1846d74fd69b2ee9b29d4206d4084325d',
}

describe('computeCommitment', () => {
  it('produces correct basic commitment', () => {
    expect(computeCommitment(BASIC.datasetHash, BASIC.userId, BASIC.salt))
      .toBe(BASIC.expectedCommitment)
  })

  it('produces correct zero-user-id commitment', () => {
    expect(computeCommitment(ZERO_USER.datasetHash, ZERO_USER.userId, ZERO_USER.salt))
      .toBe(ZERO_USER.expectedCommitment)
  })

  it('produces correct max-user-id commitment', () => {
    expect(computeCommitment(MAX_USER.datasetHash, MAX_USER.userId, MAX_USER.salt))
      .toBe(MAX_USER.expectedCommitment)
  })

  it('different inputs produce different commitments', () => {
    const c1 = computeCommitment(BASIC.datasetHash, BASIC.userId, BASIC.salt)
    const c2 = computeCommitment(ZERO_USER.datasetHash, ZERO_USER.userId, ZERO_USER.salt)
    expect(c1).not.toBe(c2)
  })
})

describe('computeNullifier', () => {
  it('produces correct basic nullifier', () => {
    expect(computeNullifier(BASIC.expectedCommitment, NULLIFIER.modelId))
      .toBe(NULLIFIER.expectedNullifier)
  })

  it('nullifier differs from commitment', () => {
    const n = computeNullifier(BASIC.expectedCommitment, NULLIFIER.modelId)
    expect(n).not.toBe(BASIC.expectedCommitment)
  })

  it('different models produce different nullifiers (double-spend scenario)', () => {
    const nA = computeNullifier(BASIC.expectedCommitment, DOUBLE_SPEND.modelIdA)
    const nB = computeNullifier(BASIC.expectedCommitment, DOUBLE_SPEND.modelIdB)
    expect(nA).toBe(DOUBLE_SPEND.expectedNullifierA)
    expect(nB).toBe(DOUBLE_SPEND.expectedNullifierB)
    expect(nA).not.toBe(nB)
  })
})

describe('generateSalt', () => {
  it('produces valid Hex32', () => {
    const salt = generateSalt()
    expect(validateHex32(salt)).toBe(true)
  })

  it('produces unique values', () => {
    const a = generateSalt()
    const b = generateSalt()
    expect(a).not.toBe(b)
  })
})
