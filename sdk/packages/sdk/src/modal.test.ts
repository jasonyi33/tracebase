import { ConsentModal } from '../src/modal'

describe('ConsentModal', () => {
  let modal: ConsentModal

  beforeEach(() => {
    // Clear any previous modal elements
    document.body.innerHTML = ''

    // Create a new modal instance for each test
    modal = new ConsentModal({
      title: 'Test Consent Modal',
      description: 'This is a test consent modal',
      purposes: [
        {
          id: 'ml_training',
          label: 'Machine Learning Training',
          description: 'Use data for ML model training',
        },
        {
          id: 'analytics',
          label: 'Analytics',
          description: 'Use data for analytics purposes',
        },
      ],
      dataTypes: [
        {
          id: 'chat_messages',
          label: 'Chat Messages',
          description: 'Your conversation data',
        },
        {
          id: 'user_profile',
          label: 'User Profile',
          description: 'Your profile information',
        },
      ],
      retentionPeriods: [
        {
          id: '30_days',
          label: '30 Days',
          description: 'Data will be deleted after 30 days',
        },
        {
          id: '1_year',
          label: '1 Year',
          description: 'Data will be kept for 1 year',
        },
      ],
    })
  })

  it('should create a modal with the correct title and description', async () => {
    // Show the modal but immediately get promise rather than waiting
    const modalPromise = modal.show()

    // Check modal elements
    const titleElement = document.querySelector(
      '.tb-modal-title'
    ) as HTMLElement
    const descriptionElement = document.querySelector(
      '.tb-modal-description'
    ) as HTMLElement

    expect(titleElement).toBeTruthy()
    expect(titleElement.textContent).toBe('Test Consent Modal')
    expect(descriptionElement).toBeTruthy()
    expect(descriptionElement.textContent).toBe('This is a test consent modal')

    // Clean up by hiding the modal
    modal.hide()

    // Allow any animations to complete
    await new Promise(resolve => setTimeout(resolve, 500))
  })

  it('should include all consent options in the modal', async () => {
    // Show the modal
    const modalPromise = modal.show()

    // Check for purposes
    const purposes = document.querySelectorAll('input[name^="purposes-"]')
    expect(purposes.length).toBe(2)
    expect((purposes[0] as HTMLInputElement).value).toBe('ml_training')
    expect((purposes[1] as HTMLInputElement).value).toBe('analytics')

    // Check for data types
    const dataTypes = document.querySelectorAll('input[name^="dataTypes-"]')
    expect(dataTypes.length).toBe(2)
    expect((dataTypes[0] as HTMLInputElement).value).toBe('chat_messages')
    expect((dataTypes[1] as HTMLInputElement).value).toBe('user_profile')

    // Check for retention periods
    const retentionPeriods = document.querySelectorAll(
      'input[name="retentionPeriod"]'
    )
    expect(retentionPeriods.length).toBe(2)
    expect((retentionPeriods[0] as HTMLInputElement).value).toBe('30_days')
    expect((retentionPeriods[1] as HTMLInputElement).value).toBe('1_year')

    // Clean up by hiding the modal
    modal.hide()

    // Allow any animations to complete
    await new Promise(resolve => setTimeout(resolve, 500))
  })

  it('should submit the form with selected values', async () => {
    // Show the modal and get the promise
    const modalPromise = modal.show()

    // Simulate user selecting options - uncheck analytics first (defaults to checked)
    const analyticsCheckbox = document.querySelector(
      'input[value="analytics"]'
    ) as HTMLInputElement
    analyticsCheckbox.checked = false

    const purposeCheckbox = document.querySelector(
      'input[value="ml_training"]'
    ) as HTMLInputElement
    const dataTypeCheckbox = document.querySelector(
      'input[value="chat_messages"]'
    ) as HTMLInputElement
    const retentionRadio = document.querySelector(
      'input[value="1_year"]'
    ) as HTMLInputElement

    // Check the boxes
    purposeCheckbox.checked = true
    dataTypeCheckbox.checked = true
    retentionRadio.checked = true

    // Find and click the submit button
    const saveButton = document.querySelector(
      '.tb-button-primary'
    ) as HTMLButtonElement
    saveButton.click()

    // Get the result
    const result = await modalPromise

    // Verify the selections (includes regulation and timestamp from current interface)
    expect(result).toEqual({
      purposes: ['ml_training'],
      dataTypes: ['chat_messages'],
      retentionPeriod: '1_year',
      userId: '',
      policyId: '',
      doNotSell: false,
      regulation: 'DEFAULT',
      timestamp: expect.any(String),
    })
  })

  it('should return null when canceled', async () => {
    // Show the modal and get the promise
    const modalPromise = modal.show()

    // Find and click the cancel button
    const cancelButton = document.querySelector(
      '.tb-button-secondary'
    ) as HTMLButtonElement
    cancelButton.click()

    // Get the result
    const result = await modalPromise

    // Should be null when canceled
    expect(result).toBeNull()
  })

  it('should close when clicking the close button', async () => {
    // Show the modal
    const modalPromise = modal.show()

    // Find and click the close button
    const closeButton = document.querySelector(
      '.tb-modal-close'
    ) as HTMLButtonElement

    // We'll disable animations to avoid timing issues
    modal['options'].animation = false

    closeButton.click()

    // Get the result
    const result = await modalPromise

    // Should be null when closed
    expect(result).toBeNull()

    // Check the modal is removed from DOM
    const modalElement = document.querySelector('.tb-modal')
    expect(modalElement).toBeNull()
  })

  it('should close when clicking the overlay', async () => {
    // Show the modal
    const modalPromise = modal.show()

    // Find and click the overlay
    const overlay = document.querySelector('.tb-overlay') as HTMLElement
    overlay.click()

    // Get the result
    const result = await modalPromise

    // Should be null when closed via overlay
    expect(result).toBeNull()
  })
})
