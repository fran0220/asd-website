import { test, expect } from '@playwright/test';
import { TestEnvironment, TestUser, TestOrganization } from '../setup/test-environment';

test.describe('Authentication and Organization Access Control', () => {
  let testEnv: TestEnvironment;
  let organizations: TestOrganization[];
  let users: TestUser[];

  test.beforeEach(async ({ page, context }) => {
    testEnv = new TestEnvironment(page, context);
    const testData = await testEnv.setupTestData();
    organizations = testData.organizations;
    users = testData.users;
  });

  test.afterEach(async () => {
    await testEnv.cleanupTestData();
  });

  test('User registration with organization assignment', async ({ page }) => {
    await page.goto('/auth/register');
    
    // Fill registration form
    await page.fill('[data-testid="email-input"]', 'newuser@test-e2e.com');
    await page.fill('[data-testid="password-input"]', 'SecureTest123!');
    await page.fill('[data-testid="confirm-password-input"]', 'SecureTest123!');
    
    // Select role
    await page.selectOption('[data-testid="role-select"]', 'professional');
    
    // Select organization
    await page.selectOption('[data-testid="organization-select"]', organizations[0].id);
    
    // Fill professional details
    await page.fill('[data-testid="first-name"]', 'Test');
    await page.fill('[data-testid="last-name"]', 'Professional');
    await page.fill('[data-testid="license-number"]', 'TEST12345');
    await page.selectOption('[data-testid="specialization"]', 'ASD_ASSESSMENT');
    
    await page.click('[data-testid="register-button"]');
    
    // Verify successful registration and organization assignment
    await expect(page).toHaveURL('/app/dashboard');
    await expect(page.locator('[data-testid="organization-name"]')).toContainText(organizations[0].name);
    await expect(page.locator('[data-testid="user-role"]')).toContainText('Professional');
  });

  test('Organization-based data isolation', async ({ page }) => {
    const [professionalUser, parentUser] = users;
    
    // Professional creates consultation in their organization
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/consultation/services');
    
    await page.click('[data-testid="create-service-button"]');
    await page.fill('[data-testid="service-title"]', 'Organization Specific Service');
    await page.fill('[data-testid="service-description"]', 'This service should only be visible within organization');
    await page.fill('[data-testid="service-duration"]', '45');
    await page.fill('[data-testid="service-price"]', '120');
    await page.click('[data-testid="save-service-button"]');
    
    await testEnv.expectSuccessNotification('Service offering created successfully');
    
    const serviceId = await page.locator('[data-testid="service-id"]').textContent();
    
    // Switch to parent user from different organization
    await testEnv.loginUser(parentUser);
    await page.goto('/app/consultation/search');
    
    // Search should not return services from other organizations
    await page.fill('[data-testid="search-input"]', 'Organization Specific Service');
    await page.click('[data-testid="search-button"]');
    
    await expect(page.locator('[data-testid="no-results-message"]')).toBeVisible();
    
    // Direct access to service should be denied
    await page.goto(`/app/consultation/services/${serviceId}`);
    await expect(page.locator('[data-testid="access-denied"]')).toBeVisible();
  });

  test('Role-based access control within organization', async ({ page }) => {
    const professionalUser = users.find(u => u.role === 'professional')!;
    
    // Create a parent user in the same organization as professional
    const sameOrgParent: TestUser = {
      email: 'parent-same-org@test-e2e.com',
      password: 'SecureTest123!',
      organizationId: professionalUser.organizationId,
      role: 'parent'
    };
    
    const response = await page.request.post('/api/v1/auth/register', {
      data: {
        email: sameOrgParent.email,
        password: sameOrgParent.password,
        organizationId: sameOrgParent.organizationId,
        role: sameOrgParent.role,
        testUser: true
      }
    });
    expect(response.ok()).toBeTruthy();
    
    // Professional creates consultation service
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/consultation/services');
    
    await page.click('[data-testid="create-service-button"]');
    await page.fill('[data-testid="service-title"]', 'Professional Only Service');
    await page.fill('[data-testid="service-duration"]', '60');
    await page.fill('[data-testid="service-price"]', '100');
    await page.click('[data-testid="save-service-button"]');
    
    // Parent from same organization should be able to book this service
    await testEnv.loginUser(sameOrgParent);
    await page.goto('/app/consultation/search');
    
    await page.fill('[data-testid="search-input"]', 'Professional Only Service');
    await page.click('[data-testid="search-button"]');
    
    await expect(page.locator('[data-testid="professional-card"]')).toBeVisible();
    await expect(page.locator('[data-testid="book-consultation-button"]')).toBeVisible();
    
    // But parent should not be able to access admin functions
    await page.goto('/app/admin/organization');
    await expect(page.locator('[data-testid="access-denied"]')).toBeVisible();
    
    // Professional should have access to admin functions
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/admin/organization');
    await expect(page.locator('[data-testid="organization-settings"]')).toBeVisible();
  });

  test('Session management and timeout', async ({ page }) => {
    const professionalUser = users.find(u => u.role === 'professional')!;
    
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/dashboard');
    
    // Verify user is logged in
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    
    // Simulate session expiry by clearing cookies
    await page.context().clearCookies();
    
    // Navigate to protected route
    await page.goto('/app/consultation/services');
    
    // Should be redirected to login
    await expect(page).toHaveURL(/.*\/auth/);
    await expect(page.locator('[data-testid="session-expired-message"]')).toBeVisible();
    
    // Re-login should work
    await page.fill('[data-testid="email-input"]', professionalUser.email);
    await page.fill('[data-testid="password-input"]', professionalUser.password);
    await page.click('[data-testid="login-button"]');
    
    await expect(page).toHaveURL('/app/dashboard');
  });

  test('Multi-organization access for admin users', async ({ page }) => {
    // Create admin user with multi-organization access
    const adminUser: TestUser = {
      email: 'admin@test-e2e.com',
      password: 'AdminSecure123!',
      role: 'professional'
    };
    
    const response = await page.request.post('/api/v1/auth/register', {
      data: {
        email: adminUser.email,
        password: adminUser.password,
        role: 'admin',
        multiOrganizationAccess: true,
        testUser: true
      }
    });
    expect(response.ok()).toBeTruthy();
    
    await testEnv.loginUser(adminUser);
    await page.goto('/app/admin/organizations');
    
    // Admin should see all organizations
    await expect(page.locator('[data-testid="organization-list"]')).toBeVisible();
    
    const orgCount = await page.locator('[data-testid="organization-card"]').count();
    expect(orgCount).toBeGreaterThanOrEqual(organizations.length);
    
    // Admin should be able to switch between organizations
    await page.click(`[data-testid="switch-to-org-${organizations[0].id}"]`);
    await expect(page.locator('[data-testid="current-organization"]')).toContainText(organizations[0].name);
    
    await page.click(`[data-testid="switch-to-org-${organizations[1].id}"]`);
    await expect(page.locator('[data-testid="current-organization"]')).toContainText(organizations[1].name);
  });

  test('Password security and validation', async ({ page }) => {
    await page.goto('/auth/register');
    
    // Test weak password rejection
    await page.fill('[data-testid="email-input"]', 'weakpass@test-e2e.com');
    await page.fill('[data-testid="password-input"]', '123');
    await page.fill('[data-testid="confirm-password-input"]', '123');
    await page.selectOption('[data-testid="role-select"]', 'parent');
    await page.selectOption('[data-testid="organization-select"]', organizations[1].id);
    
    await page.click('[data-testid="register-button"]');
    
    await expect(page.locator('[data-testid="password-error"]')).toContainText('Password must be at least 8 characters');
    
    // Test password confirmation mismatch
    await page.fill('[data-testid="password-input"]', 'SecureTest123!');
    await page.fill('[data-testid="confirm-password-input"]', 'DifferentPassword!');
    await page.click('[data-testid="register-button"]');
    
    await expect(page.locator('[data-testid="password-mismatch-error"]')).toBeVisible();
    
    // Test successful registration with strong password
    await page.fill('[data-testid="confirm-password-input"]', 'SecureTest123!');
    await page.click('[data-testid="register-button"]');
    
    await expect(page).toHaveURL('/app/dashboard');
  });

  test('Account lockout after failed login attempts', async ({ page }) => {
    const testUser = users[0];
    
    await page.goto('/auth');
    
    // Make 5 failed login attempts
    for (let i = 0; i < 5; i++) {
      await page.fill('[data-testid="email-input"]', testUser.email);
      await page.fill('[data-testid="password-input"]', 'wrongpassword');
      await page.click('[data-testid="login-button"]');
      
      await expect(page.locator('[data-testid="login-error"]')).toBeVisible();
      await page.locator('[data-testid="email-input"]').clear();
      await page.locator('[data-testid="password-input"]').clear();
    }
    
    // 6th attempt should result in account lockout
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    await page.click('[data-testid="login-button"]');
    
    await expect(page.locator('[data-testid="account-locked-error"]')).toBeVisible();
    
    // Even correct password should fail when locked
    await page.fill('[data-testid="password-input"]', testUser.password);
    await page.click('[data-testid="login-button"]');
    
    await expect(page.locator('[data-testid="account-locked-error"]')).toBeVisible();
  });

  test('Organization subdomain access control', async ({ page }) => {
    const organization = organizations[0];
    
    // Access organization via subdomain
    const subdomainURL = `http://${organization.subdomain}.localhost:5173`;
    await page.goto(subdomainURL);
    
    // Should be redirected to login for this specific organization
    await expect(page.locator('[data-testid="organization-branding"]')).toContainText(organization.name);
    
    const correctUser = users.find(u => u.organizationId === organization.id)!;
    const wrongOrgUser = users.find(u => u.organizationId !== organization.id)!;
    
    // Try logging in with user from different organization
    await page.fill('[data-testid="email-input"]', wrongOrgUser.email);
    await page.fill('[data-testid="password-input"]', wrongOrgUser.password);
    await page.click('[data-testid="login-button"]');
    
    await expect(page.locator('[data-testid="organization-mismatch-error"]')).toBeVisible();
    
    // Login with correct organization user should work
    await page.fill('[data-testid="email-input"]', correctUser.email);
    await page.fill('[data-testid="password-input"]', correctUser.password);
    await page.click('[data-testid="login-button"]');
    
    await expect(page).toHaveURL(new RegExp(`${subdomainURL}/app/dashboard`));
  });
});