/**
 * Hash utility tests with cross-language compatibility vectors.
 *
 * All expected values are generated from the Python implementation
 * to ensure TypeScript and Python produce identical results.
 */

import {
  generateProofHash,
  sha256,
  sha256Bytes,
  normalizeHash,
} from '../../src/crypto/hash';

describe('sha256', () => {
  it('should hash a simple string', () => {
    // echo -n "hello" | sha256sum
    expect(sha256('hello')).toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
    );
  });

  it('should hash an empty string', () => {
    expect(sha256('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    );
  });

  it('should hash hex-like strings as UTF-8 (not binary)', () => {
    // This is critical: Python hashes 'aabbccdd' as UTF-8 text, not as binary bytes
    expect(sha256('aabbccdd')).toBe(
      '2c5bca2c7e6e42730134edb68fa01461d95216f7742799daa1f1314c8d7e207e'
    );
  });
});

describe('sha256Bytes', () => {
  it('should hash raw bytes', () => {
    const buf = Buffer.from('hello', 'utf-8');
    expect(sha256Bytes(buf)).toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
    );
  });

  it('should hash binary data differently from string', () => {
    // 'aabb' as binary bytes (2 bytes: 0xAA, 0xBB) vs as UTF-8 string (4 bytes)
    const buf = Buffer.from('aabb', 'hex');
    const strHash = sha256('aabb');
    const binHash = sha256Bytes(buf);
    expect(strHash).not.toBe(binHash);
  });
});

describe('normalizeHash', () => {
  it('should strip 0x prefix and lowercase', () => {
    expect(normalizeHash('0xABCD1234')).toBe('abcd1234');
  });

  it('should lowercase without 0x prefix', () => {
    expect(normalizeHash('ABCD1234')).toBe('abcd1234');
  });

  it('should handle already-normalized hash', () => {
    expect(normalizeHash('abcd1234')).toBe('abcd1234');
  });

  it('should handle empty string', () => {
    expect(normalizeHash('')).toBe('');
  });
});

describe('generateProofHash', () => {
  it('should match Python generate_proof_hash output (Test vector 5)', () => {
    // From Python:
    // data = {'consent_id': 'test-123', 'user_id': 'user-456', 'purposes': ['ml_training']}
    // json.dumps(data, sort_keys=True, separators=(',', ':'))
    //   => '{"consent_id":"test-123","purposes":["ml_training"],"user_id":"user-456"}'
    // SHA-256 => 0xa1f8c195c8a8edb0370c950b8d2a3dcba46f2cd49ef8b4ad69073a93ef4e360e
    const data = {
      consent_id: 'test-123',
      user_id: 'user-456',
      purposes: ['ml_training'],
    };

    expect(generateProofHash(data)).toBe(
      '0xa1f8c195c8a8edb0370c950b8d2a3dcba46f2cd49ef8b4ad69073a93ef4e360e'
    );
  });

  it('should sort keys alphabetically', () => {
    // Same data, different insertion order — should produce same hash
    const data1 = { z: 1, a: 2, m: 3 };
    const data2 = { a: 2, m: 3, z: 1 };
    expect(generateProofHash(data1)).toBe(generateProofHash(data2));
  });

  it('should handle nested objects', () => {
    const data = {
      outer: { inner: 'value' },
      key: 'test',
    };
    // Keys at top level are sorted, nested object is serialized as-is
    const hash = generateProofHash(data);
    expect(hash.startsWith('0x')).toBe(true);
    expect(hash.length).toBe(66); // 0x + 64 hex chars
  });

  it('should handle empty object', () => {
    const hash = generateProofHash({});
    // SHA-256 of '{}'
    expect(hash.startsWith('0x')).toBe(true);
    expect(hash.length).toBe(66);
  });

  it('should produce 0x-prefixed hex string', () => {
    const hash = generateProofHash({ test: 'data' });
    expect(hash).toMatch(/^0x[a-f0-9]{64}$/);
  });

  it('should handle arrays in values', () => {
    const data = {
      purposes: ['ml_training', 'analytics'],
      data_types: ['chat_messages'],
    };
    const hash = generateProofHash(data);
    expect(hash).toMatch(/^0x[a-f0-9]{64}$/);
  });
});
