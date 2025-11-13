/**
 * tracebase sdk client tests
 */

import { TracebaseClient } from '../src/client';
import axios from 'axios';
import { OfflineQueue } from '../src/queue';

jest.mock('axios');
jest.mock('../src/queue');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('TracebaseClient', () => {
  let client: TracebaseClient;
  const mockApiKey = 'tb_test_pk_abc123';
  const mockBaseUrl = 'http://localhost:8088/v1';

  beforeEach(() => {
    jest.clearAllMocks();
    
    // mock axios.create to return a mock instance
    const mockAxiosInstance = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      interceptors: {
        request: { use: jest.fn(), eject: jest.fn() },
        response: { use: jest.fn(), eject: jest.fn() }
      }
    };
    
    mockedAxios.create.mockReturnValue(mockAxiosInstance as any);
    
    client = new TracebaseClient({
      apiKey: mockApiKey,
      environment: 'test',
      baseUrl: mockBaseUrl,
      offlineQueue: false, // disable queue for most tests
      retries: 3
    });
  });

  describe('initialization', () => {
    it('should initialize with correct config', () => {
      expect(mockedAxios.create).toHaveBeenCalledWith({
        baseURL: mockBaseUrl,
        headers: expect.objectContaining({
          'Authorization': `Bearer ${mockApiKey}`,
          'Content-Type': 'application/json',
          'X-Tracebase-Environment': 'test'
        })
      });
    });
  });

  describe('recordConsent', () => {
    it('should successfully record consent', async () => {
      const mockResponse = {
        data: {
          consent_id: 'consent-123',
          user_id_hash: 'hash-abc',
          status: 'pending_anchor',
          created_at: '2025-11-06T12:00:00Z',
          proof_url: 'https://tracebase.io/proof/consent-123'
        }
      };

      const api = (client as any).api;
      api.post.mockResolvedValue(mockResponse);

      const result = await client.recordConsent({
        user_id: 'user-123',
        policy_id: 'policy-abc',
        purposes: ['ml_training'],
        data_types: ['chat_messages'],
        retention_period: '2_years'
      });

      expect(api.post).toHaveBeenCalledWith('/consents', expect.objectContaining({
        user_id: 'user-123',
        policy_id: 'policy-abc',
        purposes: ['ml_training'],
        data_types: ['chat_messages'],
        retention_period: '2_years'
      }));

      expect(result.consent_id).toBe('consent-123');
      expect(result.status).toBe('pending_anchor');
    });

    it('should throw error if required fields missing', async () => {
      await expect(client.recordConsent({
        user_id: '',
        policy_id: 'policy-abc',
        purposes: ['ml_training'],
        data_types: ['chat_messages']
      })).rejects.toThrow('user_id is required');
    });
  });

  describe('getConsent', () => {
    it('should retrieve consent by id', async () => {
      const mockResponse = {
        data: {
          consent_id: 'consent-123',
          user_id_hash: 'hash-abc',
          policy_id: 'policy-abc',
          purposes: ['ml_training'],
          data_types: ['chat_messages'],
          status: 'anchored',
          blockchain_tx_id: '0x123abc',
          merkle_path: ['0xabc', '0xdef']
        }
      };

      const api = (client as any).api;
      api.get.mockResolvedValue(mockResponse);

      const result = await client.getConsent('consent-123');

      expect(api.get).toHaveBeenCalledWith('/consents/consent-123');
      expect(result.consent_id).toBe('consent-123');
      expect(result.blockchain_tx_id).toBe('0x123abc');
    });
  });

  describe('revokeConsent', () => {
    it('should revoke single consent', async () => {
      const mockResponse = {
        data: {
          consent_id: 'consent-123',
          revoked_at: '2025-11-06T13:00:00Z'
        }
      };

      const api = (client as any).api;
      api.post.mockResolvedValue(mockResponse);

      const result = await client.revokeConsent('consent-123', 'user_request');

      expect(api.post).toHaveBeenCalledWith('/consents/consent-123/revoke', {
        consent_id: 'consent-123',
        reason: 'user_request'
      });

      expect(result.consent_id).toBe('consent-123');
      expect(result.revoked).toBe(true);
      expect(result.status).toBe('revoked');
    });

    it('should throw error if consent_id missing', async () => {
      await expect(client.revokeConsent('', 'user_request'))
        .rejects.toThrow('consent_id is required');
    });
  });

  describe('batchRevokeConsent', () => {
    it('should revoke multiple consents', async () => {
      const mockResponse = {
        data: [
          {
            consent_id: 'consent-1',
            revoked_at: '2025-11-06T13:00:00Z'
          },
          {
            consent_id: 'consent-2',
            revoked_at: '2025-11-06T13:00:01Z'
          },
          {
            consent_id: 'consent-3',
            revoked_at: '2025-11-06T13:00:02Z'
          }
        ]
      };

      const api = (client as any).api;
      api.post.mockResolvedValue(mockResponse);

      const consentIds = ['consent-1', 'consent-2', 'consent-3'];
      const result = await client.batchRevokeConsent(consentIds, 'policy_update');

      expect(api.post).toHaveBeenCalledWith('/consents/batch-revoke', {
        consent_ids: consentIds,
        reason: 'policy_update'
      });

      expect(result).toHaveLength(3);
      expect(result[0].consent_id).toBe('consent-1');
      expect(result[0].revoked).toBe(true);
      expect(result[0].status).toBe('revoked');
      expect(result[1].consent_id).toBe('consent-2');
      expect(result[2].consent_id).toBe('consent-3');
    });

    it('should throw error if consentIds is empty array', async () => {
      await expect(client.batchRevokeConsent([], 'reason'))
        .rejects.toThrow('consentIds must be a non-empty array');
    });

    it('should throw error if consentIds is not an array', async () => {
      await expect(client.batchRevokeConsent(null as any, 'reason'))
        .rejects.toThrow('consentIds must be a non-empty array');
    });

    it('should work without reason parameter', async () => {
      const mockResponse = {
        data: [
          {
            consent_id: 'consent-1',
            revoked_at: '2025-11-06T13:00:00Z'
          }
        ]
      };

      const api = (client as any).api;
      api.post.mockResolvedValue(mockResponse);

      const result = await client.batchRevokeConsent(['consent-1']);

      expect(api.post).toHaveBeenCalledWith('/consents/batch-revoke', {
        consent_ids: ['consent-1'],
        reason: undefined
      });

      expect(result).toHaveLength(1);
      expect(result[0].revoked).toBe(true);
    });
  });

  describe('revokeUserConsents', () => {
    it('should revoke all consents for a user', async () => {
      const mockResponse = {
        data: [
          {
            consent_id: 'consent-1',
            revoked_at: '2025-11-06T13:00:00Z'
          },
          {
            consent_id: 'consent-2',
            revoked_at: '2025-11-06T13:00:01Z'
          }
        ]
      };

      const api = (client as any).api;
      api.post.mockResolvedValue(mockResponse);

      const result = await client.revokeUserConsents('user-123', 'account_deletion');

      expect(api.post).toHaveBeenCalledWith('/consents/user/user-123/revoke', {
        reason: 'account_deletion'
      });

      expect(result).toHaveLength(2);
      expect(result[0].revoked).toBe(true);
      expect(result[1].revoked).toBe(true);
    });

    it('should throw error if userId missing', async () => {
      await expect(client.revokeUserConsents('', 'reason'))
        .rejects.toThrow('user_id is required');
    });
  });

  describe('getUserConsents', () => {
    it('should retrieve all consents for a user', async () => {
      const mockResponse = {
        data: [
          {
            consent_id: 'consent-1',
            user_id_hash: 'hash-abc',
            purposes: ['ml_training'],
            revoked: false
          },
          {
            consent_id: 'consent-2',
            user_id_hash: 'hash-abc',
            purposes: ['analytics'],
            revoked: true
          }
        ]
      };

      const api = (client as any).api;
      api.get.mockResolvedValue(mockResponse);

      const result = await client.getUserConsents('user-123');

      expect(api.get).toHaveBeenCalledWith('/consents/user/user-123');
      expect(result).toHaveLength(2);
    });
  });

  describe('getPolicy', () => {
    it('should retrieve policy by id', async () => {
      const mockResponse = {
        data: {
          id: 'policy-abc',
          name: 'ML Training Policy',
          version: '1.0.0',
          available_purposes: ['ml_training', 'analytics'],
          available_data_types: ['chat_messages', 'voice_recordings']
        }
      };

      const api = (client as any).api;
      api.get.mockResolvedValue(mockResponse);

      const result = await client.getPolicy('policy-abc');

      expect(api.get).toHaveBeenCalledWith('/policies/policy-abc');
      expect(result.name).toBe('ML Training Policy');
      expect(result.available_purposes).toHaveLength(2);
    });
  });

  describe('verifyConsent', () => {
    it('should verify consent on blockchain', async () => {
      const mockResponse = {
        data: {
          verification_id: 'verify-123',
          consent_id: 'consent-123',
          verified_at: '2025-11-06T14:00:00Z',
          verification_result: true,
          verification_method: 'merkle_proof' as const,
          blockchain_tx_id: '0x123abc',
          merkle_path: ['0xabc', '0xdef']
        }
      };

      const api = (client as any).api;
      api.post.mockResolvedValue(mockResponse);

      const result = await client.verifyConsent({
        consent_id: 'consent-123'
      });

      expect(api.post).toHaveBeenCalledWith('/verify', {
        consent_id: 'consent-123'
      });

      expect(result.verification_result).toBe(true);
      expect(result.verification_method).toBe('merkle_proof');
    });
  });
});
