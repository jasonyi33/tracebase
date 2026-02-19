const HEX_REGEX = /^[0-9a-fA-F]{64}$/

export function validateHex32(s: string): boolean {
  return HEX_REGEX.test(s)
}

export function validateUserId(n: number): boolean {
  return Number.isInteger(n) && n >= 0 && n <= 0xFFFFFFFF
}

export function hexToBuffer(hex: string): Buffer {
  return Buffer.from(hex, 'hex')
}

export function uint32ToLE(n: number): Buffer {
  const buf = Buffer.alloc(4)
  buf.writeUInt32LE(n >>> 0)
  return buf
}

export function bufferToHex(buf: Buffer): string {
  return buf.toString('hex')
}
