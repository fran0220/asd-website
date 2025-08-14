import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Contract Generation and Signing Workflow', () => {
  let testDataService: TestDataService;
  let authService: AuthService;
  let professionalUser: TestUser;
  let parentUser: TestUser;
  let organizations: TestOrganization[];

  test.beforeEach(async ({ page }) => {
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

  test('Generate contract from project services', async ({ page }) => {
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/contracts`);
    
    await page.click('[data-testid="generate-contract-button"]');
    await page.selectOption('[data-testid="contract-template"]', 'COMPREHENSIVE_SERVICES');
    await page.fill('[data-testid="contract-title"]', 'ASD Support Services Agreement');
    
    // Define services and pricing
    await page.click('[data-testid="add-service-button"]');
    await page.fill('[data-testid="service-name-0"]', 'Speech Therapy');
    await page.fill('[data-testid="service-quantity-0"]', '12');
    await page.fill('[data-testid="service-rate-0"]', '80');
    
    await page.click('[data-testid="add-service-button"]');
    await page.fill('[data-testid="service-name-1"]', 'Behavioral Support');
    await page.fill('[data-testid="service-quantity-1"]', '20');
    await page.fill('[data-testid="service-rate-1"]', '120');
    
    // Set contract terms
    await page.fill('[data-testid="contract-duration"]', '6');
    await page.selectOption('[data-testid="payment-schedule"]', 'MONTHLY');
    
    await page.click('[data-testid="generate-contract-document"]');
    
    await expect(page.locator('[data-testid="contract-preview"]')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('[data-testid="total-amount"]')).toContainText('$3,360');
    
    await page.click('[data-testid="send-for-signature-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Contract sent for signature');
  });

  test('Parent reviews and signs contract', async ({ page }) => {
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/pending');
    
    await expect(page.locator('[data-testid="pending-contract"]')).toBeVisible();
    await page.click('[data-testid="review-contract-button"]');
    
    // Review contract sections
    await expect(page.locator('[data-testid="contract-terms"]')).toBeVisible();
    await expect(page.locator('[data-testid="service-details"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-schedule"]')).toBeVisible();
    
    await page.click('[data-testid="expand-services-section"]');
    await expect(page.locator('[data-testid="service-list"]')).toBeVisible();
    
    await page.click('[data-testid="expand-payment-section"]');
    await expect(page.locator('[data-testid="payment-terms"]')).toBeVisible();
    
    // Proceed to signature
    await page.click('[data-testid="proceed-to-signature-button"]');
    
    // Signature acknowledgments
    await page.check('[data-testid="acknowledge-terms"]');
    await page.check('[data-testid="acknowledge-fees"]');
    await page.check('[data-testid="acknowledge-cancellation"]');
    
    await page.click('[data-testid="sign-contract-button"]');
    
    // Digital signature
    const signatureCanvas = page.locator('[data-testid="signature-canvas"]');
    await signatureCanvas.hover({ position: { x: 50, y: 50 } });
    await page.mouse.down();
    await signatureCanvas.hover({ position: { x: 150, y: 80 } });
    await page.mouse.up();
    
    await page.fill('[data-testid="signatory-name"]', 'Test Parent');
    await page.fill('[data-testid="signatory-title"]', 'Legal Guardian');
    
    await page.click('[data-testid="confirm-signature-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Contract signed successfully');
  });

  test('Contract execution and payment setup', async ({ page }) => {
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}/payment-setup`);
    
    // Payment method setup
    await page.selectOption('[data-testid="payment-method-type"]', 'CREDIT_CARD');
    await page.fill('[data-testid="card-number"]', '4111111111111111');
    await page.fill('[data-testid="card-expiry"]', '12/25');
    await page.fill('[data-testid="card-cvc"]', '123');
    await page.fill('[data-testid="cardholder-name"]', 'Test Parent');
    
    // Billing address
    await page.fill('[data-testid="billing-address"]', '123 Test Street');
    await page.fill('[data-testid="billing-city"]', 'Test City');
    await page.fill('[data-testid="billing-state"]', 'CA');
    await page.fill('[data-testid="billing-zip"]', '12345');
    
    await page.click('[data-testid="save-payment-method-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Payment method saved successfully');
    
    // Setup automatic payments
    await page.check('[data-testid="enable-auto-pay"]');
    await page.selectOption('[data-testid="auto-pay-date"]', '1');
    await page.click('[data-testid="confirm-payment-setup-button"]');
    
    // Process first payment
    await page.click('[data-testid="process-first-payment-button"]');
    await expect(page.locator('[data-testid="payment-amount"]')).toBeVisible();
    await page.click('[data-testid="confirm-payment-button"]');
    
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Payment processed successfully');
  });

  test('Professional receives contract execution notification', async ({ page }) => {
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/active');
    
    await expect(page.locator(`[data-testid="contract-${contractId}"]`)).toBeVisible();
    await expect(page.locator('[data-testid="contract-status"]')).toContainText('EXECUTED');
    
    // Check notifications
    await page.goto('/app/notifications');
    await expect(page.locator('[data-testid="contract-executed-notification"]')).toBeVisible();
    
    // View payment received
    await page.goto('/app/payments/received');
    await expect(page.locator('[data-testid="payment-received"]')).toBeVisible();
  });

  test('Contract modification and amendment workflow', async ({ page }) => {
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/contracts/${contractId}`);
    
    await page.click('[data-testid="request-amendment-button"]');
    await page.fill('[data-testid="amendment-reason"]', 'Add occupational therapy services');
    
    await page.click('[data-testid="add-service-amendment"]');
    await page.fill('[data-testid="new-service-name"]', 'Occupational Therapy');
    await page.fill('[data-testid="new-service-quantity"]', '8');
    await page.fill('[data-testid="new-service-rate"]', '100');
    
    await page.click('[data-testid="submit-amendment-request"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Amendment request submitted');
    
    // Parent reviews and approves amendment
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/amendments');
    
    await expect(page.locator('[data-testid="pending-amendment"]')).toBeVisible();
    await page.click('[data-testid="review-amendment-button"]');
    
    await expect(page.locator('[data-testid="amendment-changes"]')).toContainText('Occupational Therapy');
    await page.click('[data-testid="approve-amendment-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Amendment approved');
  });

  test('Contract cancellation workflow', async ({ page }) => {
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    await authService.loginUser(parentUser);
    await page.goto(`/app/contracts/${contractId}`);
    
    await page.click('[data-testid="request-cancellation-button"]');
    await page.selectOption('[data-testid="cancellation-reason"]', 'FAMILY_CIRCUMSTANCES');
    await page.fill('[data-testid="cancellation-details"]', 'Family relocating to different state');
    
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    await page.fill('[data-testid="effective-date"]', futureDate.toISOString().split('T')[0]);
    
    await page.click('[data-testid="submit-cancellation-request"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Cancellation request submitted');
    
    // Professional reviews cancellation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/cancellations');
    
    await expect(page.locator('[data-testid="cancellation-request"]')).toBeVisible();
    await page.click('[data-testid="review-cancellation-button"]');
    await page.selectOption('[data-testid="cancellation-approval"]', 'APPROVED');
    await page.click('[data-testid="approve-cancellation-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Cancellation approved');
  });
});