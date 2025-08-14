import { describe, it, expect } from 'vitest';
import { defineConfig, devices } from '@playwright/test';
import playwrightConfig from '../../../playwright.config';

describe('Playwright Configuration', () => {
  it('should load configuration correctly', () => {
    expect(playwrightConfig).toBeDefined();
    expect(playwrightConfig.testDir).toBe('./tests/e2e');
    expect(playwrightConfig.fullyParallel).toBe(true);
    expect(playwrightConfig.timeout).toBe(60 * 1000);
  });

  it('should have correct reporter configuration', () => {
    expect(playwrightConfig.reporter).toHaveLength(3);
    expect(playwrightConfig.reporter).toEqual([
      ['html', { outputFolder: 'tests/e2e/reports' }],
      ['junit', { outputFile: 'tests/e2e/reports/results.xml' }],
      ['json', { outputFile: 'tests/e2e/reports/results.json' }]
    ]);
  });

  it('should have correct base configuration', () => {
    expect(playwrightConfig.use?.baseURL).toBe('http://localhost:5173');
    expect(playwrightConfig.use?.apiURL).toBe('http://localhost:3001');
    expect(playwrightConfig.use?.trace).toBe('on-first-retry');
    expect(playwrightConfig.use?.screenshot).toBe('only-on-failure');
    expect(playwrightConfig.use?.video).toBe('retain-on-failure');
  });

  it('should validate browser configurations are accessible', () => {
    expect(playwrightConfig.projects).toHaveLength(5);
    
    const browserNames = playwrightConfig.projects?.map(project => project.name);
    expect(browserNames).toContain('chromium');
    expect(browserNames).toContain('firefox');
    expect(browserNames).toContain('webkit');
    expect(browserNames).toContain('Mobile Chrome');
    expect(browserNames).toContain('Mobile Safari');
  });

  it('should have correct device configurations', () => {
    const chromiumProject = playwrightConfig.projects?.find(p => p.name === 'chromium');
    const firefoxProject = playwrightConfig.projects?.find(p => p.name === 'firefox');
    const webkitProject = playwrightConfig.projects?.find(p => p.name === 'webkit');
    const mobileChrome = playwrightConfig.projects?.find(p => p.name === 'Mobile Chrome');
    const mobileSafari = playwrightConfig.projects?.find(p => p.name === 'Mobile Safari');

    expect(chromiumProject?.use).toEqual(devices['Desktop Chrome']);
    expect(firefoxProject?.use).toEqual(devices['Desktop Firefox']);
    expect(webkitProject?.use).toEqual(devices['Desktop Safari']);
    expect(mobileChrome?.use).toEqual(devices['Pixel 7']);
    expect(mobileSafari?.use).toEqual(devices['iPhone 14']);
  });

  it('should have correct web server configuration', () => {
    expect(playwrightConfig.webServer).toHaveLength(2);
    
    const frontendServer = playwrightConfig.webServer?.[0];
    const backendServer = playwrightConfig.webServer?.[1];

    expect(frontendServer?.command).toBe('cd asd-frontend && npm run dev');
    expect(frontendServer?.url).toBe('http://localhost:5173');
    expect(frontendServer?.timeout).toBe(120 * 1000);

    expect(backendServer?.command).toBe('cd asd-backend && npm run dev');
    expect(backendServer?.url).toBe('http://localhost:3001/health');
    expect(backendServer?.timeout).toBe(120 * 1000);
  });

  it('should have correct output directory configuration', () => {
    expect(playwrightConfig.outputDir).toBe('tests/e2e/test-results/');
    expect(playwrightConfig.expect?.timeout).toBe(10 * 1000);
  });
});