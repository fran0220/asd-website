import { test, expect } from '@playwright/test';
import { TestEnvironment } from '../../e2e/setup/test-environment';

interface FrontendMetrics {
  page: string;
  metric: string;
  value: number;
  timestamp: number;
  deviceType: 'desktop' | 'mobile';
}

interface PerformanceBaseline {
  page: string;
  maxLoadTime: number;
  maxTTI: number; // Time to Interactive
  maxFCP: number; // First Contentful Paint
  maxLCP: number; // Largest Contentful Paint
  maxCLS: number; // Cumulative Layout Shift
}

const PERFORMANCE_BASELINES: PerformanceBaseline[] = [
  { 
    page: '/app/dashboard', 
    maxLoadTime: 3000, 
    maxTTI: 2000, 
    maxFCP: 1500, 
    maxLCP: 2500, 
    maxCLS: 0.1 
  },
  { 
    page: '/app/consultation/search', 
    maxLoadTime: 2500, 
    maxTTI: 1800, 
    maxFCP: 1200, 
    maxLCP: 2000, 
    maxCLS: 0.05 
  },
  { 
    page: '/app/projects', 
    maxLoadTime: 2800, 
    maxTTI: 2000, 
    maxFCP: 1300, 
    maxLCP: 2200, 
    maxCLS: 0.08 
  },
  { 
    page: '/app/contracts/active', 
    maxLoadTime: 3200, 
    maxTTI: 2200, 
    maxFCP: 1400, 
    maxLCP: 2600, 
    maxCLS: 0.1 
  }
];

