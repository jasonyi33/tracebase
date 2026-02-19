import { TracebaseClient } from './client'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

// Mock uuid
jest.mock('uuid', () => ({
  v4: jest.fn().mockReturnValue('mock-uuid'),
}))

// Mock axios
jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

// Mock OfflineQueue
jest.mock('./queue', () => {
  return {
    OfflineQueue: jest.fn().mockImplementation(() => {
      return {
        addToQueue: jest.fn().mockResolvedValue(undefined),
        getQueueLength: jest.fn().mockResolvedValue(0),
        clearQueue: jest.fn().mockResolvedValue(undefined),
        startProcessingQueue: jest.fn(),
        stopProcessing: jest.fn(),
        setConsentProcessor: jest.fn(),
      }
    }),
  }
})

describe('TracebaseClient', () => {
  const testConfig = {
    apiKey: 'test-api-key',
    baseUrl: 'https://test-api.com',
    environment: 'production' as 'production' | 'test',
    offlineQueue: true,
  }

  beforeEach(() => {
    // Reset mocks between tests
    jest.clearAllMocks()

    // Mock axios.create to return a mocked instance
    mockedAxios.create.mockReturnValue(mockedAxios as any)
  })

  it('should initialize with the provided API key', () => {
    const client = new TracebaseClient(testConfig)

    expect(mockedAxios.create).toHaveBeenCalledWith({
      baseURL: 'https://test-api.com',
      headers: {
        Authorization: 'Bearer test-api-key',
        'Content-Type': 'application/json',
        'X-Tracebase-SDK-Version': expect.any(String),
        'X-Tracebase-Environment': 'production',
      },
    })
  })

  it('should use default base URL if not provided', () => {
    const client = new TracebaseClient({
      apiKey: 'test-api-key',
    })

    expect(mockedAxios.create).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: expect.stringContaining('api.tracebase.io'),
      })
    )
  })

  it('should record consent successfully', async () => {
    // Mock API response
    const apiResponse = {
      consent_id: 'test-id',
      user_id: 'user-123',
      user_id_hash: 'hashed-user-id',
      policy_id: 'policy-123',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
      retention_period: '1_year',
      created_at: '2023-01-01T00:00:00Z',
      status: 'pending_anchor',
      revoked: false,
    }

    // Expected formatted response
    const expectedResponse = {
      consent_id: 'test-id',
      proof_url: 'https://tracebase.io/proof/test-id',
      timestamp: '2023-01-01T00:00:00Z',
      status: 'pending_anchor',
    }

    mockedAxios.post.mockResolvedValueOnce({
      data: apiResponse,
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as any,
    })

    const client = new TracebaseClient({
      apiKey: 'test-api-key',
    })

    const consentRequest = {
      user_id: 'user-123',
      policy_id: 'policy-123',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
    }

    // We'll avoid mocking navigator.onLine as it causes problems
    // Instead, we'll just test the API call directly

    const result = await client.recordConsent(consentRequest)

    expect(mockedAxios.post).toHaveBeenCalledWith('/consents', consentRequest)
    expect(result).toEqual(expectedResponse)
  })

  it('should throw error when validation fails', async () => {
    const client = new TracebaseClient({
      apiKey: 'test-api-key',
    })

    const consentRequest = {
      user_id: '',
      policy_id: 'invalid-policy',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
    }

    await expect(client.recordConsent(consentRequest)).rejects.toThrow(
      'user_id is required'
    )
  })

  describe('batchRevokeConsent', () => {
    it('should revoke multiple consents successfully', async () => {
      const apiResponse = [
        {
          consent_id: 'consent-1',
          revoked: true,
          revoked_at: '2023-01-01T00:00:00Z',
        },
        {
          consent_id: 'consent-2',
          revoked: true,
          revoked_at: '2023-01-01T00:00:01Z',
        },
      ]

      const expectedResponse = [
        {
          consent_id: 'consent-1',
          revoked: true,
          revoked_at: '2023-01-01T00:00:00Z',
          status: 'revoked',
        },
        {
          consent_id: 'consent-2',
          revoked: true,
          revoked_at: '2023-01-01T00:00:01Z',
          status: 'revoked',
        },
      ]

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.batchRevokeConsent(
        ['consent-1', 'consent-2'],
        'user_request'
      )

      expect(mockedAxios.post).toHaveBeenCalledWith('/consents/batch-revoke', {
        consent_ids: ['consent-1', 'consent-2'],
        reason: 'user_request',
      })
      expect(result).toEqual(expectedResponse)
    })

    it('should throw error when consentIds is empty array', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.batchRevokeConsent([], 'user_request')
      ).rejects.toThrow('consentIds must be a non-empty array')
    })

    it('should throw error when consentIds is null', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.batchRevokeConsent(null as any, 'user_request')
      ).rejects.toThrow('consentIds must be a non-empty array')
    })

    it('should throw error when consentIds is undefined', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.batchRevokeConsent(undefined as any, 'user_request')
      ).rejects.toThrow('consentIds must be a non-empty array')
    })

    it('should work without optional reason parameter', async () => {
      const apiResponse = [
        {
          consent_id: 'consent-1',
          revoked: true,
          revoked_at: '2023-01-01T00:00:00Z',
        },
      ]

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.batchRevokeConsent(['consent-1'])

      expect(mockedAxios.post).toHaveBeenCalledWith('/consents/batch-revoke', {
        consent_ids: ['consent-1'],
        reason: undefined,
      })
      expect(result).toHaveLength(1)
      expect(result[0].consent_id).toBe('consent-1')
    })
  })

  describe('recordAssetConsent', () => {
    it('should record asset consent with metadata', async () => {
      const apiResponse = {
        consent_id: 'test-asset-consent-id',
        created_at: '2023-01-01T00:00:00Z',
        status: 'pending_anchor',
      }

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.recordAssetConsent({
        user_id: 'user-123',
        policy_id: 'policy-123',
        purposes: ['ml_training'],
        data_types: ['generated_content'],
        asset_metadata: {
          source_url: 'https://example.com/images/photo.jpg',
          asset_id: 'img-abc123',
          asset_type: 'image',
          content_hash: 'sha256:e3b0c44298fc1c149afbf4c8996fb924',
        },
      })

      expect(mockedAxios.post).toHaveBeenCalledWith('/consents', {
        user_id: 'user-123',
        policy_id: 'policy-123',
        purposes: ['ml_training'],
        data_types: ['generated_content'],
        retention_period: undefined,
        source_url: 'https://example.com/images/photo.jpg',
        asset_id: 'img-abc123',
        asset_type: 'image',
        content_hash: 'sha256:e3b0c44298fc1c149afbf4c8996fb924',
        asset_metadata: undefined,
      })

      expect(result.consent_id).toBe('test-asset-consent-id')
      expect(result.proof_url).toBe(
        'https://tracebase.io/proof/test-asset-consent-id'
      )
    })

    it('should throw error when asset_metadata is missing', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.recordAssetConsent({
          user_id: 'user-123',
          policy_id: 'policy-123',
          purposes: ['ml_training'],
          data_types: ['generated_content'],
          asset_metadata: undefined as any,
        })
      ).rejects.toThrow('asset_metadata is required for asset consent')
    })

    it('should throw error when asset_id is missing', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.recordAssetConsent({
          user_id: 'user-123',
          policy_id: 'policy-123',
          purposes: ['ml_training'],
          data_types: ['generated_content'],
          asset_metadata: {
            source_url: 'https://example.com/image.jpg',
            asset_type: 'image',
          },
        })
      ).rejects.toThrow('asset_metadata.asset_id is required')
    })

    it('should include custom_metadata in asset_metadata field', async () => {
      const apiResponse = {
        consent_id: 'test-id',
        created_at: '2023-01-01T00:00:00Z',
        status: 'pending_anchor',
      }

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await client.recordAssetConsent({
        user_id: 'user-123',
        policy_id: 'policy-123',
        purposes: ['ml_training'],
        data_types: ['generated_content'],
        asset_metadata: {
          asset_id: 'img-123',
          asset_type: 'image',
          custom_metadata: {
            dimensions: '1920x1080',
            format: 'jpeg',
          },
        },
      })

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/consents',
        expect.objectContaining({
          asset_id: 'img-123',
          asset_type: 'image',
          asset_metadata: {
            dimensions: '1920x1080',
            format: 'jpeg',
          },
        })
      )
    })
  })

  describe('verifyAssetConsent', () => {
    it('should verify asset consent successfully', async () => {
      const apiResponse = {
        verified: true,
        asset_id: 'img-123',
        consent_id: 'consent-456',
        status: 'anchored',
        purposes: ['ml_training'],
        data_types: ['generated_content'],
        blockchain_tx_id: 'tx-789',
      }

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.verifyAssetConsent(
        'img-123',
        ['ml_training'],
        ['generated_content']
      )

      expect(mockedAxios.post).toHaveBeenCalledWith('/consents/verify-asset', {
        asset_id: 'img-123',
        required_purposes: ['ml_training'],
        required_data_types: ['generated_content'],
      })

      expect(result.verified).toBe(true)
      expect(result.asset_id).toBe('img-123')
      expect(result.consent_id).toBe('consent-456')
    })

    it('should throw error when assetId is empty', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.verifyAssetConsent('', ['ml_training'], ['generated_content'])
      ).rejects.toThrow('assetId is required')
    })
  })

  describe('batchVerifyAssets', () => {
    it('should verify multiple assets successfully', async () => {
      const apiResponse = {
        total: 3,
        verified_count: 2,
        failed_count: 1,
        verified_assets: ['img-1', 'img-2'],
        failed_assets: ['img-3'],
        details: {
          'img-1': { verified: true, asset_id: 'img-1', consent_id: 'c1' },
          'img-2': { verified: true, asset_id: 'img-2', consent_id: 'c2' },
          'img-3': {
            verified: false,
            asset_id: 'img-3',
            reason: 'no_consent_found',
          },
        },
      }

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.batchVerifyAssets({
        asset_ids: ['img-1', 'img-2', 'img-3'],
        required_purposes: ['ml_training'],
        required_data_types: ['generated_content'],
      })

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/consents/batch-verify-assets',
        {
          asset_ids: ['img-1', 'img-2', 'img-3'],
          required_purposes: ['ml_training'],
          required_data_types: ['generated_content'],
        }
      )

      expect(result.total).toBe(3)
      expect(result.verified_count).toBe(2)
      expect(result.failed_count).toBe(1)
      expect(result.verified_assets).toContain('img-1')
      expect(result.failed_assets).toContain('img-3')
    })

    it('should throw error when asset_ids is empty', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(
        client.batchVerifyAssets({
          asset_ids: [],
          required_purposes: ['ml_training'],
          required_data_types: ['generated_content'],
        })
      ).rejects.toThrow('asset_ids must be a non-empty array')
    })
  })

  describe('getConsentByAsset', () => {
    it('should get consent by asset ID', async () => {
      const apiResponse = {
        consent_id: 'consent-123',
        user_id: 'user-456',
        user_id_hash: 'hash-789',
        policy_id: 'policy-abc',
        purposes: ['ml_training'],
        data_types: ['generated_content'],
        retention_period: '2_years',
        created_at: '2023-01-01T00:00:00Z',
        status: 'anchored',
        revoked: false,
      }

      mockedAxios.get.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.getConsentByAsset('img-123')

      expect(mockedAxios.get).toHaveBeenCalledWith('/consents/asset/img-123')
      expect(result?.consent_id).toBe('consent-123')
    })

    it('should return null when asset not found', async () => {
      mockedAxios.get.mockRejectedValueOnce({ code: '404' })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.getConsentByAsset('non-existent')

      expect(result).toBeNull()
    })

    it('should throw error when assetId is empty', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(client.getConsentByAsset('')).rejects.toThrow(
        'assetId is required'
      )
    })
  })

  describe('getConsentByContentHash', () => {
    it('should get consent by content hash', async () => {
      const apiResponse = {
        consent_id: 'consent-123',
        user_id: 'user-456',
        user_id_hash: 'hash-789',
        policy_id: 'policy-abc',
        purposes: ['ml_training'],
        data_types: ['generated_content'],
        retention_period: '2_years',
        created_at: '2023-01-01T00:00:00Z',
        status: 'anchored',
        revoked: false,
      }

      mockedAxios.get.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      })

      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      const result = await client.getConsentByContentHash('sha256:abc123')

      expect(mockedAxios.get).toHaveBeenCalledWith(
        '/consents/content-hash/sha256:abc123'
      )
      expect(result?.consent_id).toBe('consent-123')
    })

    it('should throw error when contentHash is empty', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key',
      })

      await expect(client.getConsentByContentHash('')).rejects.toThrow(
        'contentHash is required'
      )
    })
  })
})
