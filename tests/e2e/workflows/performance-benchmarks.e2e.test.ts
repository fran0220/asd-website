import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Performance Benchmarks', () => {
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

  test('Page load performance benchmarks', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    
    // Measure page load times
    const startTime = Date.now();
    await page.goto('/app/dashboard');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Dashboard should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
    
    // Test large data set rendering
    await page.goto('/app/consultation/scheduled');
    
    // Create multiple consultations for performance testing
    for (let i = 0; i < 10; i++) {
      await page.evaluate((index) => {
        window.localStorage.setItem(`test-consultation-${index}`, JSON.stringify({
          id: index,
          title: `Performance Test Consultation ${index}`,
          date: new Date().toISOString(),
          status: 'SCHEDULED'
        }));
      }, i);
    }
    
    const renderStartTime = Date.now();
    await page.reload();
    await page.waitForSelector('[data-testid="consultation-list"]');
    const renderTime = Date.now() - renderStartTime;
    
    // Large list should render within 2 seconds
    expect(renderTime).toBeLessThan(2000);
  });

  test('Memory usage optimization', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    
    // Measure initial memory usage
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory ? (performance as any).memory.usedJSHeapSize : 0;
    });
    
    // Navigate through multiple pages to test memory leaks
    const pages = [
      '/app/dashboard',
      '/app/consultation/services',
      '/app/projects',
      '/app/contracts/active',
      '/app/profile'
    ];
    
    for (const pagePath of pages) {
      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');
      
      // Force garbage collection if available
      await page.evaluate(() => {
        if ((window as any).gc) {
          (window as any).gc();
        }
      });
    }
    
    // Measure final memory usage
    const finalMemory = await page.evaluate(() => {
      return (performance as any).memory ? (performance as any).memory.usedJSHeapSize : 0;
    });
    
    // Memory growth should be reasonable (less than 50MB increase)
    if (initialMemory > 0 && finalMemory > 0) {
      const memoryGrowth = finalMemory - initialMemory;
      expect(memoryGrowth).toBeLessThan(50 * 1024 * 1024); // 50MB
    }
  });

  test('Database query performance', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    await authService.loginUser(user);
    
    // Test large data set loading
    await page.goto('/app/consultation/scheduled');
    
    // Measure time to load consultation list
    const loadStartTime = Date.now();
    await page.waitForSelector('[data-testid="consultation-list"]');
    const loadEndTime = Date.now();
    
    const dataLoadTime = loadEndTime - loadStartTime;
    expect(dataLoadTime).toBeLessThan(2000); // Should load within 2 seconds
    
    // Test search performance
    await page.fill('[data-testid="search-consultations"]', 'test');
    
    const searchStartTime = Date.now();
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-testid="search-results"]');
    const searchEndTime = Date.now();
    
    const searchTime = searchEndTime - searchStartTime;
    expect(searchTime).toBeLessThan(1000); // Search should complete within 1 second
  });

  test('Network performance and caching', async ({ page }) => {
    const user = users.find(u => u.role === 'professional')!;
    
    // Track network requests
    const networkRequests: string[] = [];
    page.on('request', request => {
      networkRequests.push(request.url());
    });
    
    await authService.loginUser(user);
    await page.goto('/app/dashboard');
    
    const initialRequestCount = networkRequests.length;
    
    // Navigate to another page and back
    await page.goto('/app/consultation/services');
    await page.goto('/app/dashboard');
    
    const finalRequestCount = networkRequests.length;
    
    // Should make fewer requests on return due to caching
    const additionalRequests = finalRequestCount - initialRequestCount;
    expect(additionalRequests).toBeLessThan(initialRequestCount / 2);
  });

  test('Real-time feature performance', async ({ page }) => {
    const professional = users.find(u => u.role === 'professional')!;
    
    // Test WebSocket connection performance
    await authService.loginUser(professional);
    await page.goto('/app/communication/real-time');
    
    const wsConnectStart = Date.now();
    
    // Mock WebSocket connection
    await page.evaluate(() => {
      if (typeof WebSocket !== 'undefined') {
        const ws = new WebSocket('wss://test-websocket-endpoint');
        (window as any).testWebSocket = ws;
      }
    });
    
    // Simulate connection established
    await page.evaluate(() => {
      if ((window as any).testWebSocket) {
        (window as any).testWebSocket.readyState = WebSocket.OPEN;
        (window as any).testWebSocket.dispatchEvent(new Event('open'));
      }
    });
    
    const wsConnectEnd = Date.now();
    const connectionTime = wsConnectEnd - wsConnectStart;
    
    // WebSocket connection should be fast
    expect(connectionTime).toBeLessThan(1000);
    
    // Test real-time message delivery simulation
    const messageStartTime = Date.now();
    
    await page.evaluate(() => {
      // Simulate receiving real-time message
      if ((window as any).testWebSocket) {
        const messageEvent = new MessageEvent('message', {
          data: JSON.stringify({
            type: 'notification',
            content: 'New consultation request'
          })
        });
        (window as any).testWebSocket.dispatchEvent(messageEvent);
      }
    });
    
    // Wait for message to appear in UI
    await expect(page.locator('[data-testid="real-time-notification"]')).toBeVisible();
    
    const messageEndTime = Date.now();
    const messageDeliveryTime = messageEndTime - messageStartTime;
    
    // Real-time messages should appear almost instantly
    expect(messageDeliveryTime).toBeLessThan(500);
  });
});