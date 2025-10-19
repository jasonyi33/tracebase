import React from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

type RouteConfig = {
  path: string;
  element: React.ReactElement;
};

// Create a wrapper with React Query Provider
export function renderWithProviders(
  ui: React.ReactElement,
  {
    route = '/',
    routes = [] as RouteConfig[],
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    }),
  } = {}
) {
  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            {routes.map((routeProps, index) => (
              <Route key={index} path={routeProps.path} element={routeProps.element} />
            ))}
            <Route path={route} element={ui} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    ),
    queryClient,
  };
}

// Mock API responses
export const mockApiResponses = {
  policies: [
    {
      id: '1',
      company_id: 'company-1',
      name: 'Test Policy 1',
      description: 'Test Description 1',
      version: '1.0',
      available_purposes: ['ml_training', 'analytics'],
      available_data_types: ['chat_messages', 'user_profile'],
      retention_periods: ['30_days', '90_days'],
      created_at: '2023-06-01T00:00:00Z',
      updated_at: '2023-06-01T00:00:00Z',
      is_active: true,
    },
    {
      id: '2',
      company_id: 'company-1',
      name: 'Test Policy 2',
      description: 'Test Description 2',
      version: '1.0',
      available_purposes: ['product_improvement'],
      available_data_types: ['behavioral_data'],
      retention_periods: ['1_year'],
      created_at: '2023-06-02T00:00:00Z',
      updated_at: '2023-06-02T00:00:00Z',
      is_active: false,
    },
  ],
  apiKeys: [
    {
      id: '1',
      company_id: 'company-1',
      name: 'Test API Key',
      key_prefix: 'test_prefix',
      key_hash: 'hash',
      type: 'publishable',
      environment: 'test',
      created_at: '2023-06-01T00:00:00Z',
      last_used_at: null,
      revoked: false,
      revoked_at: null,
    }
  ],
  consents: {
    data: [
      {
        consent_id: '1',
        user_id: 'user-1',
        user_id_hash: 'hash-1',
        company_id: 'company-1',
        policy_id: '1',
        policy_version: '1.0',
        purposes: ['ml_training'],
        data_types: ['chat_messages'],
        retention_period: '30_days',
        status: 'anchored',
        proof_hash: 'proof-hash-1',
        blockchain_tx_id: 'tx-1',
        merkle_path: null,
        created_at: '2023-06-01T00:00:00Z',
        anchored_at: '2023-06-01T00:01:00Z',
        revoked: false,
        revoked_at: null,
        revocation_reason: null,
        expires_at: null,
      }
    ],
    total: 1,
    page: 1,
    limit: 10
  }
};