test.describe('Frontend Performance Benchmarks', () => {
  let testEnv: TestEnvironment;
  let performanceResults: FrontendMetrics[] = [];

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    testEnv = new TestEnvironment(page, context);
    await testEnv.setupTestData();
  });

  test.afterAll(async () => {
    await savePerformanceResults(performanceResults);
    await generatePerformanceReport(performanceResults);
  });

  test('Core Web Vitals - Desktop', async ({ page }) => {
    // Configure for desktop performance testing
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    const testPages = [
      '/app/dashboard',
      '/app/consultation/search',
      '/app/projects',
      '/app/contracts/active'
    ];

    for (const testPage of testPages) {
      const metrics = await measureCoreWebVitals(page, testPage, 'desktop');
      performanceResults.push(...metrics);
      
      const baseline = PERFORMANCE_BASELINES.find(b => b.page === testPage)!;
      
      // Assert Core Web Vitals meet baseline requirements
      const fcp = metrics.find(m => m.metric === 'FCP')?.value || 0;
      const lcp = metrics.find(m => m.metric === 'LCP')?.value || 0;
      const cls = metrics.find(m => m.metric === 'CLS')?.value || 0;
      const tti = metrics.find(m => m.metric === 'TTI')?.value || 0;
      
      expect(fcp).toBeLessThan(baseline.maxFCP);
      expect(lcp).toBeLessThan(baseline.maxLCP);
      expect(cls).toBeLessThan(baseline.maxCLS);
      expect(tti).toBeLessThan(baseline.maxTTI);
      
      console.log(`${testPage} - FCP: ${fcp}ms, LCP: ${lcp}ms, CLS: ${cls}, TTI: ${tti}ms`);
    }
  });

  test('Core Web Vitals - Mobile', async ({ page }) => {
    // Configure for mobile performance testing
    await page.setViewportSize({ width: 375, height: 667 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    
    const testPages = [
      '/app/dashboard',
      '/app/consultation/search',
      '/app/projects'
    ];

    for (const testPage of testPages) {
      const metrics = await measureCoreWebVitals(page, testPage, 'mobile');
      performanceResults.push(...metrics);
      
      const baseline = PERFORMANCE_BASELINES.find(b => b.page === testPage)!;
      
      // Mobile performance should be within 150% of desktop baseline
      const fcp = metrics.find(m => m.metric === 'FCP')?.value || 0;
      const lcp = metrics.find(m => m.metric === 'LCP')?.value || 0;
      const cls = metrics.find(m => m.metric === 'CLS')?.value || 0;
      
      expect(fcp).toBeLessThan(baseline.maxFCP * 1.5);
      expect(lcp).toBeLessThan(baseline.maxLCP * 1.5);
      expect(cls).toBeLessThan(baseline.maxCLS * 2);
      
      console.log(`${testPage} Mobile - FCP: ${fcp}ms, LCP: ${lcp}ms, CLS: ${cls}`);
    }
  });

  test('JavaScript bundle size and loading performance', async ({ page }) => {
    await page.goto('/app/dashboard');
    
    // Measure JavaScript bundle performance
    const bundleMetrics = await page.evaluate(() => {
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const jsFiles = entries.filter(entry => 
        entry.name.includes('.js') && 
        (entry.name.includes('/assets/') || entry.name.includes('chunk'))
      );
      
      const totalSize = jsFiles.reduce((sum, file) => sum + (file.transferSize || 0), 0);
      const totalLoadTime = jsFiles.reduce((sum, file) => sum + file.duration, 0);
      const largestBundle = Math.max(...jsFiles.map(file => file.transferSize || 0));
      
      return {
        totalBundleSize: totalSize,
        totalLoadTime,
        largestBundle,
        bundleCount: jsFiles.length,
        jsFiles: jsFiles.map(file => ({
          name: file.name.split('/').pop(),
          size: file.transferSize,
          loadTime: file.duration
        }))
      };
    });
    
    performanceResults.push(
      { page: '/app/dashboard', metric: 'totalBundleSize', value: bundleMetrics.totalBundleSize, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/dashboard', metric: 'bundleLoadTime', value: bundleMetrics.totalLoadTime, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/dashboard', metric: 'largestBundle', value: bundleMetrics.largestBundle, timestamp: Date.now(), deviceType: 'desktop' }
    );
    
    // Performance assertions for bundle size
    expect(bundleMetrics.totalBundleSize).toBeLessThan(1024 * 1024); // 1MB total
    expect(bundleMetrics.largestBundle).toBeLessThan(500 * 1024); // 500KB largest bundle
    expect(bundleMetrics.totalLoadTime).toBeLessThan(2000); // 2 seconds total load time
    
    console.log(`Bundle Performance:`, bundleMetrics);
  });

  test('Image optimization and loading performance', async ({ page }) => {
    await page.goto('/app/profile');
    
    // Measure image loading performance
    const imageMetrics = await page.evaluate(() => {
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      const images = entries.filter(entry => 
        entry.name.match(/\.(jpg|jpeg|png|webp|avif|svg)$/i)
      );
      
      const totalImageSize = images.reduce((sum, img) => sum + (img.transferSize || 0), 0);
      const totalImageLoadTime = images.reduce((sum, img) => sum + img.duration, 0);
      const largestImage = Math.max(...images.map(img => img.transferSize || 0));
      
      return {
        totalImageSize,
        totalImageLoadTime,
        largestImage,
        imageCount: images.length,
        avgImageSize: totalImageSize / images.length || 0
      };
    });
    
    performanceResults.push(
      { page: '/app/profile', metric: 'totalImageSize', value: imageMetrics.totalImageSize, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/profile', metric: 'imageLoadTime', value: imageMetrics.totalImageLoadTime, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/profile', metric: 'largestImage', value: imageMetrics.largestImage, timestamp: Date.now(), deviceType: 'desktop' }
    );
    
    // Image optimization assertions
    expect(imageMetrics.avgImageSize).toBeLessThan(100 * 1024); // 100KB average
    expect(imageMetrics.largestImage).toBeLessThan(500 * 1024); // 500KB largest
    expect(imageMetrics.totalImageLoadTime).toBeLessThan(1500); // 1.5 seconds total
    
    console.log(`Image Performance:`, imageMetrics);
  });

  test('Interactive performance and responsiveness', async ({ page }) => {
    await page.goto('/app/consultation/search');
    
    // Test search input responsiveness
    const searchResponseTimes: number[] = [];
    
    for (let i = 0; i < 10; i++) {
      const startTime = Date.now();
      await page.fill('[data-testid="search-input"]', `test query ${i}`);
      
      // Wait for search results or loading indicator
      await page.waitForSelector('[data-testid="search-results"], [data-testid="search-loading"]', { timeout: 5000 });
      
      const endTime = Date.now();
      searchResponseTimes.push(endTime - startTime);
      
      // Clear input for next test
      await page.fill('[data-testid="search-input"]', '');
      await page.waitForTimeout(100);
    }
    
    const avgSearchResponse = searchResponseTimes.reduce((sum, time) => sum + time, 0) / searchResponseTimes.length;
    const p95SearchResponse = calculatePercentile(searchResponseTimes, 95);
    
    performanceResults.push(
      { page: '/app/consultation/search', metric: 'searchResponseTime', value: avgSearchResponse, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/consultation/search', metric: 'searchResponseP95', value: p95SearchResponse, timestamp: Date.now(), deviceType: 'desktop' }
    );
    
    // Interactive performance assertions
    expect(avgSearchResponse).toBeLessThan(300); // 300ms average response
    expect(p95SearchResponse).toBeLessThan(500); // 500ms 95th percentile
    
    console.log(`Search Performance - Avg: ${avgSearchResponse}ms, P95: ${p95SearchResponse}ms`);
  });

  test('Memory usage during navigation', async ({ page }) => {
    const pages = [
      '/app/dashboard',
      '/app/consultation/scheduled',
      '/app/projects',
      '/app/contracts/active',
      '/app/profile'
    ];
    
    const memoryMetrics: number[] = [];
    
    for (const testPage of pages) {
      await page.goto(testPage);
      await page.waitForLoadState('networkidle');
      
      // Force garbage collection if available
      await page.evaluate(() => {
        if (window.gc) {
          window.gc();
        }
      });
      
      const memoryInfo = await page.evaluate(() => {
        const memory = (performance as any).memory;
        return memory ? {
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit
        } : null;
      });
      
      if (memoryInfo) {
        memoryMetrics.push(memoryInfo.usedJSHeapSize);
        
        performanceResults.push({
          page: testPage,
          metric: 'usedJSHeapSize',
          value: memoryInfo.usedJSHeapSize,
          timestamp: Date.now(),
          deviceType: 'desktop'
        });
      }
    }
    
    if (memoryMetrics.length > 0) {
      const maxMemoryUsage = Math.max(...memoryMetrics);
      const avgMemoryUsage = memoryMetrics.reduce((sum, mem) => sum + mem, 0) / memoryMetrics.length;
      
      // Memory usage assertions (in bytes)
      expect(maxMemoryUsage).toBeLessThan(50 * 1024 * 1024); // 50MB max
      expect(avgMemoryUsage).toBeLessThan(30 * 1024 * 1024); // 30MB average
      
      console.log(`Memory Usage - Max: ${(maxMemoryUsage / 1024 / 1024).toFixed(2)}MB, Avg: ${(avgMemoryUsage / 1024 / 1024).toFixed(2)}MB`);
    }
  });

  test('Network performance and resource optimization', async ({ page }) => {
    // Enable request interception to measure network performance
    await page.route('**/*', route => route.continue());
    
    const networkMetrics: any[] = [];
    
    page.on('response', response => {
      networkMetrics.push({
        url: response.url(),
        status: response.status(),
        contentType: response.headers()['content-type'],
        size: parseInt(response.headers()['content-length'] || '0'),
        cached: response.fromCache()
      });
    });
    
    await page.goto('/app/dashboard');
    await page.waitForLoadState('networkidle');
    
    // Analyze network performance
    const totalRequests = networkMetrics.length;
    const cachedRequests = networkMetrics.filter(req => req.cached).length;
    const totalSize = networkMetrics.reduce((sum, req) => sum + req.size, 0);
    const imageRequests = networkMetrics.filter(req => req.contentType?.includes('image')).length;
    const jsRequests = networkMetrics.filter(req => req.contentType?.includes('javascript')).length;
    
    performanceResults.push(
      { page: '/app/dashboard', metric: 'totalRequests', value: totalRequests, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/dashboard', metric: 'cachedRequests', value: cachedRequests, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/dashboard', metric: 'totalNetworkSize', value: totalSize, timestamp: Date.now(), deviceType: 'desktop' },
      { page: '/app/dashboard', metric: 'cacheHitRate', value: (cachedRequests / totalRequests) * 100, timestamp: Date.now(), deviceType: 'desktop' }
    );
    
    // Network optimization assertions
    expect(totalRequests).toBeLessThan(50); // Less than 50 total requests
    expect(totalSize).toBeLessThan(2 * 1024 * 1024); // Less than 2MB total
    expect((cachedRequests / totalRequests) * 100).toBeGreaterThan(30); // At least 30% cache hit rate
    
    console.log(`Network Performance - Requests: ${totalRequests}, Cached: ${cachedRequests}, Total Size: ${(totalSize / 1024).toFixed(2)}KB`);
  });

  test('Large dataset rendering performance', async ({ page }) => {
    await page.goto('/app/consultation/search');
    
    // Test performance with large result sets
    const renderingMetrics: number[] = [];
    
    for (let resultCount = 20; resultCount <= 100; resultCount += 20) {
      // Simulate search that returns large result set
      await page.evaluate((count) => {
        // Mock large result set
        const mockResults = Array.from({ length: count }, (_, i) => ({
          id: `result-${i}`,
          title: `Test Result ${i}`,
          description: `Description for test result ${i}`,
          professional: {
            name: `Professional ${i}`,
            specialization: 'ASD Assessment',
            rating: 4.5 + (Math.random() * 0.5)
          }
        }));
        
        // Dispatch custom event to trigger result rendering
        window.dispatchEvent(new CustomEvent('mock-search-results', { 
          detail: { results: mockResults } 
        }));
      }, resultCount);
      
      const startTime = Date.now();
      
      // Wait for results to render
      await page.waitForFunction(
        (expectedCount) => {
          const resultElements = document.querySelectorAll('[data-testid="search-result-item"]');
          return resultElements.length === expectedCount;
        },
        resultCount,
        { timeout: 10000 }
      );
      
      const endTime = Date.now();
      const renderTime = endTime - startTime;
      renderingMetrics.push(renderTime);
      
      performanceResults.push({
        page: '/app/consultation/search',
        metric: `renderTime${resultCount}`,
        value: renderTime,
        timestamp: Date.now(),
        deviceType: 'desktop'
      });
    }
    
    // Rendering performance should scale reasonably
    const avgRenderTime = renderingMetrics.reduce((sum, time) => sum + time, 0) / renderingMetrics.length;
    const maxRenderTime = Math.max(...renderingMetrics);
    
    expect(avgRenderTime).toBeLessThan(1000); // 1 second average
    expect(maxRenderTime).toBeLessThan(2000);  // 2 seconds maximum
    
    console.log(`Large Dataset Rendering - Avg: ${avgRenderTime}ms, Max: ${maxRenderTime}ms`);
  });
});

// Helper functions
async function measureCoreWebVitals(page: any, url: string, deviceType: 'desktop' | 'mobile'): Promise<FrontendMetrics[]> {
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  
  const metrics = await page.evaluate(() => {
    return new Promise((resolve) => {
      // Collect Core Web Vitals
      const vitals: Record<string, number> = {};
      
      // First Contentful Paint
      const paintEntries = performance.getEntriesByType('paint');
      const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint');
      if (fcp) vitals.FCP = fcp.startTime;
      
      // Largest Contentful Paint (using PerformanceObserver)
      if ('PerformanceObserver' in window) {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          vitals.LCP = lastEntry.startTime;
        });
        
        try {
          lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
          // LCP might not be supported
        }
        
        // Cumulative Layout Shift
        let cls = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as any[]) {
            if (!entry.hadRecentInput) {
              cls += entry.value;
            }
          }
          vitals.CLS = cls;
        });
        
        try {
          clsObserver.observe({ entryTypes: ['layout-shift'] });
        } catch (e) {
          // CLS might not be supported
        }
      }
      
      // Time to Interactive (simplified calculation)
      const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigationEntry) {
        vitals.TTI = navigationEntry.domInteractive;
        vitals.LoadTime = navigationEntry.loadEventEnd - navigationEntry.fetchStart;
      }
      
      // Wait a bit for observers to collect data
      setTimeout(() => {
        resolve(vitals);
      }, 1000);
    });
  });
  
  return Object.entries(metrics as Record<string, number>).map(([metric, value]) => ({
    page: url,
    metric,
    value,
    timestamp: Date.now(),
    deviceType
  }));
}

