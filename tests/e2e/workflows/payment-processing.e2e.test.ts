import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Payment Processing and Management', () => {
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

  test('Payment failure and retry mechanism', async ({ page }) => {
    // Create executed contract
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    // Setup payment method that will fail
    await authService.loginUser(parentUser);
    await page.goto('/app/payments/methods');
    await page.click('[data-testid="add-payment-method"]');
    
    // Use test card that will be declined
    await page.fill('[data-testid="card-number"]', '4000000000000002');
    await page.fill('[data-testid="card-expiry"]', '12/25');
    await page.fill('[data-testid="card-cvc"]', '123');
    await page.click('[data-testid="save-payment-method-button"]');
    
    // Attempt payment processing
    await page.goto('/app/contracts/active');
    await page.click('[data-testid="process-payment-button"]');
    
    // Payment should fail
    await expect(page.locator('[data-testid="payment-failed"]')).toBeVisible();
    await expect(page.locator('[data-testid="retry-payment-button"]')).toBeVisible();
    
    // Update payment method and retry
    await page.click('[data-testid="update-payment-method"]');
    await page.fill('[data-testid="card-number"]', '4111111111111111'); // Valid test card
    await page.click('[data-testid="save-payment-method-button"]');
    
    await page.click('[data-testid="retry-payment-button"]');
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible();
  });

  test('Payment method management and updates', async ({ page }) => {
    await authService.loginUser(parentUser);
    await page.goto('/app/payments/methods');
    
    // Add primary payment method
    await page.click('[data-testid="add-payment-method"]');
    await page.fill('[data-testid="card-number"]', '4111111111111111');
    await page.fill('[data-testid="card-expiry"]', '12/25');
    await page.fill('[data-testid="card-cvc"]', '123');
    await page.fill('[data-testid="cardholder-name"]', 'Test Parent');
    await page.click('[data-testid="set-as-primary"]');
    await page.click('[data-testid="save-payment-method-button"]');
    
    await expect(page.locator('[data-testid="primary-payment-method"]')).toBeVisible();
    
    // Add backup payment method
    await page.click('[data-testid="add-payment-method"]');
    await page.fill('[data-testid="card-number"]', '5555555555554444');
    await page.fill('[data-testid="card-expiry"]', '10/26');
    await page.fill('[data-testid="card-cvc"]', '456');
    await page.fill('[data-testid="cardholder-name"]', 'Test Parent Backup');
    await page.click('[data-testid="save-payment-method-button"]');
    
    await expect(page.locator('[data-testid="payment-method-list"]')).toContainText('****4444');
    
    // Update primary payment method
    await page.click('[data-testid="edit-primary-payment"]');
    await page.fill('[data-testid="card-expiry"]', '12/27'); // Update expiry
    await page.click('[data-testid="update-payment-method-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Payment method updated successfully');
  });

  test('Automated payment scheduling and processing', async ({ page }) => {
    // Create contract with payment schedule
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}/payments`);
    
    // Verify payment schedule
    await expect(page.locator('[data-testid="payment-schedule"]')).toBeVisible();
    await expect(page.locator('[data-testid="next-payment-date"]')).toBeVisible();
    await expect(page.locator('[data-testid="monthly-amount"]')).toContainText('$560.00');
    
    // Enable autopay
    await page.click('[data-testid="enable-autopay-button"]');
    await page.selectOption('[data-testid="autopay-date"]', '1'); // 1st of month
    await page.click('[data-testid="confirm-autopay-button"]');
    
    await expect(page.locator('[data-testid="autopay-enabled"]')).toBeVisible();
    
    // Process upcoming payment manually
    await page.click('[data-testid="process-next-payment-button"]');
    await page.click('[data-testid="confirm-payment-button"]');
    
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-confirmation"]')).toContainText('Payment processed successfully');
  });

  test('Payment history and receipt management', async ({ page }) => {
    // Create contract with payment history
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto('/app/payments/history');
    
    // View payment history
    await expect(page.locator('[data-testid="payment-history-table"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-row"]')).toHaveCount.greaterThanOrEqual(1);
    
    // Download receipt
    await page.click('[data-testid="download-receipt-button"]');
    await expect(page.locator('[data-testid="receipt-download"]')).toBeVisible();
    
    // Export payment history
    await page.click('[data-testid="export-payments-button"]');
    await page.selectOption('[data-testid="export-format"]', 'CSV');
    await page.fill('[data-testid="start-date"]', '2024-01-01');
    await page.fill('[data-testid="end-date"]', '2024-12-31');
    await page.click('[data-testid="export-confirm-button"]');
    
    await expect(page.locator('[data-testid="export-download-link"]')).toBeVisible({ timeout: 10000 });
    
    // Filter payments by status
    await page.selectOption('[data-testid="payment-status-filter"]', 'COMPLETED');
    await expect(page.locator('[data-testid="filtered-payments"]')).toBeVisible();
  });

  test('Partial payments and payment plans', async ({ page }) => {
    // Create high-value contract
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}/payments`);
    
    // Request payment plan modification
    await page.click('[data-testid="modify-payment-plan-button"]');
    await page.selectOption('[data-testid="payment-frequency"]', 'WEEKLY');
    await page.fill('[data-testid="partial-payment-amount"]', '140.00'); // Split monthly into weekly
    await page.fill('[data-testid="plan-reason"]', 'Prefer weekly payments for better cash flow management');
    await page.click('[data-testid="request-modification-button"]');
    
    // Professional reviews and approves modification
    await authService.loginUser(professionalUser);
    await page.goto('/app/payments/modification-requests');
    
    await expect(page.locator('[data-testid="pending-modification"]')).toBeVisible();
    await page.click('[data-testid="review-modification-button"]');
    await page.click('[data-testid="approve-modification-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Payment plan modified successfully');
    
    // Process partial payment
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}/payments`);
    
    await page.click('[data-testid="make-partial-payment-button"]');
    await page.fill('[data-testid="partial-amount"]', '140.00');
    await page.click('[data-testid="process-partial-payment-button"]');
    
    await expect(page.locator('[data-testid="partial-payment-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="remaining-balance"]')).toContainText('$420.00');
  });

  test('Professional payment analytics and reporting', async ({ page }) => {
    // Create multiple contracts for comprehensive analytics
    const contract1 = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contract1, parentUser);
    await testDataService.setupPayment(contract1, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto('/app/payments/analytics');
    
    // View payment analytics dashboard
    await expect(page.locator('[data-testid="total-revenue"]')).toBeVisible();
    await expect(page.locator('[data-testid="monthly-revenue"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-success-rate"]')).toBeVisible();
    
    // Generate revenue report
    await page.click('[data-testid="generate-revenue-report-button"]');
    await page.selectOption('[data-testid="report-period"]', 'QUARTERLY');
    await page.selectOption('[data-testid="report-format"]', 'PDF');
    await page.click('[data-testid="generate-report-button"]');
    
    await expect(page.locator('[data-testid="report-generation-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="report-download-link"]')).toBeVisible({ timeout: 15000 });
    
    // View payment trends
    await page.click('[data-testid="payment-trends-tab"]');
    await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-method-breakdown"]')).toBeVisible();
  });
});