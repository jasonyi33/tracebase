import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MetricCard from '../MetricCard';

describe('MetricCard Component', () => {
  test('renders basic metric card with title and value', () => {
    render(<MetricCard title="Total Users" value={500} />);
    
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('500')).toBeInTheDocument();
  });
  
  test('renders with subtitle when provided', () => {
    render(
      <MetricCard 
        title="Conversion Rate" 
        value="25%" 
        subtitle="Last 30 days" 
      />
    );
    
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('Last 30 days')).toBeInTheDocument();
  });
  
  test('renders with icon when provided', () => {
    const testIcon = <span data-testid="test-icon">Icon</span>;
    
    render(
      <MetricCard 
        title="Revenue" 
        value="$10,000" 
        icon={testIcon}
      />
    );
    
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('$10,000')).toBeInTheDocument();
  });
  
  test('applies custom color class when provided', () => {
    const testIcon = <span data-testid="test-icon">Icon</span>;
    
    render(
      <MetricCard 
        title="Growth" 
        value="+15%" 
        icon={testIcon}
        colorClass="bg-green-500"
      />
    );
    
    const iconContainer = screen.getByTestId('test-icon').parentElement;
    expect(iconContainer).toHaveClass('bg-green-500');
  });
  
  test('uses default blue color class when not specified', () => {
    const testIcon = <span data-testid="test-icon">Icon</span>;
    
    render(
      <MetricCard 
        title="Visitors" 
        value="1,234" 
        icon={testIcon}
      />
    );
    
    const iconContainer = screen.getByTestId('test-icon').parentElement;
    expect(iconContainer).toHaveClass('bg-blue-500');
  });
});