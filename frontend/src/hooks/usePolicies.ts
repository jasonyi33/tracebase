import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { ConsentPolicy } from '../types';

export const usePolicies = () => {
  const queryClient = useQueryClient();

  // Get all policies
  const { 
    data: policies = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['policies'],
    queryFn: () => apiClient.listPolicies(),
  });

  // Get a single policy
  const getPolicy = (policyId: string) => {
    return useQuery({
      queryKey: ['policy', policyId],
      queryFn: () => apiClient.getPolicy(policyId),
      enabled: !!policyId, // Only run if policyId exists
    });
  };

  // Create new policy
  const createPolicy = useMutation({
    mutationFn: (data: Partial<ConsentPolicy>) => {
      return apiClient.createPolicy(data);
    },
    onSuccess: () => {
      // Invalidate policies cache to refetch the latest data
      queryClient.invalidateQueries({ queryKey: ['policies'] });
    },
  });

  // Update policy
  const updatePolicy = useMutation({
    mutationFn: ({ policyId, data }: { policyId: string, data: Partial<ConsentPolicy> }) => {
      return apiClient.updatePolicy(policyId, data);
    },
    onSuccess: (data) => {
      // Update both list and single policy caches
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policy', data.id] });
    },
  });

  // Get active policies
  const getActivePolicies = () => {
    return policies.filter(policy => policy.is_active);
  };

  return {
    policies,
    isLoading,
    error,
    getPolicy,
    createPolicy,
    updatePolicy,
    getActivePolicies,
  };
};

export default usePolicies;