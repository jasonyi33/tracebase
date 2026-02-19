import { validateHex32, validateUserId, hexToBuffer, uint32ToLE, bufferToHex } from '../src/utils'

describe('validateHex32', () => {
  it('accepts valid 64-char hex string', () => {
    expect(validateHex32('a'.repeat(64))).toBe(true)
  })

  it('accepts mixed case hex', () => {
    expect(validateHex32('aAbBcCdDeEfF0011223344556677889900aAbBcCdDeEfF001122334455667788')).toBe(true)
  })

  it('rejects empty string', () => {
    expect(validateHex32('')).toBe(false)
  })

  it('rejects too-short hex', () => {
    expect(validateHex32('abcdef')).toBe(false)
  })

  it('rejects too-long hex', () => {
    expect(validateHex32('a'.repeat(65))).toBe(false)
  })

  it('rejects odd-length hex', () => {
    expect(validateHex32('a'.repeat(63))).toBe(false)
  })

  it('rejects non-hex characters', () => {
    expect(validateHex32('g'.repeat(64))).toBe(false)
  })

  it('rejects hex with 0x prefix', () => {
    expect(validateHex32('0x' + 'a'.repeat(62))).toBe(false)
  })
})

describe('validateUserId', () => {
  it('accepts 0', () => {
    expect(validateUserId(0)).toBe(true)
  })

  it('accepts max uint32', () => {
    expect(validateUserId(0xFFFFFFFF)).toBe(true)
  })

  it('accepts typical value', () => {
    expect(validateUserId(42)).toBe(true)
  })

  it('rejects negative', () => {
    expect(validateUserId(-1)).toBe(false)
  })

  it('rejects float', () => {
    expect(validateUserId(1.5)).toBe(false)
  })

  it('rejects above max uint32', () => {
    expect(validateUserId(0x100000000)).toBe(false)
  })

  it('rejects NaN', () => {
    expect(validateUserId(NaN)).toBe(false)
  })

  it('rejects Infinity', () => {
    expect(validateUserId(Infinity)).toBe(false)
  })
})

describe('hexToBuffer', () => {
  it('converts hex string to buffer', () => {
    const buf = hexToBuffer('deadbeef')
    expect(buf).toEqual(Buffer.from([0xde, 0xad, 0xbe, 0xef]))
  })

  it('converts empty string to empty buffer', () => {
    expect(hexToBuffer('')).toEqual(Buffer.alloc(0))
  })
})

describe('uint32ToLE', () => {
  it('encodes 0 as 4 zero bytes', () => {
    expect(uint32ToLE(0)).toEqual(Buffer.from([0, 0, 0, 0]))
  })

  it('encodes 42 as little-endian', () => {
    expect(uint32ToLE(42)).toEqual(Buffer.from([42, 0, 0, 0]))
  })

  it('encodes max uint32', () => {
    expect(uint32ToLE(0xFFFFFFFF)).toEqual(Buffer.from([0xFF, 0xFF, 0xFF, 0xFF]))
  })

  it('encodes 256 correctly', () => {
    expect(uint32ToLE(256)).toEqual(Buffer.from([0, 1, 0, 0]))
  })
})

describe('bufferToHex', () => {
  it('converts buffer to lowercase hex', () => {
    expect(bufferToHex(Buffer.from([0xDE, 0xAD]))).toBe('dead')
  })

  it('converts empty buffer to empty string', () => {
    expect(bufferToHex(Buffer.alloc(0))).toBe('')
  })
})
