import { TracebaseClient } from './client';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

// Mock uuid
jest.mock('uuid', () => ({
  v4: jest.fn().mockReturnValue('mock-uuid')
}));

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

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
        setConsentProcessor: jest.fn()
      };
    })
  };
});

describe('TracebaseClient', () => {
  const testConfig = {
    apiKey: 'test-api-key',
    baseUrl: 'https://test-api.com',
    environment: 'production' as 'production' | 'test',
    offlineQueue: true
  };
  
  beforeEach(() => {
    // Reset mocks between tests
    jest.clearAllMocks();
    
    // Mock axios.create to return a mocked instance
    mockedAxios.create.mockReturnValue(mockedAxios as any);
  });
  
  it('should initialize with the provided API key', () => {
    const client = new TracebaseClient(testConfig);
    
    expect(mockedAxios.create).toHaveBeenCalledWith({
      baseURL: 'https://test-api.com',
      headers: {
        'Authorization': 'Bearer test-api-key',
        'Content-Type': 'application/json',
        'X-Tracebase-SDK-Version': expect.any(String),
        'X-Tracebase-Environment': 'production'
      }
    });
  });
  
  it('should use default base URL if not provided', () => {
    const client = new TracebaseClient({
      apiKey: 'test-api-key'
    });
    
    expect(mockedAxios.create).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: expect.stringContaining('api.tracebase.io')
      })
    );
  });
  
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
      revoked: false
    };
    
    // Expected formatted response
    const expectedResponse = {
      consent_id: 'test-id',
      proof_url: 'https://tracebase.io/proof/test-id',
      timestamp: '2023-01-01T00:00:00Z',
      status: 'pending_anchor'
    };
    
    mockedAxios.post.mockResolvedValueOnce({ 
      data: apiResponse,
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as any
    });
    
    const client = new TracebaseClient({
      apiKey: 'test-api-key'
    });
    
    const consentRequest = {
      user_id: 'user-123',
      policy_id: 'policy-123',
      purposes: ['ml_training'],
      data_types: ['chat_messages']
    };
    
    // We'll avoid mocking navigator.onLine as it causes problems
    // Instead, we'll just test the API call directly
    
    const result = await client.recordConsent(consentRequest);
    
    expect(mockedAxios.post).toHaveBeenCalledWith('/consents', consentRequest);
    expect(result).toEqual(expectedResponse);
  });
  
  it('should throw error when validation fails', async () => {
    const client = new TracebaseClient({
      apiKey: 'test-api-key'
    });
    
    const consentRequest = {
      user_id: '',
      policy_id: 'invalid-policy',
      purposes: ['ml_training'],
      data_types: ['chat_messages']
    };
    
    await expect(client.recordConsent(consentRequest)).rejects.toThrow('user_id is required');
  });

  describe('batchRevokeConsent', () => {
    it('should revoke multiple consents successfully', async () => {
      const apiResponse = [
        {
          consent_id: 'consent-1',
          revoked: true,
          revoked_at: '2023-01-01T00:00:00Z'
        },
        {
          consent_id: 'consent-2',
          revoked: true,
          revoked_at: '2023-01-01T00:00:01Z'
        }
      ];

      const expectedResponse = [
        {
          consent_id: 'consent-1',
          revoked: true,
          revoked_at: '2023-01-01T00:00:00Z',
          status: 'revoked'
        },
        {
          consent_id: 'consent-2',
          revoked: true,
          revoked_at: '2023-01-01T00:00:01Z',
          status: 'revoked'
        }
      ];

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const client = new TracebaseClient({
        apiKey: 'test-api-key'
      });

      const result = await client.batchRevokeConsent(['consent-1', 'consent-2'], 'user_request');

      expect(mockedAxios.post).toHaveBeenCalledWith('/consents/batch-revoke', {
        consent_ids: ['consent-1', 'consent-2'],
        reason: 'user_request'
      });
      expect(result).toEqual(expectedResponse);
    });

    it('should throw error when consentIds is empty array', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key'
      });

      await expect(client.batchRevokeConsent([], 'user_request')).rejects.toThrow('consentIds must be a non-empty array');
    });

    it('should throw error when consentIds is null', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key'
      });

      await expect(client.batchRevokeConsent(null as any, 'user_request')).rejects.toThrow('consentIds must be a non-empty array');
    });

    it('should throw error when consentIds is undefined', async () => {
      const client = new TracebaseClient({
        apiKey: 'test-api-key'
      });

      await expect(client.batchRevokeConsent(undefined as any, 'user_request')).rejects.toThrow('consentIds must be a non-empty array');
    });

    it('should work without optional reason parameter', async () => {
      const apiResponse = [
        {
          consent_id: 'consent-1',
          revoked: true,
          revoked_at: '2023-01-01T00:00:00Z'
        }
      ];

      mockedAxios.post.mockResolvedValueOnce({
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any
      });

      const client = new TracebaseClient({
        apiKey: 'test-api-key'
      });

      const result = await client.batchRevokeConsent(['consent-1']);

      expect(mockedAxios.post).toHaveBeenCalledWith('/consents/batch-revoke', {
        consent_ids: ['consent-1'],
        reason: undefined
      });
      expect(result).toHaveLength(1);
      expect(result[0].consent_id).toBe('consent-1');
    });
  });
});
