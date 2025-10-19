import { test, expect } from '@playwright/test';

test.describe('CCPA Compliance Flow', () => {
  // Store state across tests
  let consentId: string;

  test.beforeEach(async ({ page }) => {
    // Log in first
    await page.goto('/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to consents page
    await page.goto('/dashboard/consents');
    
    // If we don't have a consent ID yet, create one
    if (!consentId) {
      // Navigate to the SDK test page
      await page.goto('/sdk-test.html');
      
      // Click on the button that triggers consent modal
      await page.click('#showConsentModal');
      
      // Wait for modal to appear
      await expect(page.locator('.tracebase-modal')).toBeVisible();
      
      // Accept consent
      await page.click('.tracebase-modal button:has-text("Accept")');
      
      // Extract the consent ID
      const resultText = await page.locator('#consentResult').textContent();
      const match = resultText?.match(/consent_id: ([a-f0-9-]+)/);
      if (match) {
        consentId = match[1];
      }
      
      // Navigate back to consents page
      await page.goto('/dashboard/consents');
    }
  });

  test('should show Do Not Sell toggle in consent modal', async ({ page }) => {
    // Navigate to the SDK test page
    await page.goto('/sdk-test.html');
    
    // Click on the button that triggers consent modal
    await page.click('#showConsentModal');
    
    // Wait for modal to appear
    await expect(page.locator('.tracebase-modal')).toBeVisible();
    
    // Verify "Do Not Sell My Personal Information" toggle is visible
    await expect(page.locator('text="Do Not Sell My Personal Information"')).toBeVisible();
    
    // Check the toggle
    await page.check('.do-not-sell-toggle');
    
    // Accept consent
    await page.click('.tracebase-modal button:has-text("Accept")');
    
    // Verify consent recorded with Do Not Sell flag
    await expect(page.locator('#consentResult')).toContainText('do_not_sell: true');
  });

  test('should revoke consent and verify revocation', async ({ page }) => {
    // Search for our consent
    await page.fill('input[name="search"]', consentId);
    await page.click('button:has-text("Search")');
    
    // Click on the consent to view details
    await page.click(`tr:has-text("${consentId}")`);
    
    // Verify we're on the consent details page
    await expect(page).toHaveURL(new RegExp(`/dashboard/consents/${consentId}`));
    
    // Click revoke consent button
    await page.click('button:has-text("Revoke Consent")');
    
    // Enter reason in modal
    await page.fill('textarea[name="revocationReason"]', 'CCPA user request');
    
    // Confirm revocation
    await page.click('button:has-text("Confirm Revocation")');
    
    // Verify revocation success message
    await expect(page.locator('.toast')).toContainText('Consent revoked successfully');
    
    // Verify revocation status on details page
    await expect(page.locator('.revocation-status')).toContainText('Revoked');
    await expect(page.locator('.revocation-reason')).toContainText('CCPA user request');
    await expect(page.locator('.revoked-at')).toBeVisible();
  });

  test('should verify revoked status appears on proof page', async ({ page }) => {
    // Go directly to the proof page
    await page.goto(`/proof/${consentId}`);
    
    // Verify revoked status is shown
    await expect(page.locator('.revocation-badge')).toBeVisible();
    await expect(page.locator('.revocation-badge')).toContainText('Revoked');
    
    // Check revocation reason is displayed
    await expect(page.locator('.revocation-reason')).toContainText('CCPA user request');
    
    // Verify revocation time is shown
    await expect(page.locator('.revoked-at')).toBeVisible();
  });

  test('should handle batch revocation for CCPA compliance', async ({ page }) => {
    // Navigate to batch operations page
    await page.goto('/dashboard/batch-operations');
    
    // Enter user ID for batch revocation
    await page.fill('input[name="userId"]', 'test-user-123');
    
    // Select batch revocation operation
    await page.selectOption('select[name="operationType"]', 'batch-revoke');
    
    // Enter CCPA as reason
    await page.fill('textarea[name="reason"]', 'CCPA account deletion request');
    
    // Execute batch operation
    await page.click('button:has-text("Execute Batch Operation")');
    
    // Wait for operation to complete
    await expect(page.locator('.operation-status')).toContainText('Complete', { timeout: 30000 });
    
    // Verify success message
    await expect(page.locator('.operation-results')).toContainText('consents revoked');
  });
});