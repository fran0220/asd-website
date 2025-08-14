import { test, expect, Page } from '@playwright/test';
import { AuthPage } from '../page-objects/AuthPage';
import BetterAuthFixtures from '../fixtures/better-auth-fixtures';
import { PrismaClient } from '@prisma/client';

test.describe('Login/Logout Flow Testing (Story 1.2 - Task 2)', () => {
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

  // Task 2.1: Email/Password Login Testing for All User Roles
  test('should login successfully for parent role', async ({ page }) => {
    // Create parent user with verified email
    const parentUser = await fixtures.createParentUser({
      id: 'parent-login-test',
      email: 'parent.login@example.com',
      password: 'ParentPass123!',
      emailVerified: true
    });

    await authPage.login(parentUser.email, 'ParentPass123!');

    // Verify successful login redirect to parent dashboard
    await expect(page).toHaveURL('/parent/dashboard');
    await expect(page.locator('[data-testid="welcome-message"]'))
      .toContainText('Welcome, Test Parent');
    await expect(page.locator('[data-testid="user-role"]'))
      .toContainText('Parent');

    // Verify session created in database
    const session = await prisma.session.findFirst({
      where: { userId: parentUser.id }
    });
    expect(session).toBeTruthy();
    expect(session?.userId).toBe(parentUser.id);
  });

  test('should login successfully for professional role', async ({ page }) => {
    // Create professional user with verified status
    const professionalUser = await fixtures.createProfessionalUser({
      id: 'professional-login-test',
      email: 'professional.login@example.com',
      password: 'ProfessionalPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED'
    });

    await authPage.login(professionalUser.email, 'ProfessionalPass123!');

    // Verify redirect to professional dashboard
    await expect(page).toHaveURL('/professional/dashboard');
    await expect(page.locator('[data-testid="certification-status"]'))
      .toContainText('Verified Professional');
    
    // Verify professional features are accessible
    await expect(page.locator('[data-testid="client-management"]')).toBeVisible();
    await expect(page.locator('[data-testid="assessment-tools"]')).toBeVisible();
  });

  test('should login successfully for admin role', async ({ page }) => {
    // Create admin user
    const adminUser = await fixtures.createAdminUser({
      id: 'admin-login-test',
      email: 'admin.login@example.com',
      password: 'AdminPass123!',
      emailVerified: true
    });

    await authPage.login(adminUser.email, 'AdminPass123!');

    // Verify redirect to admin dashboard
    await expect(page).toHaveURL('/admin/dashboard');
    await expect(page.locator('[data-testid="admin-controls"]')).toBeVisible();
    await expect(page.locator('[data-testid="user-management"]')).toBeVisible();
    await expect(page.locator('[data-testid="system-settings"]')).toBeVisible();
  });

  test('should login successfully for supervisor role', async ({ page }) => {
    // Create supervisor user
    const supervisorUser = await fixtures.createSupervisorUser({
      id: 'supervisor-login-test',
      email: 'supervisor.login@example.com',
      password: 'SupervisorPass123!',
      emailVerified: true
    });

    await authPage.login(supervisorUser.email, 'SupervisorPass123!');

    // Verify redirect to supervisor dashboard
    await expect(page).toHaveURL('/supervisor/dashboard');
    await expect(page.locator('[data-testid="team-overview"]')).toBeVisible();
    await expect(page.locator('[data-testid="case-assignments"]')).toBeVisible();
  });

  // Task 2.2: Login Error Handling Tests
  test('should handle invalid credentials error', async ({ page }) => {
    // Create user for testing
    await fixtures.createParentUser({
      id: 'invalid-creds-test',
      email: 'valid.user@example.com',
      password: 'CorrectPass123!',
      emailVerified: true
    });

    // Attempt login with wrong password
    await authPage.login('valid.user@example.com', 'WrongPassword123!');

    // Verify error message
    await expect(page.locator('[data-testid="error-message"]'))
      .toContainText('Invalid email or password');
    
    // Verify user stays on login page
    expect(await authPage.isLoginFormVisible()).toBeTruthy();
    
    // Verify no session was created
    const sessions = await prisma.session.findMany({
      where: { 
        user: { email: 'valid.user@example.com' }
      }
    });
    expect(sessions).toHaveLength(0);
  });

  test('should handle unverified email login attempt', async ({ page }) => {
    // Create user with unverified email
    const unverifiedUser = await fixtures.createParentUser({
      id: 'unverified-test',
      email: 'unverified@example.com',
      password: 'UnverifiedPass123!',
      emailVerified: false
    });

    await authPage.login(unverifiedUser.email, 'UnverifiedPass123!');

    // Verify email verification required message
    await expect(page.locator('[data-testid="verification-required"]'))
      .toContainText('Please verify your email address before logging in');
    
    // Verify resend verification option is available
    await expect(page.locator('[data-testid="resend-verification"]')).toBeVisible();
    
    // Verify no session was created
    const session = await prisma.session.findFirst({
      where: { userId: unverifiedUser.id }
    });
    expect(session).toBeFalsy();
  });

  test('should handle banned user login attempt', async ({ page }) => {
    // Create banned user
    const bannedUser = await fixtures.createParentUser({
      id: 'banned-test',
      email: 'banned@example.com',
      password: 'BannedPass123!',
      emailVerified: true
    });

    // Manually ban the user
    await prisma.user.update({
      where: { id: bannedUser.id },
      data: { 
        banned: true, 
        banReason: 'Policy violation',
        banExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }
    });

    await authPage.login(bannedUser.email, 'BannedPass123!');

    // Verify ban message
    await expect(page.locator('[data-testid="ban-message"]'))
      .toContainText('Your account has been temporarily suspended');
    await expect(page.locator('[data-testid="ban-reason"]'))
      .toContainText('Policy violation');
  });

  // Task 2.3: Logout Functionality Testing with Session Cleanup
  test('should logout successfully and clean up session', async ({ page, context }) => {
    // Create and login user
    const testUser = await fixtures.createParentUser({
      id: 'logout-test',
      email: 'logout.test@example.com',
      password: 'LogoutTest123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'LogoutTest123!');
    await expect(page).toHaveURL('/parent/dashboard');

    // Verify session exists
    const sessionBefore = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    expect(sessionBefore).toBeTruthy();

    // Perform logout
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    // Verify redirect to auth page
    await expect(page).toHaveURL('/auth');
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();

    // Verify session was deleted from database
    const sessionAfter = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    expect(sessionAfter).toBeFalsy();

    // Verify cookies were cleared
    const cookies = await context.cookies();
    const authCookies = cookies.filter(cookie => 
      cookie.name.includes('auth') || cookie.name.includes('session')
    );
    expect(authCookies).toHaveLength(0);
  });

  // Task 2.4: Session Persistence and Automatic Login
  test('should maintain session across browser refresh', async ({ page, context }) => {
    // Create and login user
    const testUser = await fixtures.createParentUser({
      id: 'persistence-test',
      email: 'persistence@example.com',
      password: 'PersistenceTest123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'PersistenceTest123!');
    await expect(page).toHaveURL('/parent/dashboard');

    // Store session info
    const sessionBefore = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    expect(sessionBefore).toBeTruthy();

    // Refresh the page
    await page.reload();

    // Verify user remains logged in
    await expect(page).toHaveURL('/parent/dashboard');
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();

    // Verify same session is still valid
    const sessionAfter = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    expect(sessionAfter?.id).toBe(sessionBefore?.id);
  });

  test('should handle expired session gracefully', async ({ page }) => {
    // Create user with expired session
    const testUser = await fixtures.createParentUser({
      id: 'expired-session-test',
      email: 'expired@example.com',
      password: 'ExpiredTest123!',
      emailVerified: true
    });

    const expiredToken = await fixtures.createExpiredSession(testUser.id);

    // Set expired session cookie
    await page.context().addCookies([{
      name: 'asd-auth.session-token',
      value: expiredToken,
      domain: 'localhost',
      path: '/'
    }]);

    // Navigate to protected route
    await page.goto('/parent/dashboard');

    // Verify redirect to login due to expired session
    await expect(page).toHaveURL('/auth');
    await expect(page.locator('[data-testid="session-expired"]'))
      .toContainText('Your session has expired. Please log in again.');
  });

  // Task 2.5: Redirect Behavior After Successful Login
  test('should redirect to intended page after login', async ({ page }) => {
    // Create user
    const testUser = await fixtures.createParentUser({
      id: 'redirect-test',
      email: 'redirect@example.com',
      password: 'RedirectTest123!',
      emailVerified: true
    });

    // Try to access protected route while not logged in
    await page.goto('/parent/child-profiles');
    
    // Should redirect to login with return URL
    await expect(page).toHaveURL(/\/auth\?returnTo=.*child-profiles/);

    // Login
    await authPage.login(testUser.email, 'RedirectTest123!');

    // Should redirect to originally intended page
    await expect(page).toHaveURL('/parent/child-profiles');
    await expect(page.locator('[data-testid="child-profiles-page"]')).toBeVisible();
  });

  test('should redirect to default dashboard when no return URL', async ({ page }) => {
    const testUser = await fixtures.createProfessionalUser({
      id: 'default-redirect-test',
      email: 'default@example.com',
      password: 'DefaultTest123!',
      emailVerified: true
    });

    // Direct login without return URL
    await authPage.login(testUser.email, 'DefaultTest123!');

    // Should redirect to role-specific dashboard
    await expect(page).toHaveURL('/professional/dashboard');
  });

  // Task 2.6: Concurrent Session Handling and Limits
  test('should handle multiple concurrent sessions', async ({ browser }) => {
    const testUser = await fixtures.createParentUser({
      id: 'concurrent-test',
      email: 'concurrent@example.com',
      password: 'ConcurrentTest123!',
      emailVerified: true
    });

    // Create multiple browser contexts (simulating different devices)
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();
    
    const authPage1 = new AuthPage(page1);
    const authPage2 = new AuthPage(page2);

    // Login from first device
    await authPage1.navigateToAuth();
    await authPage1.login(testUser.email, 'ConcurrentTest123!');
    await expect(page1).toHaveURL('/parent/dashboard');

    // Login from second device
    await authPage2.navigateToAuth();
    await authPage2.login(testUser.email, 'ConcurrentTest123!');
    await expect(page2).toHaveURL('/parent/dashboard');

    // Verify both sessions are active
    const sessions = await prisma.session.findMany({
      where: { userId: testUser.id }
    });
    expect(sessions.length).toBeGreaterThanOrEqual(2);

    // Verify both pages remain functional
    await expect(page1.locator('[data-testid="welcome-message"]')).toBeVisible();
    await expect(page2.locator('[data-testid="welcome-message"]')).toBeVisible();

    await context1.close();
    await context2.close();
  });

  // Task 2.7: Unit Test - Login Form Validation and API Calls
  test('should validate login form inputs and API integration', async ({ page }) => {
    await authPage.switchToLogin();

    // Test empty form submission
    await page.click('[data-testid="login-button"]');
    await expect(page.locator('[data-testid="email-error"]'))
      .toContainText('Email is required');
    await expect(page.locator('[data-testid="password-error"]'))
      .toContainText('Password is required');

    // Test invalid email format
    await page.fill('[data-testid="email-input"]', 'invalid-email');
    await page.blur('[data-testid="email-input"]');
    await expect(page.locator('[data-testid="email-error"]'))
      .toContainText('Please enter a valid email address');

    // Test valid input enables login button
    await page.fill('[data-testid="email-input"]', 'valid@example.com');
    await page.fill('[data-testid="password-input"]', 'ValidPassword123!');
    await expect(page.locator('[data-testid="login-button"]')).toBeEnabled();

    // Test loading state during login attempt
    const loginPromise = page.click('[data-testid="login-button"]');
    await expect(page.locator('[data-testid="login-loading"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-button"]')).toBeDisabled();
    
    await loginPromise;
    
    // Verify error state (since user doesn't exist)
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-loading"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="login-button"]')).toBeEnabled();
  });

  test('should remember login preference', async ({ page }) => {
    const testUser = await fixtures.createParentUser({
      id: 'remember-test',
      email: 'remember@example.com',
      password: 'RememberTest123!',
      emailVerified: true
    });

    await authPage.switchToLogin();
    await page.fill('[data-testid="email-input"]', testUser.email);
    await page.fill('[data-testid="password-input"]', 'RememberTest123!');
    
    // Check "Remember me" option
    await page.check('[data-testid="remember-me"]');
    
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL('/parent/dashboard');

    // Verify extended session expiry for remembered login
    const session = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    
    expect(session).toBeTruthy();
    const sessionDuration = session!.expiresAt.getTime() - session!.createdAt.getTime();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    expect(sessionDuration).toBeGreaterThanOrEqual(sevenDays);
  });
});