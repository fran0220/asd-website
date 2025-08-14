import { test, expect, Page } from '@playwright/test';
import { AuthPage } from '../page-objects/AuthPage';
import BetterAuthFixtures from '../fixtures/better-auth-fixtures';
import { PrismaClient } from '@prisma/client';

test.describe('Email Verification and Password Reset Testing (Story 1.2 - Task 3)', () => {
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

  // Task 3.1: Email Verification Workflow for New Registrations
  test('should complete email verification workflow for new parent registration', async ({ page }) => {
    const testEmail = 'email-verify-parent@example.com';
    const testPassword = 'EmailVerifyPass123!';

    // Register new parent user
    await authPage.switchToRegister();
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Email Verify Parent');
    await page.fill('[data-testid="password-input"]', testPassword);
    await page.fill('[data-testid="confirm-password-input"]', testPassword);
    await page.selectOption('[data-testid="role-selector"]', 'parent');
    await page.click('[data-testid="register-button"]');

    // Verify email verification message
    await expect(page.locator('[data-testid="verification-message"]'))
      .toContainText('verification email has been sent to');
    await expect(page.locator('[data-testid="email-address"]'))
      .toContainText(testEmail);

    // Verify user created with unverified status
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    expect(user).toBeTruthy();
    expect(user?.emailVerified).toBeFalsy();

    // Simulate email verification by creating verification token
    const verificationToken = `verify_${user?.id}_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: verificationToken,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }
    });

    // Visit verification URL
    await page.goto(`/auth/verify-email?token=${verificationToken}&email=${testEmail}`);

    // Verify successful verification
    await expect(page.locator('[data-testid="verification-success"]'))
      .toContainText('Email verified successfully');
    await expect(page.locator('[data-testid="login-link"]'))
      .toContainText('Click here to login');

    // Verify user is now verified in database
    const verifiedUser = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    expect(verifiedUser?.emailVerified).toBeTruthy();

    // Verify token is consumed/deleted
    const tokenCheck = await prisma.verificationToken.findUnique({
      where: { 
        identifier_token: {
          identifier: testEmail,
          token: verificationToken
        }
      }
    });
    expect(tokenCheck).toBeFalsy();
  });

  test('should complete email verification for professional user', async ({ page }) => {
    const testEmail = 'email-verify-professional@example.com';
    
    // Register professional user
    await authPage.switchToRegister();
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Email Verify Professional');
    await page.fill('[data-testid="password-input"]', 'ProfessionalPass123!');
    await page.fill('[data-testid="confirm-password-input"]', 'ProfessionalPass123!');
    await page.selectOption('[data-testid="role-selector"]', 'professional');
    
    // Fill professional details
    await page.fill('[data-testid="license-number-input"]', 'LIC-EMAIL-VERIFY');
    await page.selectOption('[data-testid="specialization-selector"]', 'BEHAVIORAL_THERAPY');
    await page.fill('[data-testid="education-input"]', 'M.A. Applied Behavior Analysis');
    
    await page.click('[data-testid="register-button"]');

    // Verify professional-specific verification message
    await expect(page.locator('[data-testid="professional-verification-message"]'))
      .toContainText('email verification and professional review');

    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    // Create and use verification token
    const verificationToken = `verify_prof_${user?.id}_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: verificationToken,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    });

    await page.goto(`/auth/verify-email?token=${verificationToken}&email=${testEmail}`);

    // Verify verification success with professional review pending
    await expect(page.locator('[data-testid="professional-verification-success"]'))
      .toContainText('Email verified. Professional credentials under review');
    
    const verifiedUser = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    expect(verifiedUser?.emailVerified).toBeTruthy();
    expect(verifiedUser?.professionalCertificationStatus).toBe('PENDING');
  });

  // Task 3.2: Email Verification Resend Functionality
  test('should resend verification email when requested', async ({ page }) => {
    const testEmail = 'resend-verify@example.com';
    
    // Create unverified user
    const user = await fixtures.createParentUser({
      id: 'resend-test-user',
      email: testEmail,
      password: 'ResendTest123!',
      emailVerified: false
    });

    // Try to login with unverified account
    await authPage.login(testEmail, 'ResendTest123!');

    // Verify verification required message
    await expect(page.locator('[data-testid="verification-required"]'))
      .toContainText('verify your email address');

    // Click resend verification
    await page.click('[data-testid="resend-verification"]');

    // Verify resend confirmation
    await expect(page.locator('[data-testid="resend-success"]'))
      .toContainText('Verification email sent');
    await expect(page.locator('[data-testid="resend-cooldown"]'))
      .toContainText('Wait 60 seconds before requesting another email');

    // Verify cooldown prevents immediate resend
    await page.click('[data-testid="resend-verification"]');
    await expect(page.locator('[data-testid="resend-error"]'))
      .toContainText('Please wait before requesting another verification email');

    // Test that new token invalidates old ones
    const tokens = await prisma.verificationToken.findMany({
      where: { identifier: testEmail }
    });
    expect(tokens.length).toBe(1); // Only newest token should exist
  });

  // Task 3.3: Password Reset Request Testing
  test('should initiate password reset request', async ({ page }) => {
    const testEmail = 'password-reset@example.com';
    
    // Create verified user
    const user = await fixtures.createParentUser({
      id: 'password-reset-user',
      email: testEmail,
      password: 'OriginalPass123!',
      emailVerified: true
    });

    // Navigate to password reset
    await page.goto('/auth/forgot-password');
    
    // Request password reset
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.click('[data-testid="reset-password-button"]');

    // Verify success message
    await expect(page.locator('[data-testid="reset-email-sent"]'))
      .toContainText('Password reset email sent');
    await expect(page.locator('[data-testid="check-email-message"]'))
      .toContainText('Check your email for reset instructions');

    // Verify reset token created in database
    const resetToken = await prisma.verificationToken.findFirst({
      where: { 
        identifier: testEmail,
        token: { startsWith: 'reset_' }
      }
    });
    expect(resetToken).toBeTruthy();
    expect(resetToken?.expires).toBeInstanceOf(Date);
    
    // Verify token expires in reasonable time (1 hour per config)
    const tokenDuration = resetToken!.expires.getTime() - Date.now();
    expect(tokenDuration).toBeLessThanOrEqual(60 * 60 * 1000); // 1 hour
    expect(tokenDuration).toBeGreaterThan(55 * 60 * 1000); // At least 55 minutes
  });

  test('should handle password reset for non-existent email', async ({ page }) => {
    await page.goto('/auth/forgot-password');
    
    // Request reset for non-existent email
    await page.fill('[data-testid="email-input"]', 'nonexistent@example.com');
    await page.click('[data-testid="reset-password-button"]');

    // Should show same success message for security (no email enumeration)
    await expect(page.locator('[data-testid="reset-email-sent"]'))
      .toContainText('Password reset email sent');

    // Verify no token was actually created
    const resetToken = await prisma.verificationToken.findFirst({
      where: { identifier: 'nonexistent@example.com' }
    });
    expect(resetToken).toBeFalsy();
  });

  // Task 3.4: Password Reset Token Validation and Expiry
  test('should validate password reset token and handle expiry', async ({ page }) => {
    const testEmail = 'token-validation@example.com';
    
    const user = await fixtures.createParentUser({
      id: 'token-validation-user',
      email: testEmail,
      password: 'OriginalPass123!',
      emailVerified: true
    });

    // Create valid reset token
    const validToken = `reset_${user.id}_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: validToken,
        expires: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
      }
    });

    // Test valid token
    await page.goto(`/auth/reset-password?token=${validToken}&email=${testEmail}`);
    await expect(page.locator('[data-testid="reset-password-form"]')).toBeVisible();
    await expect(page.locator('[data-testid="email-display"]'))
      .toContainText(testEmail);

    // Test invalid token
    await page.goto(`/auth/reset-password?token=invalid-token&email=${testEmail}`);
    await expect(page.locator('[data-testid="invalid-token-error"]'))
      .toContainText('Invalid or expired reset token');
    await expect(page.locator('[data-testid="request-new-reset"]')).toBeVisible();

    // Create expired token
    const expiredToken = `reset_expired_${user.id}_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: expiredToken,
        expires: new Date(Date.now() - 60 * 60 * 1000) // 1 hour ago
      }
    });

    // Test expired token
    await page.goto(`/auth/reset-password?token=${expiredToken}&email=${testEmail}`);
    await expect(page.locator('[data-testid="expired-token-error"]'))
      .toContainText('Reset token has expired');
    await expect(page.locator('[data-testid="request-new-reset"]')).toBeVisible();
  });

  // Task 3.5: Password Update Workflow with New Password
  test('should complete password reset with new password', async ({ page }) => {
    const testEmail = 'password-update@example.com';
    const newPassword = 'NewSecurePass123!';
    
    const user = await fixtures.createParentUser({
      id: 'password-update-user',
      email: testEmail,
      password: 'OldPassword123!',
      emailVerified: true
    });

    // Create valid reset token
    const resetToken = `reset_${user.id}_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: resetToken,
        expires: new Date(Date.now() + 60 * 60 * 1000)
      }
    });

    // Navigate to reset form
    await page.goto(`/auth/reset-password?token=${resetToken}&email=${testEmail}`);

    // Fill new password
    await page.fill('[data-testid="new-password-input"]', newPassword);
    await page.fill('[data-testid="confirm-new-password-input"]', newPassword);
    await page.click('[data-testid="update-password-button"]');

    // Verify success message
    await expect(page.locator('[data-testid="password-updated-success"]'))
      .toContainText('Password updated successfully');
    await expect(page.locator('[data-testid="login-with-new-password"]'))
      .toContainText('You can now login with your new password');

    // Verify token is consumed
    const tokenCheck = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier: testEmail,
          token: resetToken
        }
      }
    });
    expect(tokenCheck).toBeFalsy();

    // Verify can login with new password
    await page.goto('/auth');
    await authPage.login(testEmail, newPassword);
    await expect(page).toHaveURL('/parent/dashboard');

    // Verify cannot login with old password
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');
    
    await authPage.login(testEmail, 'OldPassword123!');
    await expect(page.locator('[data-testid="error-message"]'))
      .toContainText('Invalid email or password');
  });

  test('should validate new password requirements during reset', async ({ page }) => {
    const testEmail = 'password-requirements@example.com';
    
    const user = await fixtures.createParentUser({
      id: 'password-req-user',
      email: testEmail,
      password: 'OldPassword123!',
      emailVerified: true
    });

    const resetToken = `reset_${user.id}_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: resetToken,
        expires: new Date(Date.now() + 60 * 60 * 1000)
      }
    });

    await page.goto(`/auth/reset-password?token=${resetToken}&email=${testEmail}`);

    // Test weak passwords
    const weakPasswords = [
      { password: '123', error: 'at least 8 characters' },
      { password: 'password123', error: 'uppercase letter' },
      { password: 'PASSWORD123', error: 'lowercase letter' },
      { password: 'Password', error: 'number' },
      { password: 'Password123', error: 'special character' }
    ];

    for (const { password, error } of weakPasswords) {
      await page.fill('[data-testid="new-password-input"]', password);
      await page.blur('[data-testid="new-password-input"]');
      
      await expect(page.locator('[data-testid="password-requirements-error"]'))
        .toContainText(error);
    }

    // Test password mismatch
    await page.fill('[data-testid="new-password-input"]', 'ValidPass123!');
    await page.fill('[data-testid="confirm-new-password-input"]', 'DifferentPass123!');
    await page.blur('[data-testid="confirm-new-password-input"]');
    
    await expect(page.locator('[data-testid="password-mismatch-error"]'))
      .toContainText('Passwords do not match');

    // Test successful validation
    await page.fill('[data-testid="confirm-new-password-input"]', 'ValidPass123!');
    await page.blur('[data-testid="confirm-new-password-input"]');
    
    await expect(page.locator('[data-testid="password-requirements-error"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="password-mismatch-error"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="update-password-button"]')).toBeEnabled();
  });

  // Task 3.6: Magic Link Authentication Flow
  test('should complete magic link authentication flow', async ({ page }) => {
    const testEmail = 'magic-link@example.com';
    
    const user = await fixtures.createParentUser({
      id: 'magic-link-user',
      email: testEmail,
      password: 'MagicLinkPass123!',
      emailVerified: true
    });

    // Navigate to magic link login
    await page.goto('/auth/magic-link');
    
    // Request magic link
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.click('[data-testid="send-magic-link-button"]');

    // Verify magic link sent message
    await expect(page.locator('[data-testid="magic-link-sent"]'))
      .toContainText('Magic link sent to your email');
    await expect(page.locator('[data-testid="check-email-magic"]'))
      .toContainText('Click the link in your email to login');

    // Verify magic link token created
    const magicToken = await prisma.verificationToken.findFirst({
      where: { 
        identifier: testEmail,
        token: { startsWith: 'magic_' }
      }
    });
    expect(magicToken).toBeTruthy();

    // Simulate clicking magic link
    await page.goto(`/auth/magic-link/verify?token=${magicToken?.token}&email=${testEmail}`);

    // Verify automatic login
    await expect(page).toHaveURL('/parent/dashboard');
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();

    // Verify session created
    const session = await prisma.session.findFirst({
      where: { userId: user.id }
    });
    expect(session).toBeTruthy();

    // Verify magic link token consumed
    const tokenCheck = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier: testEmail,
          token: magicToken!.token
        }
      }
    });
    expect(tokenCheck).toBeFalsy();
  });

  test('should handle expired magic link gracefully', async ({ page }) => {
    const testEmail = 'expired-magic@example.com';
    
    await fixtures.createParentUser({
      id: 'expired-magic-user',
      email: testEmail,
      password: 'ExpiredMagicPass123!',
      emailVerified: true
    });

    // Create expired magic link token
    const expiredMagicToken = `magic_expired_${Date.now()}`;
    await prisma.verificationToken.create({
      data: {
        identifier: testEmail,
        token: expiredMagicToken,
        expires: new Date(Date.now() - 10 * 60 * 1000) // 10 minutes ago
      }
    });

    // Try to use expired magic link
    await page.goto(`/auth/magic-link/verify?token=${expiredMagicToken}&email=${testEmail}`);

    // Verify expired error message
    await expect(page.locator('[data-testid="magic-link-expired"]'))
      .toContainText('Magic link has expired');
    await expect(page.locator('[data-testid="request-new-magic-link"]')).toBeVisible();

    // Verify no session created
    const sessions = await prisma.session.findMany({
      where: { 
        user: { email: testEmail }
      }
    });
    expect(sessions).toHaveLength(0);
  });

  // Task 3.7: Unit Test - Email Service Integration and Token Handling
  test('should validate email service integration and token management', async ({ page }) => {
    const testEmail = 'email-service-test@example.com';
    
    // Test verification email request
    await authPage.switchToRegister();
    await page.fill('[data-testid="email-input"]', testEmail);
    await page.fill('[data-testid="name-input"]', 'Email Service Test');
    await page.fill('[data-testid="password-input"]', 'EmailServiceTest123!');
    await page.fill('[data-testid="confirm-password-input"]', 'EmailServiceTest123!');
    await page.selectOption('[data-testid="role-selector"]', 'parent');

    // Intercept email service calls
    await page.route('**/api/auth/send-verification', async route => {
      expect(route.request().method()).toBe('POST');
      const requestBody = route.request().postDataJSON();
      expect(requestBody.email).toBe(testEmail);
      expect(requestBody.type).toBe('email_verification');
      
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true })
      });
    });

    await page.click('[data-testid="register-button"]');

    // Verify token generation and storage
    const verificationToken = await prisma.verificationToken.findFirst({
      where: { identifier: testEmail }
    });
    
    expect(verificationToken).toBeTruthy();
    expect(verificationToken?.token).toMatch(/^verify_/);
    expect(verificationToken?.expires).toBeInstanceOf(Date);
    expect(verificationToken?.expires.getTime()).toBeGreaterThan(Date.now());

    // Test token cleanup after successful verification
    await page.goto(`/auth/verify-email?token=${verificationToken?.token}&email=${testEmail}`);
    await expect(page.locator('[data-testid="verification-success"]')).toBeVisible();

    // Verify token was cleaned up
    const cleanupCheck = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier: testEmail,
          token: verificationToken!.token
        }
      }
    });
    expect(cleanupCheck).toBeFalsy();
  });

  test('should handle email service failures gracefully', async ({ page }) => {
    await page.goto('/auth/forgot-password');

    // Mock email service failure
    await page.route('**/api/auth/reset-password', async route => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ 
          error: 'Email service temporarily unavailable' 
        })
      });
    });

    await page.fill('[data-testid="email-input"]', 'service-failure@example.com');
    await page.click('[data-testid="reset-password-button"]');

    // Verify error handling
    await expect(page.locator('[data-testid="email-service-error"]'))
      .toContainText('Unable to send email. Please try again later');
    
    // Verify retry option is available
    await expect(page.locator('[data-testid="retry-email-button"]')).toBeVisible();

    // Test retry functionality
    await page.route('**/api/auth/reset-password', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true })
      });
    });

    await page.click('[data-testid="retry-email-button"]');
    await expect(page.locator('[data-testid="reset-email-sent"]')).toBeVisible();
  });
});