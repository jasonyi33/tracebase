import { describe, test, expect, vi } from 'vitest';
import { screen, render } from '@testing-library/react';
import Analytics from '../Analytics';

// Mock the required hooks
vi.mock('../../hooks/useConsents', () => ({
  useConsents: () => ({
    getConsents: () => ({
      data: { total: 100, data: [] },
      isLoading: false,
    }),
  }),
}));

vi.mock('../../hooks/usePolicies', () => ({
  usePolicies: () => ({
    policies: [{ id: '1' }, { id: '2' }],
    isLoading: false,
  }),
}));

vi.mock('../../hooks/useApiKeys', () => ({
  useApiKeys: () => ({
    apiKeys: [{ id: '1' }, { id: '2' }, { id: '3' }],
    isLoading: false,
  }),
}));

// Mock Recharts components
vi.mock('recharts', () => ({
  LineChart: ({ children }: { children: React.ReactNode }) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line"></div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar"></div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div data-testid="pie-chart">{children}</div>,
  Pie: ({ children }: { children: React.ReactNode }) => <div data-testid="pie">{children}</div>,
  Cell: () => <div data-testid="cell"></div>,
  XAxis: () => <div data-testid="x-axis"></div>,
  YAxis: () => <div data-testid="y-axis"></div>,
  CartesianGrid: () => <div data-testid="grid"></div>,
  Tooltip: () => <div data-testid="tooltip"></div>,
  Legend: () => <div data-testid="legend"></div>,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="responsive-container">{children}</div>,
}));

describe('Analytics Component', () => {
  test('renders analytics dashboard with metrics', () => {
    render(<Analytics />);
    
    // Check for heading
    expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
    
    // Check for metric cards
    expect(screen.getByText('Total Consent Records')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    
    expect(screen.getByText('Active Policies')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    
    expect(screen.getByText('API Keys')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    
    // Check for chart sections
    expect(screen.getByText('Consents Created (Last 7 days)')).toBeInTheDocument();
    expect(screen.getByText('Consent Status Distribution')).toBeInTheDocument();
    expect(screen.getByText('Popular Consent Purposes')).toBeInTheDocument();
    
    // Check for recharts components
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(3);
  });
});