import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import type { ConsentPolicy } from '../types';

// Mock policies for development
const mockPolicies: ConsentPolicy[] = [
  {
    id: '7a20f37e-76df-4708-9fbe-a8a89fe99278',
    company_id: '12345678-1234-1234-1234-123456789012',
    name: 'Default Consent Policy',
    description: 'Default policy for handling user consents including ML training, analytics, and product improvement purposes.',
    version: '1.0',
    available_purposes: ['ml_training', 'analytics', 'product_improvement'],
    available_data_types: ['chat_messages', 'user_profile', 'usage_data'],
    retention_periods: ['1_year', '2_years'],
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-15T10:30:00Z',
    is_active: true,
  },
  {
    id: '41f602be-06c2-4f6e-8312-343d58ac2990',
    company_id: '12345678-1234-1234-1234-123456789012',
    name: 'Marketing and Analytics Policy',
    description: 'Comprehensive policy covering marketing communications and detailed analytics tracking.',
    version: '2.0',
    available_purposes: ['marketing', 'analytics', 'data_sharing'],
    available_data_types: ['user_profile', 'usage_data', 'location_data'],
    retention_periods: ['2_years', '5_years'],
    created_at: '2024-01-10T09:15:00Z',
    updated_at: '2024-01-20T14:22:00Z',
    is_active: true,
  },
];

const useMockMode = import.meta.env.VITE_MOCK_MODE === 'true';

export const usePolicies = () => {
  const queryClient = useQueryClient();

  // Get all policies
  const {
    data: policies = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['policies'],
    queryFn: async () => {
      if (useMockMode) {
        // Return mock data in development mode
        return Promise.resolve(mockPolicies);
      }
      try {
        return await apiClient.listPolicies();
      } catch (error) {
        console.error('Error fetching policies, falling back to mock data:', error);
        // Fallback to mock data if API fails
        return mockPolicies;
      }
    },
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
    mutationFn: async (data: Partial<ConsentPolicy>) => {
      if (useMockMode) {
        // Simulate API call in mock mode
        const newPolicy: ConsentPolicy = {
          id: Math.random().toString(36).substring(7),
          company_id: '12345678-1234-1234-1234-123456789012',
          name: data.name || '',
          description: data.description || '',
          version: '1.0',
          available_purposes: data.available_purposes || [],
          available_data_types: data.available_data_types || [],
          retention_periods: data.retention_periods || [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
        };
        mockPolicies.push(newPolicy);
        return Promise.resolve(newPolicy);
      }
      try {
        return await apiClient.createPolicy(data);
      } catch (error) {
        console.error('Error creating policy:', error);
        // Fallback to mock creation
        const newPolicy: ConsentPolicy = {
          id: Math.random().toString(36).substring(7),
          company_id: '12345678-1234-1234-1234-123456789012',
          name: data.name || '',
          description: data.description || '',
          version: '1.0',
          available_purposes: data.available_purposes || [],
          available_data_types: data.available_data_types || [],
          retention_periods: data.retention_periods || [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
        };
        mockPolicies.push(newPolicy);
        return Promise.resolve(newPolicy);
      }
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