import { test, expect, Page } from '@playwright/test';
import { AuthPage } from '../page-objects/AuthPage';
import BetterAuthFixtures from '../fixtures/better-auth-fixtures';
import { PrismaClient } from '@prisma/client';

test.describe('User Registration Flow Testing (Story 1.2 - Task 1)', () => {
  let authPage: AuthPage;
  let prisma: PrismaClient;
  let fixtures: BetterAuthFixtures;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
    prisma = new PrismaClient();
    fixtures = new BetterAuthFixtures(prisma);
    
    // Clean up any existing test data
    await fixtures.cleanupTestUsers();
    
    await authPage.navigateToAuth();
  });

  test.afterEach(async () => {
    await fixtures.cleanupTestUsers();
    await prisma.$disconnect();
  });

  // Task 1.1: Parent User Registration Test with Email Verification
  test('should register parent user with email verification flow', async ({ page }) => {
    const testEmail = 'parent-test@example.com';
    const testPassword = 'SecurePassword123!';
    
    await authPage.switchToRegister();
    
    // Fill registration form for parent role
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Test Parent');
    await page.fill('[data-testid="password-input"]', testPassword);
    await page.fill('[data-testid="confirm-password-input"]', testPassword);
    await page.selectOption('[data-testid="role-selector"]', 'parent');
    
    // Submit registration
    await page.click('[data-testid="register-button"]');
    
    // Verify email verification is required
    await expect(page.locator('[data-testid="verification-message"]'))
      .toContainText('Please check your email for verification');
    
    // Verify user was created in database with unverified status
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    expect(user).toBeTruthy();
    expect(user?.role).toBe('parent');
    expect(user?.emailVerified).toBeFalsy();
    expect(user?.name).toBe('Test Parent');
  });

  // Task 1.2: Teacher User Registration Test with Certification Validation
  test('should register teacher user with certification upload validation', async ({ page }) => {
    const testEmail = 'teacher-test@example.com';
    const testPassword = 'TeacherPassword123!';
    
    await authPage.switchToRegister();
    
    // Fill basic registration form
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Test Teacher');
    await page.fill('[data-testid="password-input"]', testPassword);
    await page.fill('[data-testid="confirm-password-input"]', testPassword);
    await page.selectOption('[data-testid="role-selector"]', 'teacher');
    
    // Fill teacher-specific information
    await page.fill('[data-testid="institution-input"]', 'Test Elementary School');
    await page.fill('[data-testid="grade-levels-input"]', 'K-5');
    await page.fill('[data-testid="subjects-input"]', 'Special Education');
    await page.fill('[data-testid="years-experience-input"]', '5');
    
    // Upload certification document (mock file upload)
    const fileInput = page.locator('[data-testid="certification-upload"]');
    await fileInput.setInputFiles({
      name: 'teaching-certificate.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('mock certificate content')
    });
    
    await page.click('[data-testid="register-button"]');
    
    // Verify successful registration with pending certification status
    await expect(page.locator('[data-testid="registration-success"]'))
      .toContainText('Registration submitted for review');
    
    // Verify user created with appropriate certification status
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    expect(user).toBeTruthy();
    expect(user?.role).toBe('teacher');
    expect(user?.professionalCertificationStatus).toBe('PENDING');
  });

  // Task 1.3: Professional User Registration Test with Approval Workflow
  test('should register professional user with approval workflow', async ({ page }) => {
    const testEmail = 'professional-test@example.com';
    const testPassword = 'ProfessionalPass123!';
    
    await authPage.switchToRegister();
    
    // Fill registration form for professional role
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Test Professional');
    await page.fill('[data-testid="password-input"]', testPassword);
    await page.fill('[data-testid="confirm-password-input"]', testPassword);
    await page.selectOption('[data-testid="role-selector"]', 'professional');
    
    // Fill professional-specific details
    await page.fill('[data-testid="license-number-input"]', 'LIC-12345-TEST');
    await page.selectOption('[data-testid="specialization-selector"]', 'ASD_ASSESSMENT');
    await page.fill('[data-testid="education-input"]', 'Ph.D. in Clinical Psychology');
    await page.fill('[data-testid="years-experience-input"]', '10');
    
    // Upload license documentation
    const licenseUpload = page.locator('[data-testid="license-upload"]');
    await licenseUpload.setInputFiles({
      name: 'professional-license.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('mock license content')
    });
    
    const certUpload = page.locator('[data-testid="certification-upload"]');
    await certUpload.setInputFiles({
      name: 'board-certification.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('mock certification content')
    });
    
    await page.click('[data-testid="register-button"]');
    
    // Verify approval workflow initiated
    await expect(page.locator('[data-testid="approval-message"]'))
      .toContainText('Application submitted for professional review');
    
    // Verify user created with pending professional status
    const user = await prisma.user.findUnique({
      where: { email: testEmail },
      include: { professional: true }
    });
    
    expect(user).toBeTruthy();
    expect(user?.role).toBe('professional');
    expect(user?.professionalCertificationStatus).toBe('PENDING');
    expect(user?.professional).toBeTruthy();
    expect(user?.professional?.licenseNumber).toBe('LIC-12345-TEST');
  });

  // Task 1.4: Admin User Registration Test with Elevated Permissions
  test('should register admin user with elevated permissions', async ({ page }) => {
    const testEmail = 'admin-test@example.com';
    const testPassword = 'AdminSecure123!';
    
    await authPage.switchToRegister();
    
    // Fill registration form for admin role
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Test Administrator');
    await page.fill('[data-testid="password-input"]', testPassword);
    await page.fill('[data-testid="confirm-password-input"]', testPassword);
    await page.selectOption('[data-testid="role-selector"]', 'admin');
    
    // Fill admin-specific verification
    await page.fill('[data-testid="admin-code-input"]', 'ADMIN-VERIFY-2024');
    await page.fill('[data-testid="department-input"]', 'System Administration');
    
    await page.click('[data-testid="register-button"]');
    
    // Verify admin registration success with immediate access
    await expect(page).toHaveURL('/admin/dashboard');
    await expect(page.locator('[data-testid="admin-welcome"]'))
      .toContainText('Welcome, Administrator');
    
    // Verify user created with admin role and privileges
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    expect(user).toBeTruthy();
    expect(user?.role).toBe('admin');
    expect(user?.emailVerified).toBeTruthy(); // Admin users auto-verified
  });

  // Task 1.5: Registration Error Handling Tests
  test('should handle duplicate email registration error', async ({ page }) => {
    const existingEmail = 'existing@example.com';
    
    // Create existing user
    await fixtures.createParentUser({
      id: 'existing-user',
      email: existingEmail,
      password: 'ExistingPass123!'
    });
    
    await authPage.switchToRegister();
    
    // Attempt to register with existing email
    await page.fill('[data-testid="email-input"]', existingEmail);
    await page.fill('[data-testid="name-input"]', 'Duplicate User');
    await page.fill('[data-testid="password-input"]', 'NewPassword123!');
    await page.fill('[data-testid="confirm-password-input"]', 'NewPassword123!');
    await page.selectOption('[data-testid="role-selector"]', 'parent');
    
    await page.click('[data-testid="register-button"]');
    
    // Verify error message displayed
    await expect(page.locator('[data-testid="error-message"]'))
      .toContainText('Email address already registered');
    
    // Verify form remains on registration page
    expect(await authPage.isRegisterFormVisible()).toBeTruthy();
  });

  test('should validate password strength requirements', async ({ page }) => {
    await authPage.switchToRegister();
    
    const weakPasswords = [
      '123', // too short
      'password', // no numbers/symbols
      'Pass123', // no symbols
      'pass123!', // no uppercase
    ];
    
    for (const weakPassword of weakPasswords) {
      await page.fill('[data-testid="email-input"]', 'test@example.com');
      await page.fill('[data-testid="name-input"]', 'Test User');
      await page.fill('[data-testid="password-input"]', weakPassword);
      await page.fill('[data-testid="confirm-password-input"]', weakPassword);
      await page.selectOption('[data-testid="role-selector"]', 'parent');
      
      await page.click('[data-testid="register-button"]');
      
      // Verify password strength error
      await expect(page.locator('[data-testid="password-error"]'))
        .toContainText('Password must be at least 8 characters');
      
      // Clear form for next test
      await page.fill('[data-testid="password-input"]', '');
      await page.fill('[data-testid="confirm-password-input"]', '');
    }
  });

  // Task 1.6: Email Verification Flow Validation
  test('should complete email verification flow for all user types', async ({ page }) => {
    const testUsers = [
      { email: 'parent-verify@example.com', role: 'parent' },
      { email: 'professional-verify@example.com', role: 'professional' },
      { email: 'teacher-verify@example.com', role: 'teacher' }
    ];
    
    for (const userData of testUsers) {
      // Register user
      await authPage.switchToRegister();
      await page.fill('[data-testid="email-input"]', userData.email);
      await page.fill('[data-testid="name-input"]', `Test ${userData.role}`);
      await page.fill('[data-testid="password-input"]', 'TestPassword123!');
      await page.fill('[data-testid="confirm-password-input"]', 'TestPassword123!');
      await page.selectOption('[data-testid="role-selector"]', userData.role);
      
      await page.click('[data-testid="register-button"]');
      
      // Verify email verification required
      await expect(page.locator('[data-testid="verification-message"]'))
        .toContainText('verification email sent');
      
      // Simulate email verification (mock token)
      const user = await prisma.user.findUnique({
        where: { email: userData.email }
      });
      
      expect(user).toBeTruthy();
      expect(user?.emailVerified).toBeFalsy();
      
      // Simulate clicking verification link
      await page.goto(`/auth/verify-email?token=mock-token-${user?.id}`);
      
      // Verify successful verification message
      await expect(page.locator('[data-testid="verification-success"]'))
        .toContainText('Email verified successfully');
      
      // Clean up for next iteration
      await fixtures.cleanupTestUsers();
      await authPage.navigateToAuth();
    }
  });

  // Task 1.7: Unit Test - Registration Form Validation
  test('should validate registration form inputs and submission', async ({ page }) => {
    await authPage.switchToRegister();
    
    // Test empty form submission
    await page.click('[data-testid="register-button"]');
    await expect(page.locator('[data-testid="email-error"]'))
      .toContainText('Email is required');
    await expect(page.locator('[data-testid="password-error"]'))
      .toContainText('Password is required');
    
    // Test invalid email format
    await page.fill('[data-testid="email-input"]', 'invalid-email');
    await page.blur('[data-testid="email-input"]');
    await expect(page.locator('[data-testid="email-error"]'))
      .toContainText('Please enter a valid email address');
    
    // Test password mismatch
    await page.fill('[data-testid="email-input"]', 'valid@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.fill('[data-testid="confirm-password-input"]', 'Different123!');
    await page.blur('[data-testid="confirm-password-input"]');
    await expect(page.locator('[data-testid="confirm-password-error"]'))
      .toContainText('Passwords do not match');
    
    // Test successful validation
    await page.fill('[data-testid="name-input"]', 'Test User');
    await page.fill('[data-testid="confirm-password-input"]', 'Password123!');
    await page.selectOption('[data-testid="role-selector"]', 'parent');
    
    // Verify no validation errors
    await expect(page.locator('[data-testid="email-error"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="password-error"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="confirm-password-error"]')).not.toBeVisible();
    
    // Verify register button is enabled
    await expect(page.locator('[data-testid="register-button"]')).toBeEnabled();
  });
});