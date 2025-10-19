import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { ApiKey } from '../types';

export const useApiKeys = () => {
  const queryClient = useQueryClient();

  // Get all API keys
  const { 
    data: apiKeys = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['apiKeys'],
    queryFn: () => apiClient.listApiKeys(),
  });

  // Create new API key
  const createApiKey = useMutation({
    mutationFn: (data: { name: string; type: string; environment: string }) => {
      return apiClient.createApiKey(data);
    },
    onSuccess: () => {
      // Invalidate API keys cache to refetch the latest data
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
    },
  });

  // Revoke API key
  const revokeApiKey = useMutation({
    mutationFn: (keyId: string) => {
      return apiClient.revokeApiKey(keyId);
    },
    onSuccess: () => {
      // Invalidate API keys cache to refetch the latest data
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
    },
  });

  // Filter API keys by type and environment
  const getFilteredApiKeys = (type?: 'publishable' | 'secret', environment?: 'test' | 'live') => {
    return apiKeys.filter(key => {
      const matchesType = type ? key.type === type : true;
      const matchesEnv = environment ? key.environment === environment : true;
      return matchesType && matchesEnv;
    });
  };

  // Get live API keys
  const getLiveApiKeys = () => getFilteredApiKeys(undefined, 'live');
  
  // Get test API keys
  const getTestApiKeys = () => getFilteredApiKeys(undefined, 'test');

  // Get publishable API keys
  const getPublishableApiKeys = () => getFilteredApiKeys('publishable', undefined);
  
  // Get secret API keys
  const getSecretApiKeys = () => getFilteredApiKeys('secret', undefined);

  return {
    apiKeys,
    isLoading,
    error,
    createApiKey,
    revokeApiKey,
    getFilteredApiKeys,
    getLiveApiKeys,
    getTestApiKeys,
    getPublishableApiKeys,
    getSecretApiKeys,
  };
};

export default useApiKeys;