import { test, expect } from '@playwright/test';

test.describe('Dataset Verification Flow', () => {
  test('should verify dataset consent coverage', async ({ page }) => {
    // Log in first
    await page.goto('/login');
    await page.fill('input[name="email"]', 'marketplace@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Navigate to verification tool
    await page.goto('/dashboard/verify-dataset');
    
    // Upload dataset file (assuming a file upload interface)
    await page.setInputFiles('input[type="file"]', {
      name: 'test_dataset.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({
        users: ['user-1', 'user-2', 'user-3'],
        required_purposes: ['ml_training'],
        required_data_types: ['chat_messages']
      }))
    });
    
    // Click verify button
    await page.click('button:has-text("Verify Dataset")');
    
    // Wait for verification to complete
    await expect(page.locator('.verification-result')).toBeVisible({ timeout: 30000 });
    
    // Check verification results
    await expect(page.locator('.verification-result')).toContainText('Verification Complete');
    await expect(page.locator('.verification-stats')).toContainText('Total Records: 3');
    
    // Check consent coverage percentage
    const coverageText = await page.locator('.consent-coverage').textContent();
    const coveragePercentage = parseFloat(coverageText?.match(/(\d+)%/)?.[1] || '0');
    expect(coveragePercentage).toBeGreaterThan(0);
    
    // Verify download report button is available
    await expect(page.locator('button:has-text("Download Report")')).toBeVisible();
  });
  
  test('should show detailed consent breakdown', async ({ page }) => {
    // Log in and navigate to dataset verification results page
    await page.goto('/login');
    await page.fill('input[name="email"]', 'marketplace@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Assuming we have a saved verification result
    await page.goto('/dashboard/verification-results');
    
    // Click on the first result
    await page.click('.verification-result-item:first-child');
    
    // Verify detailed breakdown is shown
    await expect(page.locator('.consent-breakdown')).toBeVisible();
    
    // Check presence of different metrics
    await expect(page.locator('.consent-by-purpose')).toBeVisible();
    await expect(page.locator('.consent-by-data-type')).toBeVisible();
    await expect(page.locator('.revocation-status')).toBeVisible();
    
    // Verify graph or chart is displayed
    await expect(page.locator('.chart-container')).toBeVisible();
  });
});