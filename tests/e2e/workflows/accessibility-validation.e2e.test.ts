import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Accessibility and Validation Testing', () => {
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

  test('Accessibility across browsers and devices', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    await page.goto('/app/dashboard');
    
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();
    
    // Test ARIA labels and roles
    const menuButton = page.locator('[data-testid="user-menu"]');
    const ariaLabel = await menuButton.getAttribute('aria-label');
    expect(ariaLabel).toBeTruthy();
    
    // Test screen reader compatibility
    const heading = page.locator('h1').first();
    const headingText = await heading.textContent();
    expect(headingText).toBeTruthy();
    
    // Test color contrast (basic check)
    const primaryButton = page.locator('[data-testid="primary-button"]').first();
    const buttonStyles = await primaryButton.evaluate(el => {
      const styles = window.getComputedStyle(el);
      return {
        backgroundColor: styles.backgroundColor,
        color: styles.color
      };
    });
    
    expect(buttonStyles.backgroundColor).toBeTruthy();
    expect(buttonStyles.color).toBeTruthy();
  });

  test('JavaScript compatibility and error handling', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    // Monitor console errors
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await authService.loginUser(user);
    await page.goto('/app/dashboard');
    
    // Navigate through different sections to test JS compatibility
    await page.goto('/app/consultation/services');
    await page.goto('/app/projects');
    await page.goto('/app/contracts/active');
    await page.goto('/app/profile');
    
    // Should have minimal or no console errors
    expect(consoleErrors.length).toBeLessThan(3);
    
    // Test error boundaries
    await page.evaluate(() => {
      // Simulate JavaScript error
      throw new Error('Test error for error boundary');
    });
    
    // Application should still be functional
    await expect(page.locator('[data-testid="error-boundary"]')).toBeVisible();
    await page.click('[data-testid="error-boundary-retry"]');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  });

  test('CSS compatibility and styling', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    await page.goto('/app/dashboard');
    
    // Test CSS Grid and Flexbox compatibility
    const dashboardGrid = page.locator('[data-testid="dashboard-grid"]');
    await expect(dashboardGrid).toBeVisible();
    
    const gridStyles = await dashboardGrid.evaluate(el => {
      const styles = window.getComputedStyle(el);
      return {
        display: styles.display,
        gridTemplateColumns: styles.gridTemplateColumns
      };
    });
    
    expect(gridStyles.display).toBe('grid');
    expect(gridStyles.gridTemplateColumns).toBeTruthy();
    
    // Test responsive breakpoints
    await page.setViewportSize({ width: 768, height: 1024 }); // Tablet
    await expect(page.locator('[data-testid="mobile-layout"]')).toBeVisible();
    
    await page.setViewportSize({ width: 320, height: 568 }); // Mobile
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();
    
    await page.setViewportSize({ width: 1920, height: 1080 }); // Desktop
    await expect(page.locator('[data-testid="desktop-sidebar"]')).toBeVisible();
  });

  test('Form validation performance', async ({ page }) => {
    const user = users.find(u => u.role === 'parent')!;
    
    await authService.loginUser(user);
    await page.goto('/app/profile');
    
    await page.click('[data-testid="edit-profile-button"]');
    
    // Test real-time validation performance
    const validationTests = [
      { field: '[data-testid="email-input"]', value: 'invalid-email', error: 'email-error' },
      { field: '[data-testid="phone-number"]', value: '123', error: 'phone-error' },
      { field: '[data-testid="first-name"]', value: '', error: 'name-error' }
    ];
    
    for (const test of validationTests) {
      const validationStartTime = Date.now();
      
      await page.fill(test.field, test.value);
      await page.click('[data-testid="save-profile-button"]');
      
      await expect(page.locator(`[data-testid="${test.error}"]`)).toBeVisible();
      
      const validationEndTime = Date.now();
      const validationTime = validationEndTime - validationStartTime;
      
      // Validation should be near-instantaneous
      expect(validationTime).toBeLessThan(200);
    }
  });

  test('Browser feature detection', async ({ page }) => {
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
        historyApi: !!(window.history && window.history.pushState),
        dragAndDrop: 'draggable' in document.createElement('span'),
        fileApi: !!(window.File && window.FileReader && window.FileList && window.Blob)
      };
    });
    
    // Essential features should be supported
    expect(browserFeatures.canvas).toBe(true);
    expect(browserFeatures.fileApi).toBe(true);
    expect(browserFeatures.historyApi).toBe(true);
  });

  test('Image and asset loading optimization', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    await page.goto('/app/dashboard');
    
    // Test image lazy loading
    const images = page.locator('img');
    const imageCount = await images.count();
    
    for (let i = 0; i < Math.min(imageCount, 5); i++) {
      const image = images.nth(i);
      
      // Check if image has loading attribute
      const loading = await image.getAttribute('loading');
      
      // Images below the fold should be lazy loaded
      const boundingBox = await image.boundingBox();
      if (boundingBox && boundingBox.y > 800) {
        expect(loading).toBe('lazy');
      }
    }
    
    // Test asset compression
    const resourceTimings = await page.evaluate(() => {
      return performance.getEntriesByType('resource').map(entry => ({
        name: entry.name,
        transferSize: (entry as any).transferSize,
        encodedBodySize: (entry as any).encodedBodySize
      }));
    });
    
    // Check that large assets are properly compressed
    const largeAssets = resourceTimings.filter(resource => 
      resource.transferSize > 100000 && // > 100KB
      (resource.name.includes('.js') || resource.name.includes('.css'))
    );
    
    for (const asset of largeAssets) {
      const compressionRatio = asset.transferSize / asset.encodedBodySize;
      expect(compressionRatio).toBeLessThan(0.8); // Should be compressed
    }
  });
});