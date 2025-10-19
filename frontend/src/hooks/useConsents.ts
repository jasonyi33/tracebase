import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { 
  ConsentRecord,
  CreateConsentRequest,
  RevokeConsentRequest,
} from '../types';

export const useConsents = () => {
  const queryClient = useQueryClient();

  // Get all consents with filters
  const getConsents = (filters?: { 
    status?: string;
    policyId?: string;
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    return useQuery({
      queryKey: ['consents', filters],
      queryFn: () => apiClient.getConsents(filters),
    });
  };

  // Get a single consent
  const getConsent = (consentId: string) => {
    return useQuery({
      queryKey: ['consent', consentId],
      queryFn: () => apiClient.getConsent(consentId),
      enabled: !!consentId, // Only run if consentId exists
    });
  };

  // Get user consents
  const getUserConsents = (userId: string) => {
    return useQuery({
      queryKey: ['consents', 'user', userId],
      queryFn: () => apiClient.getUserConsents(userId),
      enabled: !!userId, // Only run if userId exists
    });
  };

  // Create new consent
  const createConsent = useMutation({
    mutationFn: (data: CreateConsentRequest) => {
      return apiClient.createConsent(data);
    },
    onSuccess: () => {
      // Invalidate consents cache to refetch the latest data
      queryClient.invalidateQueries({ queryKey: ['consents'] });
    },
  });

  // Revoke consent
  const revokeConsent = useMutation({
    mutationFn: ({ consentId, data }: { consentId: string, data?: RevokeConsentRequest }) => {
      return apiClient.revokeConsent(consentId, data || {});
    },
    onSuccess: (data) => {
      // Update both list and single consent caches
      queryClient.invalidateQueries({ queryKey: ['consents'] });
      queryClient.invalidateQueries({ queryKey: ['consent', data.consent_id] });
    },
  });

  // Verify consent
  const verifyConsent = (consentId: string) => {
    return useQuery({
      queryKey: ['verify', consentId],
      queryFn: () => apiClient.verifyConsent(consentId),
      enabled: !!consentId, // Only run if consentId exists
    });
  };

  return {
    getConsents,
    getConsent,
    getUserConsents,
    createConsent,
    revokeConsent,
    verifyConsent,
  };
};

export default useConsents;