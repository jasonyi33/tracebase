import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { 
  ConsentRecord,
  CreateConsentRequest,
  RevokeConsentRequest,
} from '../types';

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
    queryFn: () => apiClient.getConsents(filters),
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
      return apiClient.revokeConsent(consentId, data || {});
    },
    onSuccess: (data) => {
      // Update both list and single consent caches
      queryClient.invalidateQueries({ queryKey: ['consents'] });
      queryClient.invalidateQueries({ queryKey: ['consent', data.consent_id] });
    },
  });
};

// Legacy hook for backwards compatibility
export const useConsents = () => {
  const queryClient = useQueryClient();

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

  return {
    createConsent,
    revokeConsent,
  };
};

export default useConsents;