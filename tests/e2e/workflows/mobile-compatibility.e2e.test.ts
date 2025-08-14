import { test, expect, devices } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Mobile Device Compatibility', () => {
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

  // Mobile compatibility tests
  ['Pixel 7', 'iPhone 14'].forEach(deviceName => {
    test.describe(`${deviceName} mobile compatibility`, () => {
      test.use({ ...devices[deviceName] });

      test(`Mobile navigation and responsive design on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/dashboard');
        
        // Test mobile menu
        await page.click('[data-testid="mobile-menu-button"]');
        await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();
        
        // Navigate to different sections
        await page.click('[data-testid="mobile-menu-consultations"]');
        await expect(page).toHaveURL('/app/consultation/scheduled');
        
        await page.click('[data-testid="mobile-menu-button"]');
        await page.click('[data-testid="mobile-menu-projects"]');
        await expect(page).toHaveURL('/app/projects');
        
        // Test touch interactions
        await page.goto('/app/consultation/services');
        await page.tap('[data-testid="create-service-button"]');
        await expect(page.locator('[data-testid="service-form"]')).toBeVisible();
      });

      test(`Mobile form interactions on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'parent')!;
        
        await authService.loginUser(user);
        await page.goto('/app/consultation/search');
        
        // Test mobile keyboard interaction
        await page.fill('[data-testid="search-input"]', 'test service');
        await page.click('[data-testid="search-button"]');
        
        // Test mobile date picker
        if (await page.locator('[data-testid="professional-card"]').isVisible()) {
          await page.click('[data-testid="book-consultation-button"]');
          
          // Mobile date input
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          await page.fill('[data-testid="consultation-date"]', tomorrow.toISOString().split('T')[0]);
          
          // Test mobile select dropdown
          await page.selectOption('[data-testid="time-slot"]', '14:00');
          
          await page.click('[data-testid="confirm-booking-button"]');
        }
      });

      test(`Mobile file upload on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/projects');
        await page.tap('[data-testid="create-project-button"]');
        await page.fill('[data-testid="project-title"]', `Mobile Test ${deviceName}`);
        await page.tap('[data-testid="create-project-finish-button"]');
        
        const projectId = await page.locator('[data-testid="project-id"]').textContent();
        
        await page.goto(`/app/projects/${projectId}/documents`);
        await page.tap('[data-testid="upload-document-button"]');
        
        // Test mobile file selection
        const fileInput = page.locator('[data-testid="file-input"]');
        await fileInput.setInputFiles([{
          name: `mobile-test-${deviceName.replace(' ', '-')}.jpg`,
          mimeType: 'image/jpeg',
          buffer: Buffer.from('Mock image content')
        }]);
        
        await page.fill('[data-testid="document-title"]', `Mobile Upload ${deviceName}`);
        await page.tap('[data-testid="upload-document-confirm"]');
        
        await expect(page.locator('[data-testid="success-notification"]')).toContainText('Document uploaded successfully');
      });

      test(`Mobile signature functionality on ${deviceName}`, async ({ page }) => {
        const professional = users.find(u => u.role === 'professional')!;
        const parent = users.find(u => u.role === 'parent')!;
        
        // Create contract using service
        const contractId = await testDataService.createTestContract(professional, parent);
        
        // Parent signs contract on mobile
        await authService.loginUser(parent);
        await page.goto('/app/contracts/pending');
        await page.tap('[data-testid="review-contract-button"]');
        await page.tap('[data-testid="sign-contract-button"]');
        
        // Test mobile signature canvas
        const signatureCanvas = page.locator('[data-testid="signature-canvas"]');
        await expect(signatureCanvas).toBeVisible();
        
        // Test touch signature drawing
        await signatureCanvas.tap({ position: { x: 50, y: 50 } });
        
        // Draw signature with touch
        await page.touchscreen.tap(100, 100);
        await page.touchscreen.tap(150, 80);
        await page.touchscreen.tap(200, 120);
        
        await page.tap('[data-testid="confirm-signature-button"]');
        await expect(page.locator('[data-testid="success-notification"]')).toContainText('Contract signed successfully');
      });

      test(`Mobile scrolling and navigation on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/consultation/scheduled');
        
        // Test vertical scrolling
        await page.evaluate(() => {
          window.scrollTo(0, 500);
        });
        
        const scrollPosition = await page.evaluate(() => window.pageYOffset);
        expect(scrollPosition).toBeGreaterThan(400);
        
        // Test horizontal swipe gestures (if applicable)
        if (await page.locator('[data-testid="swipeable-container"]').isVisible()) {
          const container = page.locator('[data-testid="swipeable-container"]');
          const box = await container.boundingBox();
          
          if (box) {
            // Simulate swipe left
            await page.touchscreen.tap(box.x + box.width - 50, box.y + box.height / 2);
            await page.touchscreen.tap(box.x + 50, box.y + box.height / 2);
          }
        }
      });

      test(`Mobile keyboard and input handling on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'parent')!;
        
        await authService.loginUser(user);
        await page.goto('/app/profile');
        
        // Test different input types on mobile
        await page.tap('[data-testid="edit-profile-button"]');
        
        // Test text input
        await page.fill('[data-testid="first-name"]', 'Mobile Test User');
        
        // Test email input
        await page.fill('[data-testid="email-input"]', 'mobile@test.com');
        
        // Test phone number input
        await page.fill('[data-testid="phone-number"]', '+1-555-123-4567');
        
        // Test date input on mobile
        await page.fill('[data-testid="birth-date"]', '1990-01-01');
        
        // Test textarea
        await page.fill('[data-testid="bio-textarea"]', 'This is a test bio for mobile input testing.');
        
        await page.tap('[data-testid="save-profile-button"]');
        await expect(page.locator('[data-testid="success-notification"]')).toBeVisible();
      });

      test(`Mobile accessibility features on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/dashboard');
        
        // Test focus management for mobile accessibility
        await page.keyboard.press('Tab');
        const focusedElement = await page.locator(':focus').first();
        await expect(focusedElement).toBeVisible();
        
        // Test ARIA labels for mobile screen readers
        const menuButton = page.locator('[data-testid="mobile-menu-button"]');
        const ariaLabel = await menuButton.getAttribute('aria-label');
        expect(ariaLabel).toBeTruthy();
        
        // Test touch target sizes (minimum 44px as per accessibility guidelines)
        const buttonBox = await menuButton.boundingBox();
        if (buttonBox) {
          expect(buttonBox.width).toBeGreaterThanOrEqual(44);
          expect(buttonBox.height).toBeGreaterThanOrEqual(44);
        }
      });

      test(`Mobile performance optimization on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        
        // Test mobile page load performance
        const startTime = Date.now();
        await page.goto('/app/dashboard');
        await page.waitForLoadState('networkidle');
        const loadTime = Date.now() - startTime;
        
        // Mobile should load within 4 seconds (slightly more lenient than desktop)
        expect(loadTime).toBeLessThan(4000);
        
        // Test image lazy loading
        await page.goto('/app/projects');
        const images = page.locator('img[data-testid*="project-image"]');
        const imageCount = await images.count();
        
        if (imageCount > 0) {
          // Check if images have lazy loading attributes
          for (let i = 0; i < Math.min(imageCount, 3); i++) {
            const loading = await images.nth(i).getAttribute('loading');
            expect(loading).toBe('lazy');
          }
        }
      });

      test(`Mobile offline handling on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/dashboard');
        
        // Simulate network offline
        await page.context().setOffline(true);
        
        // Try to navigate to another page
        await page.tap('[data-testid="mobile-menu-button"]');
        await page.tap('[data-testid="mobile-menu-projects"]');
        
        // Should show offline message or cached content
        await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible({ timeout: 5000 });
        
        // Restore network
        await page.context().setOffline(false);
        
        // Should automatically reconnect
        await expect(page.locator('[data-testid="online-indicator"]')).toBeVisible({ timeout: 10000 });
      });

      test(`Mobile responsive breakpoints on ${deviceName}`, async ({ page }) => {
        const user = users.find(u => u.role === 'professional')!;
        
        await authService.loginUser(user);
        await page.goto('/app/dashboard');
        
        // Test mobile-specific layout elements
        await expect(page.locator('[data-testid="mobile-layout"]')).toBeVisible();
        await expect(page.locator('[data-testid="desktop-sidebar"]')).not.toBeVisible();
        
        // Test responsive grid adjustments
        const gridContainer = page.locator('[data-testid="dashboard-grid"]');
        if (await gridContainer.isVisible()) {
          const gridStyles = await gridContainer.evaluate(el => {
            const styles = window.getComputedStyle(el);
            return {
              gridTemplateColumns: styles.gridTemplateColumns,
              gap: styles.gap
            };
          });
          
          // Mobile should have single or double column layout
          const columnCount = gridStyles.gridTemplateColumns.split(' ').length;
          expect(columnCount).toBeLessThanOrEqual(2);
        }
      });
    });
  });

});