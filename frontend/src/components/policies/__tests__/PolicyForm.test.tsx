import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import PolicyForm from '../PolicyForm'

// Mock the usePolicies hook
const mockCreatePolicy = vi.fn()

vi.mock('../../../hooks/usePolicies', () => ({
  usePolicies: () => ({
    createPolicy: {
      mutateAsync: mockCreatePolicy,
    },
  }),
}))

const mockOnComplete = vi.fn()
const mockOnCancel = vi.fn()

const renderPolicyForm = (regulation: 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA') => {
  return render(
    <BrowserRouter>
      <PolicyForm
        regulationType={regulation}
        onComplete={mockOnComplete}
        onCancel={mockOnCancel}
      />
    </BrowserRouter>
  )
}

describe('PolicyForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCreatePolicy.mockResolvedValue({ id: 'test-policy-id' })
  })

  it('renders basic fields for all regulations', () => {
    renderPolicyForm('GDPR')

    // Common fields should be present
    expect(screen.getByLabelText(/policy name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByText(/data collection purposes/i)).toBeInTheDocument()
    expect(screen.getByText(/data types collected/i)).toBeInTheDocument()
    expect(screen.getByText(/data retention period/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/privacy notice url/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/privacy contact email/i)).toBeInTheDocument()
  })

  it('shows GDPR legal_basis dropdown in Advanced Settings', () => {
    renderPolicyForm('GDPR')

    // Find and click the Advanced Settings toggle
    const advancedToggle = screen.getByText(/advanced settings \(gdpr\)/i)
    fireEvent.click(advancedToggle)

    // Wait for and verify legal basis dropdown is visible
    const legalBasisLabel = screen.getByText(/legal basis for processing/i)
    expect(legalBasisLabel).toBeInTheDocument()

    // Check that GDPR-specific options are available
    expect(
      screen.getByText(/consent - user has given explicit consent/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/legitimate interests/i)).toBeInTheDocument()
  })

  it('shows CCPA personal_info_categories checkboxes', () => {
    renderPolicyForm('CCPA')

    // Find and click the Advanced Settings toggle
    const advancedToggle = screen.getByText(/advanced settings \(ccpa\)/i)
    fireEvent.click(advancedToggle)

    // Verify CCPA-specific fields are visible
    expect(
      screen.getByText(/personal information categories collected/i)
    ).toBeInTheDocument()

    // Check for statutory PI categories
    expect(
      screen.getByText(/identifiers \(name, email, ip address/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/commercial information/i)).toBeInTheDocument()
    expect(screen.getByText(/internet\/network activity/i)).toBeInTheDocument()
  })

  it('shows form validation errors for missing required fields', async () => {
    renderPolicyForm('GDPR')

    // Submit the form directly to bypass HTML5 required-field constraint validation
    const form = screen
      .getByRole('button', { name: /create policy/i })
      .closest('form')!
    fireEvent.submit(form)

    // Wait for validation errors to appear
    await waitFor(
      () => {
        expect(
          screen.getByText(/policy name must be at least 3 characters/i)
        ).toBeInTheDocument()
      },
      { timeout: 1000 }
    )

    // Check for other validation errors
    expect(
      screen.getByText(/description must be at least 10 characters/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/select at least one purpose/i)).toBeInTheDocument()
  })

  it('calls API with correct regulation-specific data on submission', async () => {
    renderPolicyForm('GDPR')

    // Fill in basic fields
    fireEvent.change(screen.getByLabelText(/policy name/i), {
      target: { value: 'Test GDPR Policy' },
    })
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'This is a test GDPR policy for validation' },
    })

    // Select a purpose
    const mlTrainingCheckbox = screen.getByRole('checkbox', {
      name: /machine learning training/i,
    })
    fireEvent.click(mlTrainingCheckbox)

    // Select a data type
    const chatMessagesCheckbox = screen.getByRole('checkbox', {
      name: /chat messages/i,
    })
    fireEvent.click(chatMessagesCheckbox)

    // Fill in URLs
    fireEvent.change(screen.getByLabelText(/privacy notice url/i), {
      target: { value: 'https://example.com/privacy' },
    })
    fireEvent.change(screen.getByLabelText(/privacy contact email/i), {
      target: { value: 'privacy@example.com' },
    })

    // Expand Advanced Settings and fill GDPR fields
    const advancedToggle = screen.getByText(/advanced settings \(gdpr\)/i)
    fireEvent.click(advancedToggle)

    // Select legal basis
    const legalBasisSelect = screen.getByLabelText(
      /legal basis for processing/i
    )
    fireEvent.change(legalBasisSelect, { target: { value: 'consent' } })

    // Submit form
    const submitButton = screen.getByRole('button', { name: /create policy/i })
    fireEvent.click(submitButton)

    // Wait for the API call
    await waitFor(() => {
      expect(mockCreatePolicy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test GDPR Policy',
          regulation_type: 'GDPR',
          legal_basis: 'consent',
        })
      )
    })
  })

  it('makes Advanced Settings section collapsible', () => {
    renderPolicyForm('GDPR')

    const advancedToggle = screen.getByText(/advanced settings \(gdpr\)/i)

    // Initially, advanced fields should not be visible
    expect(
      screen.queryByText(/legal basis for processing/i)
    ).not.toBeInTheDocument()

    // Click to expand
    fireEvent.click(advancedToggle)

    // Now fields should be visible
    expect(screen.getByText(/legal basis for processing/i)).toBeInTheDocument()

    // Click to collapse
    fireEvent.click(advancedToggle)

    // Fields should be hidden again
    expect(
      screen.queryByText(/legal basis for processing/i)
    ).not.toBeInTheDocument()
  })

  it('validates GDPR-specific required fields', async () => {
    renderPolicyForm('GDPR')

    // Fill in basic fields
    fireEvent.change(screen.getByLabelText(/policy name/i), {
      target: { value: 'Test Policy' },
    })
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Test description for validation' },
    })

    // Select purpose and data type
    fireEvent.click(
      screen.getByRole('checkbox', { name: /machine learning training/i })
    )
    fireEvent.click(screen.getByRole('checkbox', { name: /chat messages/i }))

    // Fill URLs
    fireEvent.change(screen.getByLabelText(/privacy notice url/i), {
      target: { value: 'https://example.com/privacy' },
    })
    fireEvent.change(screen.getByLabelText(/privacy contact email/i), {
      target: { value: 'privacy@example.com' },
    })

    // Expand Advanced Settings so the legal_basis error is visible after validation
    const advancedToggle = screen.getByText(/advanced settings \(gdpr\)/i)
    fireEvent.click(advancedToggle)

    // Wait for advanced section to render before submitting
    await waitFor(() => {
      expect(
        screen.getByText(/legal basis for processing/i)
      ).toBeInTheDocument()
    })

    // Submit form directly to bypass HTML5 constraint validation
    const form = screen
      .getByRole('button', { name: /create policy/i })
      .closest('form')!
    fireEvent.submit(form)

    // Should show validation error for missing legal basis
    await waitFor(() => {
      expect(
        screen.getByText(/legal basis is required for gdpr policies/i)
      ).toBeInTheDocument()
    })
  })

  it('renders LGPD fields with Portuguese content', () => {
    renderPolicyForm('LGPD')

    const advancedToggle = screen.getByText(/advanced settings \(lgpd\)/i)
    fireEvent.click(advancedToggle)

    // Check for LGPD-specific legal basis options
    expect(
      screen.getByText(/credit protection - credit protection entities/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/data protection officer \(encarregado\) email/i)
    ).toBeInTheDocument()
  })
})