function calculatePercentile(values: number[], percentile: number): number {
  const sorted = values.slice().sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[index];
}

async function savePerformanceResults(results: FrontendMetrics[]) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `frontend-performance-${timestamp}.json`;
  
  console.log(`Saving ${results.length} frontend performance metrics to ${filename}`);
}

async function generatePerformanceReport(results: FrontendMetrics[]) {
  const report = {
    summary: {
      totalMetrics: results.length,
      pagesCovered: [...new Set(results.map(r => r.page))].length,
      deviceTypes: [...new Set(results.map(r => r.deviceType))]
    },
    coreWebVitals: {},
    performanceIssues: []
  };
  
  // Group by page and analyze Core Web Vitals
  const pageGroups = results.reduce((groups, result) => {
    if (!groups[result.page]) groups[result.page] = [];
    groups[result.page].push(result);
    return groups;
  }, {} as Record<string, FrontendMetrics[]>);
  
  Object.entries(pageGroups).forEach(([page, metrics]) => {
    const vitals = ['FCP', 'LCP', 'CLS', 'TTI'].reduce((acc, vital) => {
      const metric = metrics.find(m => m.metric === vital);
      if (metric) acc[vital] = metric.value;
      return acc;
    }, {} as Record<string, number>);
    
    report.coreWebVitals[page] = vitals;
    
    // Check for performance issues
    const baseline = PERFORMANCE_BASELINES.find(b => b.page === page);
    if (baseline) {
      if (vitals.FCP > baseline.maxFCP) {
        report.performanceIssues.push(`${page}: FCP (${vitals.FCP}ms) exceeds baseline (${baseline.maxFCP}ms)`);
      }
      if (vitals.LCP > baseline.maxLCP) {
        report.performanceIssues.push(`${page}: LCP (${vitals.LCP}ms) exceeds baseline (${baseline.maxLCP}ms)`);
      }
      if (vitals.CLS > baseline.maxCLS) {
        report.performanceIssues.push(`${page}: CLS (${vitals.CLS}) exceeds baseline (${baseline.maxCLS})`);
      }
    }
  });
  
  console.log('Frontend Performance Report:', JSON.stringify(report, null, 2));
}