import { describe, test, expect, vi } from 'vitest';
import { screen, render } from '@testing-library/react';
import PolicyEdit from '../PolicyEdit';

// Mock the required hooks
vi.mock('react-router-dom', () => ({
  useParams: () => ({ policyId: '1' }),
  useNavigate: () => vi.fn(),
}));

vi.mock('../../hooks/usePolicies', () => ({
  usePolicies: () => ({
    getPolicy: () => ({
      data: {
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
      isLoading: false,
      error: null,
    }),
    updatePolicy: {
      mutate: vi.fn(),
      isPending: false,
    },
  }),
}));

describe('PolicyEdit Component', () => {
  test('renders policy edit page with form elements', () => {
    render(<PolicyEdit />);
    
    // Check that the page title is rendered
    expect(screen.getByText('Edit Policy')).toBeInTheDocument();
    
    // Check for form fields
    expect(screen.getByLabelText(/policy name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/policy description/i)).toBeInTheDocument();
    
    // Check for section headers
    expect(screen.getByText('Purposes')).toBeInTheDocument();
    expect(screen.getByText('Data Types')).toBeInTheDocument();
    expect(screen.getByText('Retention Periods')).toBeInTheDocument();
    
    // Check for buttons
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });
});