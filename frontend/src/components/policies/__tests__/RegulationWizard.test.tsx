import { describe, test, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import RegulationWizard from '../RegulationWizard'

// Mock useNavigate from react-router-dom
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => (
      <button {...props}>{children}</button>
    ),
  },
  AnimatePresence: ({ children }: any) => children,
}))

// Helper to render component with router
const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>)
}

describe('RegulationWizard Component', () => {
  test('displays jurisdiction selection options', () => {
    renderWithRouter(<RegulationWizard />)

    // Check regulation abbreviations are shown
    expect(screen.getByText('GDPR')).toBeInTheDocument()
    expect(screen.getByText('CCPA')).toBeInTheDocument()
    expect(screen.getByText('LGPD')).toBeInTheDocument()
    expect(screen.getByText('PIPEDA')).toBeInTheDocument()

    // Check jurisdiction names
    expect(screen.getByText('European Union')).toBeInTheDocument()
    expect(screen.getByText('California, USA')).toBeInTheDocument()
    expect(screen.getByText('Brazil')).toBeInTheDocument()
    expect(screen.getByText('Canada')).toBeInTheDocument()
  })

  test('selecting EU navigates to GDPR confirmation', async () => {
    const user = userEvent.setup()
    renderWithRouter(<RegulationWizard />)

    // Click on EU option using the jurisdiction name
    const euCard = screen.getByText('European Union').closest('button')
    expect(euCard).toBeDefined()
    await user.click(euCard!)

    // Should show confirmation step with GDPR requirements
    await waitFor(() => {
      expect(
        screen.getByText(/GDPR Compliance Requirements/)
      ).toBeInTheDocument()
    })

    // Should show GDPR requirements
    expect(screen.getByText(/Legal basis/i)).toBeInTheDocument()
  })

  test('selecting California navigates to CCPA confirmation', async () => {
    const user = userEvent.setup()
    renderWithRouter(<RegulationWizard />)

    // Click on California option using the jurisdiction name
    const caCard = screen.getByText('California, USA').closest('button')
    expect(caCard).toBeDefined()
    await user.click(caCard!)

    // Should show confirmation step
    await waitFor(() => {
      expect(
        screen.getByText(/CCPA Compliance Requirements/)
      ).toBeInTheDocument()
    })
  })

  test('clicking Start Creating Policy navigates to form with regulation parameter', async () => {
    const user = userEvent.setup()
    renderWithRouter(<RegulationWizard />)

    // Select GDPR
    const euCard = screen.getByText('European Union').closest('button')
    await user.click(euCard!)

    // Click "Start Creating Policy" button
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /start creating policy/i })
      ).toBeInTheDocument()
    })

    const startButton = screen.getByRole('button', {
      name: /start creating policy/i,
    })
    await user.click(startButton)

    // Should navigate to policy create with regulation parameter
    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/dashboard/policies/create')
    )
    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('regulation=GDPR')
    )
  })

  test('back button returns to jurisdiction selection', async () => {
    const user = userEvent.setup()
    renderWithRouter(<RegulationWizard />)

    // Select a jurisdiction
    const euCard = screen.getByText('European Union').closest('button')
    await user.click(euCard!)

    // Should be on confirmation step
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument()
    })

    // Click back button
    const backButton = screen.getByRole('button', { name: /back/i })
    await user.click(backButton)

    // Should return to jurisdiction selection - check for regulation codes
    await waitFor(() => {
      expect(screen.getByText('European Union')).toBeInTheDocument()
    })
  })

  test('cancel button navigates to policies list', async () => {
    const user = userEvent.setup()
    renderWithRouter(<RegulationWizard />)

    // Click cancel button
    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    await user.click(cancelButton)

    // Should navigate back to policies list
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard/policies')
  })
})
