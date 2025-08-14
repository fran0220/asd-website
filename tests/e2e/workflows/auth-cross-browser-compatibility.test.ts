import { test, expect, Page, BrowserContext, chromium, firefox, webkit, devices } from '@playwright/test';
import { AuthPage } from '../page-objects/AuthPage';
import BetterAuthFixtures from '../fixtures/better-auth-fixtures';
import { PrismaClient } from '@prisma/client';

// Define browser compatibility test configurations
const desktopBrowsers = ['chromium', 'firefox', 'webkit'] as const;
const mobileDevices = ['iPhone 13', 'Pixel 5'] as const;

test.describe('Cross-Browser Authentication Compatibility (Story 1.2 - Task 7)', () => {
  let prisma: PrismaClient;
  let fixtures: BetterAuthFixtures;

  test.beforeAll(async () => {
    prisma = new PrismaClient();
    fixtures = new BetterAuthFixtures(prisma);
  });

  test.afterAll(async () => {
    await fixtures.cleanupTestUsers();
    await prisma.$disconnect();
  });

  test.beforeEach(async () => {
    await fixtures.cleanupTestUsers();
  });

  // Task 7.1: Registration Flows Across Chrome, Firefox, Safari
  for (const browserName of desktopBrowsers) {
    test(`should complete registration flow in ${browserName}`, async () => {
      const browserType = browserName === 'chromium' ? chromium : 
                          browserName === 'firefox' ? firefox : webkit;
      
      const browser = await browserType.launch();
      const context = await browser.newContext();
      const page = await context.newPage();
      
      try {
        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();

        const testEmail = `${browserName}.registration@example.com`;
        const testPassword = `${browserName.charAt(0).toUpperCase()}${browserName.slice(1)}Pass123!`;

        // Test parent registration
        await authPage.switchToRegister();
        await page.fill('[data-testid="email-input"]', testEmail);
        await page.fill('[data-testid="name-input"]', `${browserName} Test Parent`);
        await page.fill('[data-testid="password-input"]', testPassword);
        await page.fill('[data-testid="confirm-password-input"]', testPassword);
        await page.selectOption('[data-testid="role-selector"]', 'parent');

        await page.click('[data-testid="register-button"]');

        // Verify registration success across browsers
        await expect(page.locator('[data-testid="verification-message"]'))
          .toContainText('verification email sent');

        // Verify user created in database
        const user = await prisma.user.findUnique({
          where: { email: testEmail }
        });

        expect(user).toBeTruthy();
        expect(user?.role).toBe('parent');
        expect(user?.name).toContain(browserName);

        // Test professional registration with file upload
        const professionalEmail = `${browserName}.professional@example.com`;
        await authPage.navigateToAuth();
        await authPage.switchToRegister();

        await page.fill('[data-testid="email-input"]', professionalEmail);
        await page.fill('[data-testid="name-input"]', `${browserName} Test Professional`);
        await page.fill('[data-testid="password-input"]', testPassword);
        await page.fill('[data-testid="confirm-password-input"]', testPassword);
        await page.selectOption('[data-testid="role-selector"]', 'professional');

        // Fill professional details
        await page.fill('[data-testid="license-number-input"]', `${browserName.toUpperCase()}-LIC-001`);
        await page.selectOption('[data-testid="specialization-selector"]', 'ASD_ASSESSMENT');
        await page.fill('[data-testid="education-input"]', 'Ph.D. Clinical Psychology');

        // Test file upload compatibility across browsers
        const fileInput = page.locator('[data-testid="certification-upload"]');
        await fileInput.setInputFiles({
          name: `${browserName}-certificate.pdf`,
          mimeType: 'application/pdf',
          buffer: Buffer.from(`Mock certificate content for ${browserName}`)
        });

        await page.click('[data-testid="register-button"]');

        await expect(page.locator('[data-testid="professional-verification-message"]'))
          .toContainText('professional review');

        const professionalUser = await prisma.user.findUnique({
          where: { email: professionalEmail },
          include: { professional: true }
        });

        expect(professionalUser).toBeTruthy();
        expect(professionalUser?.role).toBe('professional');
        expect(professionalUser?.professional?.licenseNumber).toBe(`${browserName.toUpperCase()}-LIC-001`);

      } finally {
        await context.close();
        await browser.close();
      }
    });
  }

  // Task 7.2: Login/Logout Flows on Mobile Devices (iOS Safari, Android Chrome)
  for (const deviceName of mobileDevices) {
    test(`should complete login/logout flow on ${deviceName}`, async () => {
      const device = devices[deviceName];
      const browserType = deviceName.includes('iPhone') ? webkit : chromium;
      
      const browser = await browserType.launch();
      const context = await browser.newContext({
        ...device,
        locale: 'en-US',
        timezoneId: 'America/New_York'
      });
      const page = await context.newPage();

      try {
        // Create test user
        const testUser = await fixtures.createParentUser({
          id: `${deviceName.replace(/\s/g, '-').toLowerCase()}-user`,
          email: `${deviceName.replace(/\s/g, '').toLowerCase()}.mobile@example.com`,
          password: 'MobileTestPass123!',
          emailVerified: true
        });

        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();

        // Verify mobile-responsive layout
        await expect(page.locator('[data-testid="auth-mobile-layout"]')).toBeVisible();
        
        // Test login on mobile
        await authPage.login(testUser.email, 'MobileTestPass123!');
        
        // Verify successful mobile login
        await expect(page).toHaveURL('/parent/dashboard');
        await expect(page.locator('[data-testid="mobile-dashboard"]')).toBeVisible();

        // Test mobile navigation
        await page.click('[data-testid="mobile-menu-toggle"]');
        await expect(page.locator('[data-testid="mobile-navigation-menu"]')).toBeVisible();
        
        // Test mobile logout
        await page.click('[data-testid="mobile-user-menu"]');
        await page.click('[data-testid="mobile-logout-button"]');

        // Verify mobile logout
        await expect(page).toHaveURL('/auth');
        await expect(page.locator('[data-testid="auth-mobile-layout"]')).toBeVisible();

        // Verify session cleanup on mobile
        const session = await prisma.session.findFirst({
          where: { userId: testUser.id }
        });
        expect(session).toBeFalsy();

        // Test mobile form validation
        await authPage.switchToRegister();
        await page.click('[data-testid="register-button"]'); // Submit empty form

        // Verify mobile-friendly error display
        await expect(page.locator('[data-testid="mobile-error-banner"]')).toBeVisible();
        await expect(page.locator('[data-testid="email-error"]')).toBeVisible();

      } finally {
        await context.close();
        await browser.close();
      }
    });
  }

  // Task 7.3: Cookie Handling and Session Persistence Across Browsers
  for (const browserName of desktopBrowsers) {
    test(`should handle cookies and session persistence correctly in ${browserName}`, async () => {
      const browserType = browserName === 'chromium' ? chromium : 
                          browserName === 'firefox' ? firefox : webkit;
      
      const browser = await browserType.launch();
      const context = await browser.newContext();
      const page = await context.newPage();

      try {
        const testUser = await fixtures.createParentUser({
          id: `${browserName}-cookie-test`,
          email: `${browserName}.cookies@example.com`,
          password: 'CookieTestPass123!',
          emailVerified: true
        });

        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();
        await authPage.login(testUser.email, 'CookieTestPass123!');

        // Verify login success
        await expect(page).toHaveURL('/parent/dashboard');

        // Test cookie handling
        const cookies = await context.cookies();
        const authCookies = cookies.filter(cookie => 
          cookie.name.includes('asd-auth') || cookie.name.includes('session')
        );

        expect(authCookies.length).toBeGreaterThan(0);

        // Verify cookie attributes are browser-compatible
        for (const cookie of authCookies) {
          expect(cookie.httpOnly).toBe(true);
          expect(cookie.sameSite).toBe('Lax');
          expect(cookie.path).toBe('/');
          
          // Verify cookie value format
          expect(cookie.value).toBeTruthy();
          expect(cookie.value.length).toBeGreaterThan(20);
        }

        // Test session persistence after page refresh
        await page.reload();
        await expect(page).toHaveURL('/parent/dashboard');
        await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();

        // Test session persistence after browser tab close/reopen simulation
        await page.close();
        const newPage = await context.newPage();
        await newPage.goto('/parent/dashboard');
        
        await expect(newPage).toHaveURL('/parent/dashboard');
        
        // Test cross-tab session synchronization
        const secondTab = await context.newPage();
        await secondTab.goto('/parent/child-profiles');
        await expect(secondTab).toHaveURL('/parent/child-profiles');

        // Logout from first tab
        await newPage.click('[data-testid="user-menu"]');
        await newPage.click('[data-testid="logout-button"]');

        // Second tab should also be logged out (session invalidation)
        await secondTab.reload();
        await expect(secondTab).toHaveURL('/auth');

      } finally {
        await context.close();
        await browser.close();
      }
    });
  }

  // Task 7.4: Responsive Design for Authentication Forms on Different Screen Sizes
  test('should display responsive authentication forms correctly', async () => {
    const screenSizes = [
      { name: 'Desktop Large', width: 1920, height: 1080 },
      { name: 'Desktop Medium', width: 1440, height: 900 },
      { name: 'Laptop', width: 1366, height: 768 },
      { name: 'Tablet Portrait', width: 768, height: 1024 },
      { name: 'Tablet Landscape', width: 1024, height: 768 },
      { name: 'Mobile Large', width: 414, height: 896 },
      { name: 'Mobile Medium', width: 375, height: 812 },
      { name: 'Mobile Small', width: 320, height: 568 }
    ];

    const browser = await chromium.launch();

    for (const screenSize of screenSizes) {
      const context = await browser.newContext({
        viewport: { width: screenSize.width, height: screenSize.height }
      });
      const page = await context.newPage();

      try {
        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();

        // Test login form responsiveness
        await authPage.switchToLogin();
        
        // Verify form elements are visible and properly sized
        const emailInput = page.locator('[data-testid="email-input"]');
        const passwordInput = page.locator('[data-testid="password-input"]');
        const loginButton = page.locator('[data-testid="login-button"]');

        await expect(emailInput).toBeVisible();
        await expect(passwordInput).toBeVisible();
        await expect(loginButton).toBeVisible();

        // Verify form fields are appropriately sized for screen
        const emailBox = await emailInput.boundingBox();
        const passwordBox = await passwordInput.boundingBox();
        const buttonBox = await loginButton.boundingBox();

        expect(emailBox?.width).toBeGreaterThan(200);
        expect(passwordBox?.width).toBeGreaterThan(200);
        expect(buttonBox?.width).toBeGreaterThan(100);

        // Test registration form responsiveness
        await authPage.switchToRegister();

        const registerFormElements = [
          '[data-testid="email-input"]',
          '[data-testid="name-input"]',
          '[data-testid="password-input"]',
          '[data-testid="confirm-password-input"]',
          '[data-testid="role-selector"]',
          '[data-testid="register-button"]'
        ];

        for (const selector of registerFormElements) {
          await expect(page.locator(selector)).toBeVisible();
        }

        // Test mobile-specific elements on smaller screens
        if (screenSize.width < 768) {
          await expect(page.locator('[data-testid="mobile-auth-layout"]')).toBeVisible();
          
          // Verify touch-friendly button sizes
          const mobileButton = await loginButton.boundingBox();
          expect(mobileButton?.height).toBeGreaterThanOrEqual(44); // iOS minimum touch target
        }

        // Test tablet-specific layout
        if (screenSize.width >= 768 && screenSize.width < 1024) {
          await expect(page.locator('[data-testid="tablet-auth-layout"]')).toBeVisible();
        }

        // Test desktop layout
        if (screenSize.width >= 1024) {
          await expect(page.locator('[data-testid="desktop-auth-layout"]')).toBeVisible();
          
          // Verify side-by-side elements are properly spaced
          const formContainer = page.locator('[data-testid="auth-form-container"]');
          const formBox = await formContainer.boundingBox();
          expect(formBox?.width).toBeLessThan(screenSize.width * 0.6); // Should not be full width
        }

        // Test form validation error display responsiveness
        await page.fill('[data-testid="email-input"]', 'invalid-email');
        await page.blur('[data-testid="email-input"]');
        
        const errorMessage = page.locator('[data-testid="email-error"]');
        await expect(errorMessage).toBeVisible();
        
        // Verify error message positioning
        const errorBox = await errorMessage.boundingBox();
        expect(errorBox?.y).toBeGreaterThan(0);

      } finally {
        await context.close();
      }
    }

    await browser.close();
  });

  // Task 7.5: JavaScript Functionality and Form Interactions
  for (const browserName of desktopBrowsers) {
    test(`should handle JavaScript functionality correctly in ${browserName}`, async () => {
      const browserType = browserName === 'chromium' ? chromium : 
                          browserName === 'firefox' ? firefox : webkit;
      
      const browser = await browserType.launch();
      const context = await browser.newContext();
      const page = await context.newPage();

      try {
        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();

        // Test JavaScript-based form validation
        await authPage.switchToRegister();

        // Test real-time email validation
        await page.fill('[data-testid="email-input"]', 'test@');
        await page.press('[data-testid="email-input"]', 'Tab');
        
        await expect(page.locator('[data-testid="email-error"]'))
          .toContainText('Please enter a valid email address');

        await page.fill('[data-testid="email-input"]', 'test@example.com');
        await page.press('[data-testid="email-input"]', 'Tab');
        
        await expect(page.locator('[data-testid="email-error"]')).not.toBeVisible();

        // Test password strength indicator
        const passwordStrengthTests = [
          { password: '123', expectedStrength: 'weak' },
          { password: 'password123', expectedStrength: 'medium' },
          { password: 'Password123!', expectedStrength: 'strong' }
        ];

        for (const { password, expectedStrength } of passwordStrengthTests) {
          await page.fill('[data-testid="password-input"]', password);
          await page.press('[data-testid="password-input"]', 'Tab');
          
          await expect(page.locator(`[data-testid="password-strength-${expectedStrength}"]`))
            .toBeVisible();
        }

        // Test password confirmation matching
        await page.fill('[data-testid="password-input"]', 'TestPassword123!');
        await page.fill('[data-testid="confirm-password-input"]', 'DifferentPassword123!');
        await page.press('[data-testid="confirm-password-input"]', 'Tab');
        
        await expect(page.locator('[data-testid="password-mismatch-error"]'))
          .toContainText('Passwords do not match');

        await page.fill('[data-testid="confirm-password-input"]', 'TestPassword123!');
        await page.press('[data-testid="confirm-password-input"]', 'Tab');
        
        await expect(page.locator('[data-testid="password-mismatch-error"]')).not.toBeVisible();

        // Test dynamic form fields based on role selection
        await page.selectOption('[data-testid="role-selector"]', 'professional');
        
        await expect(page.locator('[data-testid="professional-fields"]')).toBeVisible();
        await expect(page.locator('[data-testid="license-number-input"]')).toBeVisible();
        await expect(page.locator('[data-testid="specialization-selector"]')).toBeVisible();

        await page.selectOption('[data-testid="role-selector"]', 'parent');
        
        await expect(page.locator('[data-testid="professional-fields"]')).not.toBeVisible();
        await expect(page.locator('[data-testid="parent-fields"]')).toBeVisible();

        // Test form submission with JavaScript validation
        await page.fill('[data-testid="email-input"]', 'js-test@example.com');
        await page.fill('[data-testid="name-input"]', 'JavaScript Test User');
        await page.fill('[data-testid="password-input"]', 'JSTestPass123!');
        await page.fill('[data-testid="confirm-password-input"]', 'JSTestPass123!');
        
        // Test loading state during submission
        const submitPromise = page.click('[data-testid="register-button"]');
        
        await expect(page.locator('[data-testid="register-loading"]')).toBeVisible();
        await expect(page.locator('[data-testid="register-button"]')).toBeDisabled();
        
        await submitPromise;
        
        // Test AJAX form submission success
        await expect(page.locator('[data-testid="registration-success"]')).toBeVisible();

        // Test keyboard navigation
        await authPage.navigateToAuth();
        await authPage.switchToLogin();
        
        // Tab through form elements
        await page.press('[data-testid="email-input"]', 'Tab');
        await expect(page.locator('[data-testid="password-input"]')).toBeFocused();
        
        await page.press('[data-testid="password-input"]', 'Tab');
        await expect(page.locator('[data-testid="login-button"]')).toBeFocused();
        
        // Enter key should submit form
        await page.fill('[data-testid="email-input"]', 'keytest@example.com');
        await page.fill('[data-testid="password-input"]', 'WrongPassword123!');
        await page.press('[data-testid="login-button"]', 'Enter');
        
        await expect(page.locator('[data-testid="error-message"]')).toBeVisible();

      } finally {
        await context.close();
        await browser.close();
      }
    });
  }

  // Task 7.6: File Upload Functionality for Certification Documents
  for (const browserName of desktopBrowsers) {
    test(`should handle file uploads correctly in ${browserName}`, async () => {
      const browserType = browserName === 'chromium' ? chromium : 
                          browserName === 'firefox' ? firefox : webkit;
      
      const browser = await browserType.launch();
      const context = await browser.newContext();
      const page = await context.newPage();

      try {
        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();
        await authPage.switchToRegister();

        // Select professional role to enable file uploads
        await page.selectOption('[data-testid="role-selector"]', 'professional');
        
        await expect(page.locator('[data-testid="file-upload-section"]')).toBeVisible();

        // Test single file upload
        const licenseUpload = page.locator('[data-testid="license-upload"]');
        await licenseUpload.setInputFiles({
          name: `${browserName}-license.pdf`,
          mimeType: 'application/pdf',
          buffer: Buffer.from(`License document content for ${browserName}`)
        });

        await expect(page.locator('[data-testid="license-upload-success"]'))
          .toContainText(`${browserName}-license.pdf uploaded`);

        // Test multiple file upload
        const certUpload = page.locator('[data-testid="certification-upload"]');
        await certUpload.setInputFiles([
          {
            name: `${browserName}-cert1.pdf`,
            mimeType: 'application/pdf',
            buffer: Buffer.from(`Certification 1 for ${browserName}`)
          },
          {
            name: `${browserName}-cert2.pdf`,
            mimeType: 'application/pdf',
            buffer: Buffer.from(`Certification 2 for ${browserName}`)
          }
        ]);

        await expect(page.locator('[data-testid="cert-file-1"]'))
          .toContainText(`${browserName}-cert1.pdf`);
        await expect(page.locator('[data-testid="cert-file-2"]'))
          .toContainText(`${browserName}-cert2.pdf`);

        // Test file type validation
        await licenseUpload.setInputFiles({
          name: 'invalid-file.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('Invalid file content')
        });

        await expect(page.locator('[data-testid="file-type-error"]'))
          .toContainText('Only PDF files are allowed');

        // Test file size validation
        const largeFile = Buffer.alloc(10 * 1024 * 1024, 'x'); // 10MB file
        await licenseUpload.setInputFiles({
          name: 'large-file.pdf',
          mimeType: 'application/pdf',
          buffer: largeFile
        });

        await expect(page.locator('[data-testid="file-size-error"]'))
          .toContainText('File size must be less than 5MB');

        // Test file removal
        await licenseUpload.setInputFiles({
          name: 'valid-license.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('Valid license content')
        });

        await page.click('[data-testid="remove-license-file"]');
        await expect(page.locator('[data-testid="license-upload-success"]')).not.toBeVisible();

        // Test drag and drop (if supported by browser)
        if (browserName === 'chromium') {
          const dropZone = page.locator('[data-testid="drag-drop-zone"]');
          
          // Simulate drag and drop
          await dropZone.evaluate((element) => {
            const dataTransfer = new DataTransfer();
            const file = new File(['drag and drop content'], 'dragged-file.pdf', {
              type: 'application/pdf'
            });
            dataTransfer.items.add(file);
            
            const dragEvent = new DragEvent('drop', {
              dataTransfer: dataTransfer,
              bubbles: true
            });
            
            element.dispatchEvent(dragEvent);
          });

          await expect(page.locator('[data-testid="drag-drop-success"]'))
            .toContainText('dragged-file.pdf uploaded');
        }

        // Test complete registration with file uploads
        await page.fill('[data-testid="email-input"]', `${browserName}.fileupload@example.com`);
        await page.fill('[data-testid="name-input"]', `${browserName} File Upload Test`);
        await page.fill('[data-testid="password-input"]', 'FileUploadPass123!');
        await page.fill('[data-testid="confirm-password-input"]', 'FileUploadPass123!');
        await page.fill('[data-testid="license-number-input"]', `${browserName.toUpperCase()}-UPLOAD-001`);
        
        // Upload valid files
        await licenseUpload.setInputFiles({
          name: 'final-license.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('Final license document')
        });

        await page.click('[data-testid="register-button"]');

        await expect(page.locator('[data-testid="professional-registration-success"]'))
          .toContainText('submitted for review');

        // Verify file uploads were processed
        const user = await prisma.user.findUnique({
          where: { email: `${browserName}.fileupload@example.com` },
          include: { professional: true }
        });

        expect(user).toBeTruthy();
        expect(user?.professional).toBeTruthy();

      } finally {
        await context.close();
        await browser.close();
      }
    });
  }

  // Task 7.7: Integration Test - End-to-End Authentication Workflows Across All Supported Browsers
  test('should complete full authentication workflow across all browsers', async () => {
    const testScenarios = [
      {
        browser: 'chromium',
        device: null,
        userType: 'parent',
        email: 'e2e.parent@example.com'
      },
      {
        browser: 'firefox',
        device: null,
        userType: 'professional',
        email: 'e2e.professional@example.com'
      },
      {
        browser: 'webkit',
        device: null,
        userType: 'admin',
        email: 'e2e.admin@example.com'
      },
      {
        browser: 'chromium',
        device: 'Pixel 5',
        userType: 'parent',
        email: 'e2e.mobile.parent@example.com'
      },
      {
        browser: 'webkit',
        device: 'iPhone 13',
        userType: 'professional',
        email: 'e2e.mobile.professional@example.com'
      }
    ];

    const browsers: any[] = [];
    
    try {
      for (const scenario of testScenarios) {
        const browserType = scenario.browser === 'chromium' ? chromium :
                           scenario.browser === 'firefox' ? firefox : webkit;
        
        const browser = await browserType.launch();
        browsers.push(browser);
        
        const contextOptions: any = scenario.device ? 
          { ...devices[scenario.device] } : {};
        
        const context = await browser.newContext(contextOptions);
        const page = await context.newPage();

        // Step 1: Registration
        const authPage = new AuthPage(page);
        await authPage.navigateToAuth();
        await authPage.switchToRegister();

        const password = `${scenario.browser}${scenario.userType}Pass123!`;
        
        await page.fill('[data-testid="email-input"]', scenario.email);
        await page.fill('[data-testid="name-input"]', `E2E ${scenario.userType} ${scenario.browser}`);
        await page.fill('[data-testid="password-input"]', password);
        await page.fill('[data-testid="confirm-password-input"]', password);
        await page.selectOption('[data-testid="role-selector"]', scenario.userType);

        // Add role-specific information
        if (scenario.userType === 'professional') {
          await page.fill('[data-testid="license-number-input"]', `E2E-${scenario.browser.toUpperCase()}-001`);
          await page.selectOption('[data-testid="specialization-selector"]', 'BEHAVIORAL_THERAPY');
          
          const fileUpload = page.locator('[data-testid="license-upload"]');
          await fileUpload.setInputFiles({
            name: `e2e-license-${scenario.browser}.pdf`,
            mimeType: 'application/pdf',
            buffer: Buffer.from(`E2E license for ${scenario.browser}`)
          });
        }

        if (scenario.userType === 'admin') {
          await page.fill('[data-testid="admin-code-input"]', 'ADMIN-E2E-2024');
        }

        await page.click('[data-testid="register-button"]');

        // Verify registration success message
        if (scenario.userType === 'admin') {
          await expect(page).toHaveURL('/admin/dashboard');
        } else {
          await expect(page.locator('[data-testid="verification-message"]')).toBeVisible();
        }

        // Step 2: Email verification simulation (skip for admin)
        if (scenario.userType !== 'admin') {
          // Update user as verified in database
          await prisma.user.update({
            where: { email: scenario.email },
            data: { emailVerified: true }
          });
        }

        // Step 3: Login test
        if (scenario.userType !== 'admin') {
          await authPage.navigateToAuth();
          await authPage.login(scenario.email, password);
        }

        // Verify successful login and proper dashboard redirect
        const expectedUrl = scenario.userType === 'parent' ? '/parent/dashboard' :
                           scenario.userType === 'professional' ? '/professional/dashboard' :
                           '/admin/dashboard';

        await expect(page).toHaveURL(expectedUrl);

        // Step 4: Test role-specific functionality
        if (scenario.userType === 'parent') {
          await page.goto('/parent/child-profiles');
          await expect(page.locator('[data-testid="add-child-button"]')).toBeVisible();
        } else if (scenario.userType === 'professional') {
          await page.goto('/professional/clients');
          await expect(page.locator('[data-testid="client-list"]')).toBeVisible();
        } else if (scenario.userType === 'admin') {
          await page.goto('/admin/users');
          await expect(page.locator('[data-testid="user-management"]')).toBeVisible();
        }

        // Step 5: Test session persistence
        await page.reload();
        await expect(page).toHaveURL(new RegExp(scenario.userType));

        // Step 6: Test logout
        const userMenuSelector = scenario.device ? '[data-testid="mobile-user-menu"]' : '[data-testid="user-menu"]';
        const logoutSelector = scenario.device ? '[data-testid="mobile-logout-button"]' : '[data-testid="logout-button"]';
        
        await page.click(userMenuSelector);
        await page.click(logoutSelector);

        await expect(page).toHaveURL('/auth');

        // Step 7: Verify session cleanup
        const remainingSession = await prisma.session.findFirst({
          where: { user: { email: scenario.email } }
        });
        expect(remainingSession).toBeFalsy();

        // Verify database user was created correctly
        const createdUser = await prisma.user.findUnique({
          where: { email: scenario.email },
          include: { professional: scenario.userType === 'professional' }
        });

        expect(createdUser).toBeTruthy();
        expect(createdUser?.role).toBe(scenario.userType);
        expect(createdUser?.emailVerified).toBe(true);

        if (scenario.userType === 'professional') {
          expect(createdUser?.professional?.licenseNumber).toBe(`E2E-${scenario.browser.toUpperCase()}-001`);
        }

        await context.close();
      }

    } finally {
      // Close all browsers
      for (const browser of browsers) {
        await browser.close();
      }
    }
  });
});