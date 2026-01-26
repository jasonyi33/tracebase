import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { 
  CreateConsentRequest,
  RevokeConsentRequest,
} from '../types';

// Mock data store
let mockConsents: any[] = [
  {
    consent_id: '1',
    user_id: 'user_123',
    user_id_hash: '0x7a3d8f2c9e1b4a6d5c8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c',
    policy_id: 'policy_001',
    purposes: ['ml_training', 'analytics'],
    data_types: ['chat_messages'],
    granted: true,
    status: 'active',
    proof_hash: '0x9a3b7c2d8e1f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9',
    blockchain_tx_id: '0x4e8c2f1a3b5d7e9f0c1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d',
    created_at: new Date().toISOString(),
    revoked: false,
  },
  {
    consent_id: '2',
    user_id: 'user_456',
    user_id_hash: '0x2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
    policy_id: 'policy_001',
    purposes: ['product_improvement'],
    data_types: ['user_profile'],
    granted: true,
    status: 'active',
    proof_hash: '0x5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f',
    blockchain_tx_id: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    revoked: false,
  },
  {
    consent_id: '3',
    user_id: 'user_789',
    user_id_hash: '0x8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a',
    policy_id: 'policy_002',
    purposes: ['analytics', 'marketing'],
    data_types: ['behavioral_data', 'usage_statistics'],
    granted: true,
    status: 'revoked',
    proof_hash: '0x3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d',
    blockchain_tx_id: '0x6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    revoked: true,
    revoked_at: new Date(Date.now() - 86400000).toISOString(),
  }
];

// Mock API functions
const mockGetConsents = async (filters?: any) => {
  await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network delay
  let filtered = [...mockConsents];
  
  if (filters?.status) {
    filtered = filtered.filter(c => c.status === filters.status);
  }
  if (filters?.policyId) {
    filtered = filtered.filter(c => c.policy_id === filters.policyId);
  }
  if (filters?.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(c => 
      c.user_id.toLowerCase().includes(search) ||
      c.consent_id.toLowerCase().includes(search)
    );
  }
  
  return {
    data: filtered,
    total: filtered.length,
    page: filters?.page || 1,
    limit: filters?.limit || 10,
  };
};

const mockCreateConsent = async (data: CreateConsentRequest) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  const newConsent = {
    consent_id: `consent_${Date.now()}`,
    user_id: data.user_id,
    user_id_hash: `0x${Math.random().toString(16).substr(2, 64)}`,
    policy_id: data.policy_id,
    purposes: data.purposes,
    data_types: data.data_types,
    granted: true,
    status: 'active',
    proof_hash: `0x${Math.random().toString(16).substr(2, 64)}`,
    blockchain_tx_id: `0x${Math.random().toString(16).substr(2, 64)}`,
    created_at: new Date().toISOString(),
    revoked: false,
  };
  
  mockConsents.unshift(newConsent);
  return newConsent;
};

const mockRevokeConsent = async (consentId: string, data?: RevokeConsentRequest) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  const consent = mockConsents.find(c => c.consent_id === consentId);
  if (consent) {
    consent.revoked = true;
    consent.revoked_at = new Date().toISOString();
    consent.status = 'revoked';
    consent.revocation_reason = data?.reason || 'User requested';
  }
  return consent;
};

// Hook for fetching consent list with filters
export const useConsentsList = (filters?: {
  status?: string;
  policyId?: string;
  page?: number;
  limit?: number;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['consents', filters],
    queryFn: () => mockGetConsents(filters), // Use mock instead of API
    retry: false, // Don't retry on failure
    staleTime: 1000, // Consider data fresh for 1 second
  });
};

// Hook for fetching a single consent
export const useConsentDetail = (consentId: string) => {
  return useQuery({
    queryKey: ['consent', consentId],
    queryFn: () => apiClient.getConsent(consentId),
    enabled: !!consentId, // Only run if consentId exists
  });
};

// Hook for fetching user consents
export const useUserConsents = (userId: string) => {
  return useQuery({
    queryKey: ['consents', 'user', userId],
    queryFn: () => apiClient.getUserConsents(userId),
    enabled: !!userId, // Only run if userId exists
  });
};

// Hook for revoking consent
export const useRevokeConsent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ consentId, data }: { consentId: string, data?: RevokeConsentRequest }) => {
      return mockRevokeConsent(consentId, data); // Use mock instead of API
    },
    onSuccess: (data: any) => {
      // Update both list and single consent caches
      queryClient.invalidateQueries({ queryKey: ['consents'] });
      if (data) {
        queryClient.invalidateQueries({ queryKey: ['consent', data.consent_id] });
      }
    },
  });
};

// Legacy hook for backwards compatibility
export const useConsents = () => {
  const queryClient = useQueryClient();

  // Create new consent
  const createConsent = useMutation({
    mutationFn: (data: CreateConsentRequest) => {
      return mockCreateConsent(data); // Use mock instead of API
    },
    onSuccess: () => {
      // Invalidate consents cache to refetch the latest data
      queryClient.invalidateQueries({ queryKey: ['consents'] });
    },
  });

  // Revoke consent
  const revokeConsent = useMutation({
    mutationFn: ({ consentId, data }: { consentId: string, data?: RevokeConsentRequest }) => {
      return mockRevokeConsent(consentId, data); // Use mock instead of API
    },
    onSuccess: (data: any) => {
      // Update both list and single consent caches
      queryClient.invalidateQueries({ queryKey: ['consents'] });
      if (data) {
        queryClient.invalidateQueries({ queryKey: ['consent', data.consent_id] });
      }
    },
  });

  return {
    createConsent,
    revokeConsent,
  };
};

export default useConsents;