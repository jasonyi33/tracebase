import { describe, test, expect, vi } from 'vitest'
import { screen, render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Analytics from '../Analytics'

// Mock useConsentsList (the hook Analytics actually imports)
vi.mock('../../hooks/useConsents', () => ({
  useConsentsList: () => ({
    data: { total: 100, data: [] },
    isLoading: false,
  }),
}))

// Mock apiClient to prevent real API calls
vi.mock('../../api/client', () => ({
  default: {
    getAnalytics: vi.fn().mockRejectedValue(new Error('mock')),
  },
}))

// Mock recharts components
vi.mock('recharts', () => ({
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  Line: () => <div data-testid="line"></div>,
  BarChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  Bar: () => <div data-testid="bar"></div>,
  AreaChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="area-chart">{children}</div>
  ),
  Area: () => <div data-testid="area"></div>,
  PieChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="pie">{children}</div>
  ),
  Cell: () => <div data-testid="cell"></div>,
  XAxis: () => <div data-testid="x-axis"></div>,
  YAxis: () => <div data-testid="y-axis"></div>,
  CartesianGrid: () => <div data-testid="grid"></div>,
  Tooltip: () => <div data-testid="tooltip"></div>,
  Legend: () => <div data-testid="legend"></div>,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
}))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  )
}

describe('Analytics Component', () => {
  test('renders analytics dashboard heading', () => {
    renderWithProviders(<Analytics />)

    // Check for heading
    expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument()
  })
})
