import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Contract Dispute Management', () => {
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

  test('Contract dispute and resolution workflow', async ({ page }) => {
    // Create and sign contract first using service
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    // Parent initiates dispute
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="report-issue-button"]');
    
    await page.selectOption('[data-testid="dispute-type"]', 'SERVICE_QUALITY');
    await page.fill('[data-testid="dispute-description"]', 'Services provided do not match contract specifications');
    await page.click('[data-testid="submit-dispute-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Dispute reported successfully');
    
    // Professional responds to dispute
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/disputes');
    
    await expect(page.locator('[data-testid="pending-dispute"]')).toBeVisible();
    await page.click('[data-testid="respond-to-dispute-button"]');
    
    await page.fill('[data-testid="dispute-response"]', 'We will review the service delivery and make necessary adjustments');
    await page.selectOption('[data-testid="proposed-resolution"]', 'SERVICE_ADJUSTMENT');
    await page.click('[data-testid="submit-response-button"]');
    
    // Resolution tracking
    await expect(page.locator('[data-testid="dispute-status"]')).toContainText('UNDER_REVIEW');
  });

  test('Dispute escalation process', async ({ page }) => {
    // Create executed contract
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    // Parent creates dispute
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="report-issue-button"]');
    
    await page.selectOption('[data-testid="dispute-type"]', 'BILLING_ISSUE');
    await page.fill('[data-testid="dispute-description"]', 'Charged for services not received');
    await page.selectOption('[data-testid="dispute-priority"]', 'HIGH');
    await page.click('[data-testid="submit-dispute-button"]');
    
    // Professional provides initial response
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/disputes');
    await page.click('[data-testid="respond-to-dispute-button"]');
    await page.fill('[data-testid="dispute-response"]', 'We need to review billing records');
    await page.click('[data-testid="submit-response-button"]');
    
    // Parent escalates if not satisfied
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/disputes');
    await page.click('[data-testid="escalate-dispute-button"]');
    await page.fill('[data-testid="escalation-reason"]', 'Initial response inadequate, requesting manager review');
    await page.click('[data-testid="confirm-escalation-button"]');
    
    await expect(page.locator('[data-testid="dispute-status"]')).toContainText('ESCALATED');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Dispute escalated successfully');
  });

  test('Dispute resolution with refund', async ({ page }) => {
    // Create contract with payment history
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    // Parent disputes billing
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="report-issue-button"]');
    
    await page.selectOption('[data-testid="dispute-type"]', 'BILLING_ISSUE');
    await page.fill('[data-testid="dispute-description"]', 'Overcharged for cancelled session');
    await page.fill('[data-testid="disputed-amount"]', '120.00');
    await page.click('[data-testid="submit-dispute-button"]');
    
    // Professional acknowledges and offers refund
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/disputes');
    await page.click('[data-testid="respond-to-dispute-button"]');
    
    await page.selectOption('[data-testid="proposed-resolution"]', 'PARTIAL_REFUND');
    await page.fill('[data-testid="refund-amount"]', '120.00');
    await page.fill('[data-testid="dispute-response"]', 'We acknowledge the error and will process a refund');
    await page.click('[data-testid="submit-response-button"]');
    
    // Parent accepts resolution
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/disputes');
    await page.click('[data-testid="accept-resolution-button"]');
    
    await expect(page.locator('[data-testid="dispute-status"]')).toContainText('RESOLVED');
    await expect(page.locator('[data-testid="refund-processing"]')).toBeVisible();
  });

  test('Multiple dispute tracking and management', async ({ page }) => {
    // Create multiple contracts for comprehensive dispute testing
    const contractId1 = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId1, parentUser);
    
    const contractId2 = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId2, parentUser);
    
    // Create multiple disputes
    await authService.loginUser(parentUser);
    
    // First dispute
    await page.goto(`/app/contracts/${contractId1}`);
    await page.click('[data-testid="report-issue-button"]');
    await page.selectOption('[data-testid="dispute-type"]', 'SERVICE_QUALITY');
    await page.fill('[data-testid="dispute-description"]', 'First dispute - service quality');
    await page.click('[data-testid="submit-dispute-button"]');
    
    // Second dispute
    await page.goto(`/app/contracts/${contractId2}`);
    await page.click('[data-testid="report-issue-button"]');
    await page.selectOption('[data-testid="dispute-type"]', 'SCHEDULING');
    await page.fill('[data-testid="dispute-description"]', 'Second dispute - scheduling conflict');
    await page.click('[data-testid="submit-dispute-button"]');
    
    // Professional manages multiple disputes
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/disputes');
    
    await expect(page.locator('[data-testid="dispute-list"]')).toBeVisible();
    await expect(page.locator('[data-testid="pending-dispute"]')).toHaveCount(2);
    
    // Filter disputes by type
    await page.selectOption('[data-testid="dispute-filter"]', 'SERVICE_QUALITY');
    await expect(page.locator('[data-testid="pending-dispute"]')).toHaveCount(1);
    
    // View dispute analytics
    await page.click('[data-testid="dispute-analytics-button"]');
    await expect(page.locator('[data-testid="total-disputes"]')).toContainText('2');
    await expect(page.locator('[data-testid="pending-disputes"]')).toContainText('2');
  });
});