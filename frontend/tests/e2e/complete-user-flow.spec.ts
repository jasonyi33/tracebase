import { test, expect } from '@playwright/test';

test.describe('Complete User Flow', () => {
  // Store state across tests
  let consentId: string;

  test('should sign up and login', async ({ page }) => {
    await page.goto('/login');
    
    // Check if we're on the login page
    await expect(page).toHaveTitle(/Login/);
    
    // Use test credentials to login (these would need to be created in advance or use a test account)
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Verify we've navigated to the dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('should create a policy', async ({ page }) => {
    await page.goto('/dashboard/policies');
    
    // Click on create new policy button
    await page.click('text=Create New Policy');
    
    // Fill in policy form
    await page.fill('input[name="title"]', 'Test Policy');
    await page.fill('textarea[name="description"]', 'This is a test policy for E2E testing');
    
    // Select purposes (assuming checkboxes)
    await page.check('input[value="ml_training"]');
    await page.check('input[value="analytics"]');
    
    // Select data types
    await page.check('input[value="chat_messages"]');
    await page.check('input[value="user_profile"]');
    
    // Set retention period
    await page.selectOption('select[name="retentionPeriod"]', '2_years');
    
    // Submit the form
    await page.click('button[type="submit"]');
    
    // Verify policy creation was successful
    await expect(page.locator('.toast')).toContainText('Policy created');
    
    // Verify we're back on the policies list page and our new policy is listed
    await expect(page).toHaveURL(/\/dashboard\/policies/);
    await expect(page.locator('table')).toContainText('Test Policy');
  });

  test('should record consent via SDK', async ({ page }) => {
    // Navigate to the test page that uses the SDK
    await page.goto('/sdk-test.html');
    
    // Click on the button that triggers consent modal
    await page.click('#showConsentModal');
    
    // Wait for modal to appear
    await expect(page.locator('.tracebase-modal')).toBeVisible();
    
    // Accept consent
    await page.click('.tracebase-modal button:has-text("Accept")');
    
    // Verify success message
    await expect(page.locator('#consentResult')).toContainText('Consent recorded successfully');
    
    // Extract the consent ID for later verification
    const resultText = await page.locator('#consentResult').textContent();
    const match = resultText?.match(/consent_id: ([a-f0-9-]+)/);
    if (match) {
      consentId = match[1];
      expect(consentId).toBeTruthy();
    }
  });

  test('should view consent in dashboard', async ({ page }) => {
    // Navigate to consents page
    await page.goto('/dashboard/consents');
    
    // Use the search functionality to find our consent
    await page.fill('input[name="search"]', consentId);
    await page.click('button:has-text("Search")');
    
    // Verify our consent appears in the results
    await expect(page.locator(`tr:has-text("${consentId}")`)).toBeVisible();
    
    // Click on the consent to view details
    await page.click(`tr:has-text("${consentId}")`);
    
    // Verify we're on the consent details page
    await expect(page).toHaveURL(new RegExp(`/dashboard/consents/${consentId}`));
    
    // Verify consent details
    await expect(page.locator('.consent-details')).toContainText('ml_training');
    await expect(page.locator('.consent-details')).toContainText('analytics');
    await expect(page.locator('.consent-details')).toContainText('chat_messages');
    await expect(page.locator('.consent-details')).toContainText('user_profile');
  });

  test('should verify consent proof page', async ({ page }) => {
    // Navigate to the public proof page
    await page.goto(`/proof/${consentId}`);
    
    // Verify proof page loads successfully
    await expect(page.locator('.verification-badge')).toBeVisible();
    await expect(page.locator('.verification-badge')).toContainText('Verified');
    
    // Verify blockchain details are visible
    await expect(page.locator('.blockchain-details')).toBeVisible();
    
    // Check if the consent data is displayed correctly
    await expect(page.locator('.consent-purposes')).toContainText('ml_training');
    await expect(page.locator('.consent-data-types')).toContainText('chat_messages');
  });
});