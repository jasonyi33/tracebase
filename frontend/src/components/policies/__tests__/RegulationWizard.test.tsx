import { describe, test, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import RegulationWizard from '../RegulationWizard';

// Mock useNavigate from react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Helper to render component with router
const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('RegulationWizard Component', () => {
  test('displays jurisdiction selection options', () => {
    renderWithRouter(<RegulationWizard />);

    // Check that the main heading is present
    expect(screen.getByText(/where are your users located/i)).toBeInTheDocument();

    // Check regulation abbreviations are shown (these are unique)
    expect(screen.getByText('GDPR')).toBeInTheDocument();
    expect(screen.getByText('CCPA')).toBeInTheDocument();
    expect(screen.getByText('LGPD')).toBeInTheDocument();
    expect(screen.getByText('PIPEDA')).toBeInTheDocument();

    // Check that jurisdiction options exist using getByRole for buttons
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(4); // At least 4 jurisdiction buttons + cancel button
  });

  test('selecting EU navigates to GDPR confirmation', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Click on EU option - find button containing the flag emoji
    const buttons = screen.getAllByRole('button');
    const euButton = buttons.find(button => button.textContent?.includes('🇪🇺'));
    expect(euButton).toBeDefined();
    await user.click(euButton!);

    // Should show confirmation step
    await waitFor(() => {
      expect(screen.getByText(/what you need to know about gdpr/i)).toBeInTheDocument();
    });

    // Should show GDPR requirements
    expect(screen.getByText(/legal basis/i)).toBeInTheDocument();
  });

  test('selecting California navigates to CCPA confirmation', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Click on California option - find button containing the US flag emoji
    const buttons = screen.getAllByRole('button');
    const caButton = buttons.find(button => button.textContent?.includes('🇺🇸'));
    expect(caButton).toBeDefined();
    await user.click(caButton!);

    // Should show confirmation step
    await waitFor(() => {
      expect(screen.getByText(/what you need to know about ccpa/i)).toBeInTheDocument();
    });
  });

  test('clicking Start Creating Policy navigates to form with regulation parameter', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Select GDPR
    const euCard = screen.getByText(/european union/i).closest('button');
    await user.click(euCard!);

    // Click "Start Creating Policy" button
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /start creating policy/i })).toBeInTheDocument();
    });

    const startButton = screen.getByRole('button', { name: /start creating policy/i });
    await user.click(startButton);

    // Should navigate to policy create with regulation parameter
    expect(mockNavigate).toHaveBeenCalledWith(expect.stringContaining('/dashboard/policies/create'));
    expect(mockNavigate).toHaveBeenCalledWith(expect.stringContaining('regulation=GDPR'));
  });

  test('back button returns to jurisdiction selection', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Select a jurisdiction
    const euCard = screen.getByText(/european union/i).closest('button');
    await user.click(euCard!);

    // Should be on confirmation step
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
    });

    // Click back button
    const backButton = screen.getByRole('button', { name: /back/i });
    await user.click(backButton);

    // Should return to jurisdiction selection
    await waitFor(() => {
      expect(screen.getByText(/where are your users located/i)).toBeInTheDocument();
    });
  });

  test('cancel button navigates to policies list', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Click cancel button
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    // Should navigate back to policies list
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard/policies');
  });

  test('wizard shows correct requirements for each regulation', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Test GDPR requirements
    const buttons = screen.getAllByRole('button');
    const euButton = buttons.find(button => button.textContent?.includes('🇪🇺'));
    await user.click(euButton!);

    await waitFor(() => {
      expect(screen.getByText(/legal basis/i)).toBeInTheDocument();
      expect(screen.getByText(/data subject rights/i)).toBeInTheDocument();
    });

    // Go back and test CCPA
    const backButton = screen.getByRole('button', { name: /back/i });
    await user.click(backButton);

    const buttonsAfterBack = screen.getAllByRole('button');
    const caButton = buttonsAfterBack.find(button => button.textContent?.includes('🇺🇸'));
    await user.click(caButton!);

    await waitFor(() => {
      expect(screen.getByText(/personal information categories/i)).toBeInTheDocument();
      expect(screen.getByText(/do not sell/i)).toBeInTheDocument();
    });
  });

  test('displays Learn More link for documentation', async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegulationWizard />);

    // Select GDPR using flag emoji
    const buttons = screen.getAllByRole('button');
    const euButton = buttons.find(button => button.textContent?.includes('🇪🇺'));
    await user.click(euButton!);

    // Should show Learn More link
    await waitFor(() => {
      const learnMoreLink = screen.getByRole('link', { name: /learn more/i });
      expect(learnMoreLink).toBeInTheDocument();
      expect(learnMoreLink).toHaveAttribute('href', expect.stringContaining('gdpr'));
    });
  });
});
