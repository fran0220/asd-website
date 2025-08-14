import { test, expect, devices } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Cross-Browser Compatibility', () => {
  let testDataService: TestDataService;
  let authService: AuthService;
  let users: TestUser[];
  let organizations: TestOrganization[];

  test.beforeEach(async ({ page, context }) => {
    testDataService = new TestDataService(page);
    authService = new AuthService(page);
    
    organizations = await testDataService.createTestOrganizations();
    users = await testDataService.createTestUsers(organizations);
  });

  test.afterEach(async () => {
    await testDataService.cleanupTestData();
  });

  // Test critical workflows across different browsers
  ['chromium', 'firefox', 'webkit'].forEach(browserName => {
    test.describe(`${browserName} compatibility`, () => {
      test.use({ 
        ...devices[browserName === 'chromium' ? 'Desktop Chrome' : 
                   browserName === 'firefox' ? 'Desktop Firefox' : 'Desktop Safari']
      });

      test(`User authentication flow in ${browserName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await page.goto('/auth');
        
        // Test form interaction
        await page.fill('[data-testid="email-input"]', user.email);
        await page.fill('[data-testid="password-input"]', user.password);
        await page.click('[data-testid="login-button"]');
        
        // Verify successful login
        await expect(page).toHaveURL('/app/dashboard');
        await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
        
        // Test logout
        await page.click('[data-testid="user-menu"]');
        await page.click('[data-testid="logout-button"]');
        await expect(page).toHaveURL('/auth');
      });

      test(`Consultation booking workflow in ${browserName}`, async ({ page }) => {
        const professional = users.find(u => u.role === 'professional')!;
        const parent = users.find(u => u.role === 'parent')!;
        
        // Professional creates service
        await authService.loginUser(professional);
        await page.goto('/app/consultation/services');
        await page.click('[data-testid="create-service-button"]');
        await page.fill('[data-testid="service-title"]', `${browserName} Test Service`);
        await page.fill('[data-testid="service-duration"]', '60');
        await page.fill('[data-testid="service-price"]', '100');
        await page.click('[data-testid="save-service-button"]');
        
        // Parent books consultation
        await authService.loginUser(parent);
        await page.goto('/app/consultation/search');
        await page.fill('[data-testid="search-input"]', `${browserName} Test Service`);
        await page.click('[data-testid="search-button"]');
        
        if (await page.locator('[data-testid="professional-card"]').isVisible()) {
          await page.click('[data-testid="book-consultation-button"]');
          
          // Test date picker compatibility
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          const tomorrowStr = tomorrow.toISOString().split('T')[0];
          
          await page.fill('[data-testid="consultation-date"]', tomorrowStr);
          await page.selectOption('[data-testid="time-slot"]', '10:00');
          await page.click('[data-testid="confirm-booking-button"]');
          
          await expect(page.locator('[data-testid="success-notification"]')).toContainText('Consultation booked successfully');
        }
      });

      test(`File upload functionality in ${browserName}`, async ({ page }) => {
        const professional = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(professional);
        await page.goto('/app/projects');
        await page.click('[data-testid="create-project-button"]');
        await page.fill('[data-testid="project-title"]', `${browserName} Upload Test`);
        await page.click('[data-testid="create-project-finish-button"]');
        
        const projectId = await page.locator('[data-testid="project-id"]').textContent();
        
        await page.goto(`/app/projects/${projectId}/documents`);
        await page.click('[data-testid="upload-document-button"]');
        
        // Test file upload compatibility
        const fileInput = page.locator('[data-testid="file-input"]');
        await fileInput.setInputFiles([{
          name: `test-${browserName}.pdf`,
          mimeType: 'application/pdf',
          buffer: Buffer.from(`Test PDF content for ${browserName}`)
        }]);
        
        await page.fill('[data-testid="document-title"]', `${browserName} Test Document`);
        await page.click('[data-testid="upload-document-confirm"]');
        
        await expect(page.locator('[data-testid="success-notification"]')).toContainText('Document uploaded successfully');
        await expect(page.locator(`[data-testid="document-${browserName} Test Document"]`)).toBeVisible();
      });

      test(`Digital signature functionality in ${browserName}`, async ({ page }) => {
        const professional = users.find(u => u.role === 'professional')!;
        const parent = users.find(u => u.role === 'parent')!;
        
        // Create and send contract using service
        const contractId = await testDataService.createTestContract(professional, parent);
        
        // Parent signs contract
        await authService.loginUser(parent);
        await page.goto('/app/contracts/pending');
        await page.click('[data-testid="review-contract-button"]');
        await page.click('[data-testid="sign-contract-button"]');
        
        // Test signature canvas in different browsers
        const signatureCanvas = page.locator('[data-testid="signature-canvas"]');
        await expect(signatureCanvas).toBeVisible();
        
        // Draw signature (testing touch/mouse events)
        await signatureCanvas.hover({ position: { x: 50, y: 50 } });
        await page.mouse.down();
        await signatureCanvas.hover({ position: { x: 150, y: 80 } });
        await page.mouse.up();
        
        await page.click('[data-testid="confirm-signature-button"]');
        await expect(page.locator('[data-testid="success-notification"]')).toContainText('Contract signed successfully');
      });

      test(`Form validation and error handling in ${browserName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'parent')!;
        
        await authService.loginUser(user);
        await page.goto('/app/consultation/search');
        
        // Test empty search
        await page.click('[data-testid="search-button"]');
        await expect(page.locator('[data-testid="search-error"]')).toContainText('Please enter search criteria');
        
        // Test invalid booking data
        await page.fill('[data-testid="search-input"]', 'test service');
        await page.click('[data-testid="search-button"]');
        
        if (await page.locator('[data-testid="professional-card"]').isVisible()) {
          await page.click('[data-testid="book-consultation-button"]');
          
          // Try to book with past date
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          
          await page.fill('[data-testid="consultation-date"]', yesterdayStr);
          await page.click('[data-testid="confirm-booking-button"]');
          
          await expect(page.locator('[data-testid="error-notification"]')).toContainText('Cannot book consultation in the past');
        }
      });

      test(`Browser-specific feature compatibility in ${browserName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/dashboard');
        
        // Test local storage functionality
        await page.evaluate(() => {
          localStorage.setItem('test-key', 'test-value');
        });
        
        const storedValue = await page.evaluate(() => {
          return localStorage.getItem('test-key');
        });
        expect(storedValue).toBe('test-value');
        
        // Test session storage
        await page.evaluate(() => {
          sessionStorage.setItem('session-test', 'session-value');
        });
        
        const sessionValue = await page.evaluate(() => {
          return sessionStorage.getItem('session-test');
        });
        expect(sessionValue).toBe('session-value');
        
        // Test WebRTC capabilities (for video consultations)
        const webrtcSupported = await page.evaluate(() => {
          return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
        });
        
        // Log browser-specific WebRTC support for debugging
        console.log(`${browserName} WebRTC support:`, webrtcSupported);
      });

      test(`Cookie and session management in ${browserName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        // Login and verify session
        await authService.loginUser(user);
        await page.goto('/app/dashboard');
        
        // Check if authentication cookie is set
        const cookies = await page.context().cookies();
        const authCookie = cookies.find(cookie => cookie.name.includes('auth') || cookie.name.includes('session'));
        expect(authCookie).toBeTruthy();
        
        // Navigate away and back to verify session persistence
        await page.goto('/app/consultation/services');
        await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
        
        // Test session expiry handling
        await page.context().clearCookies();
        await page.goto('/app/dashboard');
        
        // Should redirect to login or show session expired message
        await expect(page).toHaveURL(/\/auth/);
      });
    });
  });

  test('Browser-specific performance benchmarks', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    
    // Test page load performance across browsers
    const performanceEntries = await page.evaluate(() => {
      return JSON.stringify(performance.getEntriesByType('navigation'));
    });
    
    const navigation = JSON.parse(performanceEntries)[0];
    
    // Dashboard should load within 3 seconds
    const loadTime = navigation.loadEventEnd - navigation.fetchStart;
    expect(loadTime).toBeLessThan(3000);
    
    // Test JavaScript execution performance
    const jsExecutionTime = await page.evaluate(() => {
      const start = performance.now();
      
      // Simulate heavy computation
      let result = 0;
      for (let i = 0; i < 100000; i++) {
        result += Math.random();
      }
      
      return performance.now() - start;
    });
    
    // JavaScript execution should be reasonably fast
    expect(jsExecutionTime).toBeLessThan(100);
  });

  test('Browser feature detection and graceful degradation', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    await page.goto('/app/dashboard');
    
    // Test feature detection
    const browserFeatures = await page.evaluate(() => {
      return {
        webgl: !!(window.WebGLRenderingContext),
        websockets: !!(window.WebSocket),
        geolocation: !!(navigator.geolocation),
        canvas: !!(document.createElement('canvas').getContext),
        svg: !!(document.createElementNS && document.createElementNS('http://www.w3.org/2000/svg', 'svg').createSVGRect),
        webworkers: !!(window.Worker),
        applicationCache: !!(window.applicationCache),
        historyApi: !!(window.history && window.history.pushState),
        dragAndDrop: 'draggable' in document.createElement('span'),
        fileApi: !!(window.File && window.FileReader && window.FileList && window.Blob)
      };
    });
    
    // Log feature support for debugging
    console.log('Browser feature support:', browserFeatures);
    
    // Essential features should be supported
    expect(browserFeatures.canvas).toBe(true);
    expect(browserFeatures.fileApi).toBe(true);
    expect(browserFeatures.historyApi).toBe(true);
  });
});