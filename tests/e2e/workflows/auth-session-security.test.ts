import { test, expect, Page, BrowserContext } from '@playwright/test';
import { AuthPage } from '../page-objects/AuthPage';
import BetterAuthFixtures from '../fixtures/better-auth-fixtures';
import { PrismaClient } from '@prisma/client';

test.describe('Session Management and Security Testing (Story 1.2 - Task 6)', () => {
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

  // Task 6.1: Session Creation and Automatic Expiry (7-day limit)
  test('should create session with proper expiry and automatic cleanup', async ({ page }) => {
    const testUser = await fixtures.createParentUser({
      id: 'session-expiry-test',
      email: 'session.expiry@example.com',
      password: 'SessionExpiryPass123!',
      emailVerified: true
    });

    // Login and verify session creation
    await authPage.login(testUser.email, 'SessionExpiryPass123!');
    await expect(page).toHaveURL('/parent/dashboard');

    // Verify session created in database with correct expiry
    const session = await prisma.session.findFirst({
      where: { userId: testUser.id },
      orderBy: { createdAt: 'desc' }
    });

    expect(session).toBeTruthy();
    expect(session?.userId).toBe(testUser.id);
    
    // Verify session expires in approximately 7 days (allow 1-minute tolerance)
    const expectedExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const expiryDifference = Math.abs(session!.expiresAt.getTime() - expectedExpiry.getTime());
    expect(expiryDifference).toBeLessThan(60 * 1000); // Within 1 minute

    // Test session token format and security
    expect(session?.token).toBeTruthy();
    expect(session!.token.length).toBeGreaterThan(40); // Sufficient entropy
    expect(session?.ipAddress).toBeTruthy();
    expect(session?.userAgent).toBeTruthy();

    // Simulate time passage to test expiry (mock expired session)
    await prisma.session.update({
      where: { id: session!.id },
      data: { 
        expiresAt: new Date(Date.now() - 60 * 60 * 1000) // 1 hour ago
      }
    });

    // Refresh page to trigger session validation
    await page.reload();

    // Should redirect to login due to expired session
    await expect(page).toHaveURL('/auth');
    await expect(page.locator('[data-testid="session-expired-message"]'))
      .toContainText('Your session has expired');
  });

  test('should handle multiple concurrent sessions correctly', async ({ browser }) => {
    const testUser = await fixtures.createParentUser({
      id: 'concurrent-session-test',
      email: 'concurrent.session@example.com',
      password: 'ConcurrentPass123!',
      emailVerified: true
    });

    // Create multiple browser contexts
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    const context3 = await browser.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();
    const page3 = await context3.newPage();

    const authPage1 = new AuthPage(page1);
    const authPage2 = new AuthPage(page2);
    const authPage3 = new AuthPage(page3);

    // Login from multiple contexts (simulating different devices)
    await authPage1.navigateToAuth();
    await authPage1.login(testUser.email, 'ConcurrentPass123!');
    await expect(page1).toHaveURL('/parent/dashboard');

    await authPage2.navigateToAuth();
    await authPage2.login(testUser.email, 'ConcurrentPass123!');
    await expect(page2).toHaveURL('/parent/dashboard');

    await authPage3.navigateToAuth();
    await authPage3.login(testUser.email, 'ConcurrentPass123!');
    await expect(page3).toHaveURL('/parent/dashboard');

    // Verify all three sessions exist
    const sessions = await prisma.session.findMany({
      where: { userId: testUser.id }
    });

    expect(sessions.length).toBeGreaterThanOrEqual(3);

    // Verify each session has unique tokens
    const tokens = sessions.map(s => s.token);
    const uniqueTokens = new Set(tokens);
    expect(uniqueTokens.size).toBe(tokens.length);

    // All sessions should remain functional
    await page1.reload();
    await expect(page1).toHaveURL('/parent/dashboard');
    
    await page2.reload();
    await expect(page2).toHaveURL('/parent/dashboard');
    
    await page3.reload();
    await expect(page3).toHaveURL('/parent/dashboard');

    await context1.close();
    await context2.close();
    await context3.close();
  });

  // Task 6.2: Session Refresh Behavior (1-day update age)
  test('should refresh session appropriately based on update age', async ({ page, context }) => {
    const testUser = await fixtures.createParentUser({
      id: 'session-refresh-test',
      email: 'session.refresh@example.com',
      password: 'SessionRefreshPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'SessionRefreshPass123!');

    // Get initial session
    const initialSession = await prisma.session.findFirst({
      where: { userId: testUser.id },
      orderBy: { createdAt: 'desc' }
    });
    expect(initialSession).toBeTruthy();

    // Simulate session older than 1 day (updateAge threshold)
    await prisma.session.update({
      where: { id: initialSession!.id },
      data: {
        updatedAt: new Date(Date.now() - 25 * 60 * 60 * 1000) // 25 hours ago
      }
    });

    // Navigate to trigger session refresh
    await page.goto('/parent/child-profiles');
    await expect(page).toHaveURL('/parent/child-profiles');

    // Verify session was refreshed (updatedAt should be recent)
    const refreshedSession = await prisma.session.findFirst({
      where: { userId: testUser.id },
      orderBy: { createdAt: 'desc' }
    });

    expect(refreshedSession).toBeTruthy();
    const timeSinceUpdate = Date.now() - refreshedSession!.updatedAt.getTime();
    expect(timeSinceUpdate).toBeLessThan(60 * 1000); // Less than 1 minute ago

    // Verify session expiry was extended
    expect(refreshedSession!.expiresAt.getTime())
      .toBeGreaterThan(initialSession!.expiresAt.getTime());
  });

  test('should not refresh session within fresh age period', async ({ page }) => {
    const testUser = await fixtures.createParentUser({
      id: 'session-no-refresh-test',
      email: 'session.norefresh@example.com',
      password: 'NoRefreshPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'NoRefreshPass123!');

    const initialSession = await prisma.session.findFirst({
      where: { userId: testUser.id },
      orderBy: { createdAt: 'desc' }
    });

    // Session is fresh (within 1 hour fresh age)
    // Navigate multiple times
    await page.goto('/parent/dashboard');
    await page.goto('/parent/child-profiles');
    await page.goto('/parent/organization/create');

    // Verify session wasn't refreshed unnecessarily
    const unchangedSession = await prisma.session.findFirst({
      where: { userId: testUser.id },
      orderBy: { createdAt: 'desc' }
    });

    expect(unchangedSession?.updatedAt.getTime())
      .toBe(initialSession?.updatedAt.getTime());
  });

  // Task 6.3: Session Invalidation on Logout and Security Events
  test('should invalidate session on explicit logout', async ({ page, context }) => {
    const testUser = await fixtures.createParentUser({
      id: 'session-logout-test',
      email: 'session.logout@example.com',
      password: 'LogoutTestPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'LogoutTestPass123!');

    // Verify session exists
    const sessionBefore = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    expect(sessionBefore).toBeTruthy();

    // Store session token for later verification
    const sessionToken = sessionBefore?.token;

    // Perform logout
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    // Verify redirect to auth page
    await expect(page).toHaveURL('/auth');

    // Verify session deleted from database
    const sessionAfter = await prisma.session.findFirst({
      where: { token: sessionToken }
    });
    expect(sessionAfter).toBeFalsy();

    // Verify cookies cleared
    const cookies = await context.cookies();
    const authCookies = cookies.filter(cookie => 
      cookie.name.includes('auth') || cookie.name.includes('session')
    );
    expect(authCookies.length).toBe(0);

    // Verify cannot access protected routes
    await page.goto('/parent/dashboard');
    await expect(page).toHaveURL('/auth');
  });

  test('should invalidate sessions on security events', async ({ page, browser }) => {
    const testUser = await fixtures.createParentUser({
      id: 'session-security-test',
      email: 'session.security@example.com',
      password: 'SecurityTestPass123!',
      emailVerified: true
    });

    // Create multiple sessions
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();
    
    const page1 = await context1.newPage();
    const page2 = await context2.newPage();
    
    const authPage1 = new AuthPage(page1);
    const authPage2 = new AuthPage(page2);

    // Login from both contexts
    await authPage1.navigateToAuth();
    await authPage1.login(testUser.email, 'SecurityTestPass123!');
    
    await authPage2.navigateToAuth();
    await authPage2.login(testUser.email, 'SecurityTestPass123!');

    // Verify both sessions exist
    const sessionsBefore = await prisma.session.findMany({
      where: { userId: testUser.id }
    });
    expect(sessionsBefore.length).toBe(2);

    // Simulate password change (security event)
    await page1.goto('/parent/profile/security');
    await page1.fill('[data-testid="current-password"]', 'SecurityTestPass123!');
    await page1.fill('[data-testid="new-password"]', 'NewSecurityPass123!');
    await page1.fill('[data-testid="confirm-new-password"]', 'NewSecurityPass123!');
    await page1.click('[data-testid="change-password-button"]');

    // Verify password change success
    await expect(page1.locator('[data-testid="password-changed-success"]'))
      .toContainText('Password changed successfully');
    await expect(page1.locator('[data-testid="sessions-invalidated-notice"]'))
      .toContainText('All other sessions have been invalidated');

    // Verify other session was invalidated
    await page2.reload();
    await expect(page2).toHaveURL('/auth');
    await expect(page2.locator('[data-testid="session-invalidated-security"]'))
      .toContainText('Your session was invalidated due to a security update');

    // Current session should remain active (the one that made the change)
    await page1.reload();
    await expect(page1).toHaveURL(/\/parent/);

    await context1.close();
    await context2.close();
  });

  // Task 6.4: Cookie Security Settings (HttpOnly, Secure, SameSite)
  test('should set secure cookie attributes correctly', async ({ page, context }) => {
    const testUser = await fixtures.createParentUser({
      id: 'cookie-security-test',
      email: 'cookie.security@example.com',
      password: 'CookieSecurityPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'CookieSecurityPass123!');

    // Get all cookies after login
    const cookies = await context.cookies();
    const authCookies = cookies.filter(cookie => 
      cookie.name.includes('asd-auth') || cookie.name.includes('session')
    );

    expect(authCookies.length).toBeGreaterThan(0);

    for (const cookie of authCookies) {
      // Verify HttpOnly flag (prevents XSS access)
      expect(cookie.httpOnly).toBe(true);
      
      // Verify SameSite setting (CSRF protection)
      expect(cookie.sameSite).toBe('Lax');
      
      // In production, Secure flag should be set
      // Note: In test environment, this might be false due to HTTP
      if (process.env.NODE_ENV === 'production') {
        expect(cookie.secure).toBe(true);
      }
      
      // Verify cookie path
      expect(cookie.path).toBe('/');
      
      // Verify cookie has reasonable expiration
      if (cookie.expires && cookie.expires > 0) {
        const expiryTime = cookie.expires * 1000; // Convert to milliseconds
        const sevenDaysFromNow = Date.now() + (7 * 24 * 60 * 60 * 1000);
        expect(expiryTime).toBeLessThanOrEqual(sevenDaysFromNow + 60000); // 1 minute tolerance
      }
    }

    // Verify cookies cannot be accessed via JavaScript (HttpOnly test)
    const jsAccessibleCookies = await page.evaluate(() => {
      return document.cookie;
    });
    
    // Auth cookies should not appear in document.cookie due to HttpOnly
    authCookies.forEach(cookie => {
      expect(jsAccessibleCookies).not.toContain(cookie.name);
    });
  });

  test('should handle cross-subdomain session sharing in production', async ({ page, context }) => {
    // Skip this test in non-production environments
    if (process.env.NODE_ENV !== 'production') {
      test.skip();
    }

    const testUser = await fixtures.createParentUser({
      id: 'subdomain-test',
      email: 'subdomain.test@example.com',
      password: 'SubdomainPass123!',
      emailVerified: true
    });

    // Login on main domain
    await page.goto('https://agent-behavior.com/auth');
    const mainAuthPage = new AuthPage(page);
    await mainAuthPage.login(testUser.email, 'SubdomainPass123!');

    // Verify login success
    await expect(page).toHaveURL('https://agent-behavior.com/parent/dashboard');

    // Navigate to API subdomain
    await page.goto('https://api.agent-behavior.com/auth/session');
    
    // Session should be shared across subdomains
    const sessionResponse = await page.waitForResponse('**/auth/session');
    expect(sessionResponse.status()).toBe(200);
    
    const sessionData = await sessionResponse.json();
    expect(sessionData.user.id).toBe(testUser.id);

    // Verify cookie domain is set correctly for subdomain sharing
    const cookies = await context.cookies('https://api.agent-behavior.com');
    const authCookies = cookies.filter(cookie => cookie.name.includes('asd-auth'));
    
    authCookies.forEach(cookie => {
      expect(cookie.domain).toBe('.agent-behavior.com');
    });
  });

  // Task 6.5: Cross-Subdomain Session Sharing in Production Environment
  test('should validate session cookie domain configuration', async ({ page, context }) => {
    const testUser = await fixtures.createParentUser({
      id: 'cookie-domain-test',
      email: 'cookie.domain@example.com',
      password: 'CookieDomainPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'CookieDomainPass123!');

    const cookies = await context.cookies();
    const authCookies = cookies.filter(cookie => cookie.name.includes('asd-auth'));

    for (const cookie of authCookies) {
      if (process.env.NODE_ENV === 'production') {
        // In production, should be set to root domain for subdomain sharing
        expect(cookie.domain).toBe('.agent-behavior.com');
      } else {
        // In development, should be localhost or not set
        expect(cookie.domain).toMatch(/localhost|127\.0\.0\.1|^$/);
      }
    }
  });

  // Task 6.6: Session Hijacking Protection and Security Measures
  test('should protect against session hijacking attempts', async ({ page, browser, context }) => {
    const testUser = await fixtures.createParentUser({
      id: 'hijack-protection-test',
      email: 'hijack.protection@example.com',
      password: 'HijackProtectionPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'HijackProtectionPass123!');

    // Get the session token
    const session = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    expect(session).toBeTruthy();

    // Create a new browser context (simulating attacker)
    const attackerContext = await browser.newContext();
    const attackerPage = await attackerContext.newPage();

    // Try to set the session cookie manually (session hijacking attempt)
    await attackerContext.addCookies([{
      name: 'asd-auth.session-token',
      value: session!.token,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax'
    }]);

    // Attacker tries to access protected route
    await attackerPage.goto('/parent/dashboard');

    // Should be blocked due to security measures (IP/User-Agent checking)
    await expect(attackerPage).toHaveURL('/auth');
    await expect(attackerPage.locator('[data-testid="security-warning"]'))
      .toContainText('Session security validation failed');

    // Verify original session is invalidated for security
    const invalidatedSession = await prisma.session.findFirst({
      where: { token: session!.token }
    });
    expect(invalidatedSession).toBeFalsy();

    // Original user should be logged out for security
    await page.reload();
    await expect(page).toHaveURL('/auth');
    await expect(page.locator('[data-testid="session-security-logout"]'))
      .toContainText('logged out for security reasons');

    await attackerContext.close();
  });

  test('should detect and prevent session fixation attacks', async ({ page, context }) => {
    // Attacker tries to fix a session before login
    await page.goto('/auth');
    
    // Pre-login session (should be invalidated after login)
    const preLoginCookies = await context.cookies();
    
    const testUser = await fixtures.createParentUser({
      id: 'session-fixation-test',
      email: 'session.fixation@example.com',
      password: 'FixationTestPass123!',
      emailVerified: true
    });

    // Login (should create new session, not reuse existing)
    await authPage.login(testUser.email, 'FixationTestPass123!');

    const postLoginCookies = await context.cookies();
    const postAuthCookies = postLoginCookies.filter(cookie => 
      cookie.name.includes('asd-auth')
    );

    // Verify new session was created (different from any pre-login cookies)
    if (preLoginCookies.length > 0) {
      const preAuthCookies = preLoginCookies.filter(cookie => 
        cookie.name.includes('asd-auth')
      );
      
      preAuthCookies.forEach(preCookie => {
        const matchingPostCookie = postAuthCookies.find(
          postCookie => postCookie.name === preCookie.name
        );
        
        if (matchingPostCookie) {
          // Session token should be different (regenerated)
          expect(matchingPostCookie.value).not.toBe(preCookie.value);
        }
      });
    }

    // Verify session in database matches the current cookies
    const dbSession = await prisma.session.findFirst({
      where: { userId: testUser.id }
    });
    
    const sessionCookie = postAuthCookies.find(cookie => 
      cookie.name.includes('session-token')
    );
    
    if (sessionCookie && dbSession) {
      expect(sessionCookie.value).toBe(dbSession.token);
    }
  });

  // Task 6.7: Unit Test - Session Middleware and Security Headers
  test('should validate session middleware and security headers', async ({ page }) => {
    const testUser = await fixtures.createParentUser({
      id: 'session-middleware-test',
      email: 'session.middleware@example.com',
      password: 'MiddlewareTestPass123!',
      emailVerified: true
    });

    await authPage.login(testUser.email, 'MiddlewareTestPass123!');

    // Test session middleware on API endpoints
    const apiResponse = await page.request.get('/api/user/profile');
    
    // Verify successful authentication
    expect(apiResponse.status()).toBe(200);
    
    // Verify security headers are set
    const headers = apiResponse.headers();
    
    // Verify CSRF protection headers
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-xss-protection']).toBe('1; mode=block');
    
    // Verify session-related headers
    if (headers['set-cookie']) {
      expect(headers['set-cookie']).toContain('HttpOnly');
      expect(headers['set-cookie']).toContain('SameSite=Lax');
      
      if (process.env.NODE_ENV === 'production') {
        expect(headers['set-cookie']).toContain('Secure');
      }
    }

    // Test middleware with invalid session
    await page.request.get('/api/auth/logout'); // Clear session
    
    const unauthorizedResponse = await page.request.get('/api/user/profile');
    expect(unauthorizedResponse.status()).toBe(401);
    
    const errorBody = await unauthorizedResponse.json();
    expect(errorBody.error).toBe('authentication_required');

    // Test middleware with malformed session token
    await page.setExtraHTTPHeaders({
      'Authorization': 'Bearer invalid_token_format'
    });
    
    const malformedResponse = await page.request.get('/api/user/profile');
    expect(malformedResponse.status()).toBe(401);

    // Test rate limiting on authentication endpoints
    const rateLimitPromises = [];
    for (let i = 0; i < 10; i++) {
      rateLimitPromises.push(
        page.request.post('/api/auth/login', {
          data: {
            email: 'nonexistent@example.com',
            password: 'WrongPassword123!'
          }
        })
      );
    }

    const rateLimitResults = await Promise.all(rateLimitPromises);
    
    // Some requests should be rate limited
    const rateLimitedRequests = rateLimitResults.filter(
      response => response.status() === 429
    );
    expect(rateLimitedRequests.length).toBeGreaterThan(0);

    // Verify rate limit headers
    const rateLimitedResponse = rateLimitedRequests[0];
    const rateLimitHeaders = rateLimitedResponse.headers();
    expect(rateLimitHeaders['x-ratelimit-limit']).toBeTruthy();
    expect(rateLimitHeaders['x-ratelimit-remaining']).toBeTruthy();
    expect(rateLimitHeaders['retry-after']).toBeTruthy();
  });

  test('should validate session cleanup and garbage collection', async ({ page }) => {
    // Create multiple test users with sessions
    const users = await Promise.all([
      fixtures.createParentUser({
        id: 'cleanup-user-1',
        email: 'cleanup1@example.com',
        password: 'CleanupPass123!',
        emailVerified: true
      }),
      fixtures.createParentUser({
        id: 'cleanup-user-2',
        email: 'cleanup2@example.com',
        password: 'CleanupPass123!',
        emailVerified: true
      }),
      fixtures.createParentUser({
        id: 'cleanup-user-3',
        email: 'cleanup3@example.com',
        password: 'CleanupPass123!',
        emailVerified: true
      })
    ]);

    // Create expired sessions for these users
    for (const user of users) {
      await fixtures.createExpiredSession(user.id);
    }

    // Verify expired sessions exist
    const expiredSessionsBefore = await prisma.session.findMany({
      where: {
        expiresAt: { lt: new Date() }
      }
    });
    expect(expiredSessionsBefore.length).toBeGreaterThanOrEqual(3);

    // Trigger session cleanup (via API endpoint)
    const cleanupResponse = await page.request.post('/api/admin/sessions/cleanup', {
      headers: {
        'X-Admin-Token': process.env.ADMIN_TOKEN || 'test-admin-token'
      }
    });

    expect(cleanupResponse.status()).toBe(200);
    const cleanupResult = await cleanupResponse.json();
    expect(cleanupResult.cleaned_sessions).toBeGreaterThanOrEqual(3);

    // Verify expired sessions were cleaned up
    const expiredSessionsAfter = await prisma.session.findMany({
      where: {
        expiresAt: { lt: new Date() }
      }
    });
    expect(expiredSessionsAfter.length).toBe(0);

    // Verify active sessions remain untouched
    await authPage.login('cleanup1@example.com', 'CleanupPass123!');
    const activeSession = await prisma.session.findFirst({
      where: { userId: users[0].id, expiresAt: { gt: new Date() } }
    });
    expect(activeSession).toBeTruthy();

    // Run cleanup again - should not affect active sessions
    const secondCleanup = await page.request.post('/api/admin/sessions/cleanup', {
      headers: {
        'X-Admin-Token': process.env.ADMIN_TOKEN || 'test-admin-token'
      }
    });
    
    const secondResult = await secondCleanup.json();
    expect(secondResult.cleaned_sessions).toBe(0);

    // Active session should still exist
    const stillActiveSession = await prisma.session.findFirst({
      where: { userId: users[0].id }
    });
    expect(stillActiveSession).toBeTruthy();
  });
});