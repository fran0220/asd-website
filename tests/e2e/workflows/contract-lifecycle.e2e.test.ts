import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Contract Lifecycle Management', () => {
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

  test('Complete contract lifecycle: generation → signature → payment processing', async ({ page }) => {
    // Step 1: Professional creates project that requires contract
    await authService.loginUser(professionalUser);
    await page.goto('/app/projects');
    
    await page.click('[data-testid="create-project-button"]');
    await page.fill('[data-testid="project-title"]', 'ASD Therapy Services Contract');
    await page.fill('[data-testid="project-description"]', 'Comprehensive therapy services requiring formal contract');
    await page.selectOption('[data-testid="project-template"]', 'THERAPY_SERVICES');
    
    // Add parent as client
    await page.fill('[data-testid="collaborator-email"]', parentUser.email);
    await page.selectOption('[data-testid="collaborator-role"]', 'client');
    await page.click('[data-testid="add-collaborator-button"]');
    
    await page.click('[data-testid="create-project-finish-button"]');
    const projectId = await page.locator('[data-testid="project-id"]').textContent();
    
    // Step 2: Generate contract from project
    await page.goto(`/app/projects/${projectId}/contracts`);
    await page.click('[data-testid="generate-contract-button"]');
    
    // Contract generation wizard
    await page.selectOption('[data-testid="contract-template"]', 'COMPREHENSIVE_THERAPY_SERVICES');
    await page.fill('[data-testid="contract-title"]', 'ASD Therapy Services Agreement');
    
    // Define services
    await page.click('[data-testid="add-service-button"]');
    await page.fill('[data-testid="service-name-0"]', 'Applied Behavior Analysis (ABA)');
    await page.fill('[data-testid="service-description-0"]', 'Individual ABA therapy sessions');
    await page.fill('[data-testid="service-quantity-0"]', '20');
    await page.fill('[data-testid="service-unit-0"]', 'hours');
    await page.fill('[data-testid="service-rate-0"]', '120');
    
    await page.click('[data-testid="add-service-button"]');
    await page.fill('[data-testid="service-name-1"]', 'Speech Therapy');
    await page.fill('[data-testid="service-description-1"]', 'Weekly speech and language therapy');
    await page.fill('[data-testid="service-quantity-1"]', '12');
    await page.fill('[data-testid="service-unit-1"]', 'sessions');
    await page.fill('[data-testid="service-rate-1"]', '80');
    
    // Contract terms
    await page.fill('[data-testid="contract-duration"]', '6');
    await page.selectOption('[data-testid="duration-unit"]', 'MONTHS');
    await page.selectOption('[data-testid="payment-schedule"]', 'MONTHLY');
    await page.fill('[data-testid="payment-due-days"]', '15');
    
    // Calculate totals
    await page.click('[data-testid="calculate-totals-button"]');
    await expect(page.locator('[data-testid="total-amount"]')).toContainText('$3,360');
    await expect(page.locator('[data-testid="monthly-amount"]')).toContainText('$560');
    
    // Additional terms
    await page.fill('[data-testid="cancellation-notice"]', '30');
    await page.check('[data-testid="include-confidentiality-clause"]');
    await page.check('[data-testid="include-liability-limitation"]');
    
    await page.click('[data-testid="generate-contract-document"]');
    
    // Wait for contract generation
    await expect(page.locator('[data-testid="contract-preview"]')).toBeVisible({ timeout: 30000 });
    
    // Review generated contract
    await expect(page.locator('[data-testid="contract-title"]')).toContainText('ASD Therapy Services Agreement');
    await expect(page.locator('[data-testid="contract-services"]')).toContainText('Applied Behavior Analysis');
    await expect(page.locator('[data-testid="contract-services"]')).toContainText('Speech Therapy');
    await expect(page.locator('[data-testid="contract-total"]')).toContainText('$3,360');
    
    await page.click('[data-testid="approve-contract-button"]');
    await page.click('[data-testid="send-for-signature-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Contract sent for signature');
    
    const contractId = await page.locator('[data-testid="contract-id"]').textContent();
    expect(contractId).toBeTruthy();
    
    // Step 3: Parent receives and reviews contract
    await authService.loginUser(parentUser);
    await page.goto('/app/contracts/pending');
    
    await expect(page.locator('[data-testid="pending-contract"]')).toBeVisible();
    await expect(page.locator('[data-testid="contract-notification"]')).toContainText('New contract requires your signature');
    
    await page.click('[data-testid="review-contract-button"]');
    
    // Contract review interface
    await expect(page.locator('[data-testid="contract-document"]')).toBeVisible();
    await expect(page.locator('[data-testid="contract-summary"]')).toBeVisible();
    
    // Review contract sections
    await page.click('[data-testid="expand-services-section"]');
    await expect(page.locator('[data-testid="service-aba"]')).toContainText('20 hours');
    await expect(page.locator('[data-testid="service-speech"]')).toContainText('12 sessions');
    
    await page.click('[data-testid="expand-payment-section"]');
    await expect(page.locator('[data-testid="payment-schedule"]')).toContainText('Monthly');
    await expect(page.locator('[data-testid="monthly-payment"]')).toContainText('$560');
    
    await page.click('[data-testid="expand-terms-section"]');
    await expect(page.locator('[data-testid="contract-duration"]')).toContainText('6 months');
    await expect(page.locator('[data-testid="cancellation-terms"]')).toContainText('30 days notice');
    
    // Step 4: Electronic signature process
    await page.click('[data-testid="proceed-to-signature-button"]');
    
    // Signature acknowledgment
    await page.check('[data-testid="acknowledge-terms"]');
    await page.check('[data-testid="acknowledge-fees"]');
    await page.check('[data-testid="acknowledge-cancellation"]');
    
    // Digital signature
    await page.click('[data-testid="sign-contract-button"]');
    
    // Electronic signature pad
    const signatureCanvas = page.locator('[data-testid="signature-canvas"]');
    
    // Draw signature
    await signatureCanvas.hover({ position: { x: 50, y: 50 } });
    await page.mouse.down();
    await signatureCanvas.hover({ position: { x: 100, y: 80 } });
    await signatureCanvas.hover({ position: { x: 150, y: 60 } });
    await signatureCanvas.hover({ position: { x: 200, y: 90 } });
    await page.mouse.up();
    
    // Verify signature
    await expect(page.locator('[data-testid="signature-preview"]')).toBeVisible();
    
    // Add signature date and title
    await page.fill('[data-testid="signatory-name"]', 'Test Parent');
    await page.fill('[data-testid="signatory-title"]', 'Legal Guardian');
    const today = new Date().toISOString().split('T')[0];
    await page.fill('[data-testid="signature-date"]', today);
    
    await page.click('[data-testid="confirm-signature-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Contract signed successfully');
    
    // Step 5: Contract execution and payment setup
    await expect(page.locator('[data-testid="contract-signed-confirmation"]')).toBeVisible();
    await page.click('[data-testid="setup-payment-method-button"]');
    
    // Payment method setup
    await page.selectOption('[data-testid="payment-method-type"]', 'CREDIT_CARD');
    
    // Mock credit card form (in real implementation, would use Stripe or similar)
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
    await page.selectOption('[data-testid="auto-pay-date"]', '1'); // 1st of each month
    
    await page.click('[data-testid="confirm-payment-setup-button"]');
    
    // Step 6: First payment processing
    await expect(page.locator('[data-testid="payment-schedule-preview"]')).toBeVisible();
    await page.click('[data-testid="process-first-payment-button"]');
    
    // Payment confirmation
    await expect(page.locator('[data-testid="payment-amount"]')).toContainText('$560.00');
    await expect(page.locator('[data-testid="payment-description"]')).toContainText('Month 1 - ASD Therapy Services');
    
    await page.click('[data-testid="confirm-payment-button"]');
    
    // Wait for payment processing
    await expect(page.locator('[data-testid="payment-processing"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible({ timeout: 30000 });
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Payment processed successfully');
    
    const paymentId = await page.locator('[data-testid="payment-id"]').textContent();
    expect(paymentId).toBeTruthy();
    
    // Step 7: Professional receives contract execution and payment confirmation
    await authService.loginUser(professionalUser);
    await page.goto('/app/contracts/active');
    
    await expect(page.locator('[data-testid="active-contract"]')).toContainText('ASD Therapy Services Agreement');
    await expect(page.locator('[data-testid="contract-status"]')).toContainText('EXECUTED');
    
    await page.goto('/app/payments/received');
    await expect(page.locator('[data-testid="received-payment"]')).toContainText('$560.00');
    await expect(page.locator('[data-testid="payment-status"]')).toContainText('COMPLETED');
  });

  test('Contract modification and amendment workflow', async ({ page }) => {
    // Create and execute contract first using service
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    
    // Professional requests amendment
    await authService.loginUser(professionalUser);
    await page.goto(`/app/contracts/${contractId}`);
    await page.click('[data-testid="request-amendment-button"]');
    
    // Request to add additional service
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
    await expect(page.locator('[data-testid="new-monthly-amount"]')).toContainText('$693.33'); // Updated amount
    
    await page.click('[data-testid="approve-amendment-button"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Amendment approved');
  });

  test('Monthly payment automation verification', async ({ page }) => {
    // Create executed contract with payment setup
    const contractId = await testDataService.createTestContract(professionalUser, parentUser);
    await testDataService.signContract(contractId, parentUser);
    await testDataService.setupPayment(contractId, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/contracts/${contractId}/payments`);
    
    // View payment schedule
    await expect(page.locator('[data-testid="payment-schedule"]')).toBeVisible();
    await expect(page.locator('[data-testid="upcoming-payments"]')).toHaveCount(5); // Remaining 5 months
    
    // Simulate next month payment
    await page.click('[data-testid="process-next-payment-button"]');
    await expect(page.locator('[data-testid="payment-amount"]')).toContainText('$560.00');
    await expect(page.locator('[data-testid="payment-description"]')).toContainText('Month 2');
    
    // Payment history and reporting
    await page.goto('/app/payments/history');
    
    await expect(page.locator('[data-testid="payment-history-table"]')).toBeVisible();
    await expect(page.locator('[data-testid="payment-row"]')).toHaveCount(1);
    
    // Export payment report
    await page.click('[data-testid="export-payments-button"]');
    await page.selectOption('[data-testid="export-format"]', 'PDF');
    await page.selectOption('[data-testid="export-period"]', 'MONTH');
    await page.click('[data-testid="generate-report-button"]');
    
    await expect(page.locator('[data-testid="report-download-link"]')).toBeVisible({ timeout: 15000 });
  });
});