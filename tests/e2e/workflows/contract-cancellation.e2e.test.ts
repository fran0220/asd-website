import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Contract Cancellation and Refund Processing', () => {
  let testDataService: TestDataService;
  let authService: AuthService;
  let professionalUser: TestUser;
  let parentUser: TestUser;
  let organizations: TestOrganization[];

  test.beforeEach(async ({ page, context }) => {
    testDataService = new TestDataService(page);
    authService = new AuthService(page);
    
    organizations = await testDataService.createTestOrganizations();
    const users = await testDataService.createTestUsers(organizations);
    professionalUser = users.find(u => u.role === 'professional')!;
    parentUser = users.find(u => u.role === 'parent')!;
  });

  test.afterEach(async () => {
    await testDataService.cleanupTestData();
  });

  test('Contract cancellation and refund processing', async ({ page }) => {
    // Create active contract with payments
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    // Parent requests cancellation
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/active');
    await page.click('[data-testid="request-cancellation-button"]');
    
    await page.selectOption('[data-testid="cancellation-reason"]', 'FAMILY_CIRCUMSTANCES');
    await page.fill('[data-testid="cancellation-details"]', 'Family relocating to different state');
    await page.fill('[data-testid="cancellation-date"]', '2024-02-01');
    
    await page.click('[data-testid="submit-cancellation-request"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Cancellation request submitted');
    
    // Professional reviews cancellation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/cancellations');
    
    await page.click('[data-testid="review-cancellation-button"]');
    await page.selectOption('[data-testid="cancellation-approval"]', 'APPROVED');
    
    // Calculate refund
    await page.click('[data-testid="calculate-refund-button"]');
    await expect(page.locator('[data-testid="refund-amount"]')).toBeVisible();
    
    await page.click('[data-testid="process-refund-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Refund processed successfully');
  });

  test('Early cancellation with penalty calculation', async ({ page }) => {
    // Create contract with early cancellation terms
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="request-cancellation-button"]');
    
    // Request immediate cancellation (before 30-day notice period)
    await page.selectOption('[data-testid="cancellation-reason"]', 'SERVICE_DISSATISFACTION');
    await page.fill('[data-testid="cancellation-details"]', 'Services not meeting expectations');
    
    const today = new Date();
    const immediateDate = today.toISOString().split('T')[0];
    await page.fill('[data-testid="cancellation-date"]', immediateDate);
    
    await page.click('[data-testid="submit-cancellation-request"]');
    
    // System should warn about early cancellation penalty
    await expect(page.locator('[data-testid="early-cancellation-warning"]')).toBeVisible();
    await expect(page.locator('[data-testid="penalty-amount"]')).toContainText('$');
    
    await page.check('[data-testid="acknowledge-penalty"]');
    await page.click('[data-testid="confirm-cancellation-with-penalty"]');
    
    // Professional processes with penalty
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/cancellations');
    
    await page.click('[data-testid="review-cancellation-button"]');
    await expect(page.locator('[data-testid="penalty-calculation"]')).toBeVisible();
    
    await page.click('[data-testid="approve-with-penalty-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Cancellation approved with penalty');
  });

  test('Cancellation dispute and resolution', async ({ page }) => {
    // Create contract and request cancellation
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="request-cancellation-button"]');
    
    await page.selectOption('[data-testid="cancellation-reason"]', 'PROFESSIONAL_CONDUCT');
    await page.fill('[data-testid="cancellation-details"]', 'Professional did not meet agreed standards');
    await page.click('[data-testid="submit-cancellation-request"]');
    
    // Professional denies cancellation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/cancellations');
    
    await page.click('[data-testid="review-cancellation-button"]');
    await page.selectOption('[data-testid="cancellation-approval"]', 'DENIED');
    await page.fill('[data-testid="denial-reason"]', 'Services were provided according to contract terms');
    await page.click('[data-testid="submit-denial-button"]');
    
    // Parent disputes the denial
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/cancellations');
    
    await page.click('[data-testid="dispute-denial-button"]');
    await page.fill('[data-testid="dispute-details"]', 'Professional was consistently late and unprepared');
    await page.click('[data-testid="attach-evidence-button"]');
    
    // Upload evidence
    const fileInput = page.locator('[data-testid="evidence-file-input"]');
    await fileInput.setInputFiles([{
      name: 'evidence.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Evidence of professional misconduct')
    }]);
    
    await page.click('[data-testid="submit-dispute-button"]');
    await expect(page.locator('[data-testid="dispute-submitted"]')).toBeVisible();
  });

  test('Partial service cancellation', async ({ page }) => {
    // Create multi-service contract
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="modify-services-button"]');
    
    // Cancel only speech therapy while keeping ABA
    await page.uncheck('[data-testid="service-speech-therapy"]');
    await page.fill('[data-testid="modification-reason"]', 'Child no longer needs speech therapy');
    await page.click('[data-testid="submit-modification-button"]');
    
    // Professional reviews partial cancellation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/modifications');
    
    await page.click('[data-testid="review-modification-button"]');
    await expect(page.locator('[data-testid="removed-services"]')).toContainText('Speech Therapy');
    await expect(page.locator('[data-testid="updated-total"]')).toBeVisible();
    
    await page.click('[data-testid="approve-modification-button"]');
    
    // Verify contract updated and prorated refund
    await expect(page.locator('[data-testid="prorated-refund"]')).toBeVisible();
    await page.click('[data-testid="process-prorated-refund-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Service modification approved and refund processed');
  });

  test('Cancellation workflow with notice period compliance', async ({ page }) => {
    // Create contract with 30-day notice requirement
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="request-cancellation-button"]');
    
    // Request cancellation with proper notice
    await page.selectOption('[data-testid="cancellation-reason"]', 'RELOCATION');
    await page.fill('[data-testid="cancellation-details"]', 'Moving to another city');
    
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 35); // 35 days notice
    await page.fill('[data-testid="cancellation-date"]', futureDate.toISOString().split('T')[0]);
    
    await page.click('[data-testid="submit-cancellation-request"]');
    
    // Should show compliance with notice period
    await expect(page.locator('[data-testid="notice-compliance"]')).toContainText('Notice period requirement met');
    await expect(page.locator('[data-testid="no-penalty-message"]')).toBeVisible();
    
    // Professional automatically approves compliant cancellation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/cancellations');
    
    await expect(page.locator('[data-testid="auto-approved"]')).toBeVisible();
    await page.click('[data-testid="process-final-cancellation-button"]');
    
    await expect(page.locator('[data-testid="cancellation-completed"]')).toBeVisible();
    await expect(page.locator('[data-testid="final-billing"]')).toContainText('Services through');
  });

  test('Bulk contract cancellation processing', async ({ page }) => {
    // Create multiple contracts for the same parent
    const contract1 = await testDataService.createTestContract(professionalUser, parentUser);
    const contract2 = await testDataService.createTestContract(professionalUser, parentUser);
    
    await testDataService.signContract(contract1, parentUser);
    await testDataService.signContract(contract2, parentUser);
    
    // Parent requests bulk cancellation
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/active');
    
    await page.click('[data-testid="bulk-actions-button"]');
    await page.check(`[data-testid="select-contract-${contract1}"]`);
    await page.check(`[data-testid="select-contract-${contract2}"]`);
    await page.click('[data-testid="bulk-cancel-button"]');
    
    await page.selectOption('[data-testid="bulk-cancellation-reason"]', 'FAMILY_CIRCUMSTANCES');
    await page.fill('[data-testid="bulk-cancellation-details"]', 'Family situation requires cancellation of all services');
    
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    await page.fill('[data-testid="bulk-cancellation-date"]', futureDate.toISOString().split('T')[0]);
    
    await page.click('[data-testid="submit-bulk-cancellation"]');
    
    // Professional processes bulk cancellation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/cancellations');
    
    await expect(page.locator('[data-testid="bulk-cancellation-request"]')).toBeVisible();
    await page.click('[data-testid="review-bulk-cancellation-button"]');
    
    await expect(page.locator('[data-testid="affected-contracts"]')).toContainText('2');
    await page.click('[data-testid="approve-bulk-cancellation-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Bulk cancellation processed successfully');
  });
});