import { describe, it, expect } from 'vitest';

describe('Playwright Configuration Validation', () => {
  it('should validate configuration structure exists', async () => {
    // Import the config dynamically to avoid conflicts
    const configPath = '../../../../playwright.config';
    const config = await import(configPath);
    
    expect(config.default).toBeDefined();
    expect(typeof config.default).toBe('object');
  });

  it('should have required configuration properties', async () => {
    const config = await import('../../../../playwright.config');
    const playwrightConfig = config.default;
    
    expect(playwrightConfig.testDir).toBe('./tests/e2e');
    expect(playwrightConfig.fullyParallel).toBe(true);
    expect(playwrightConfig.timeout).toBe(60 * 1000);
  });

  it('should have correct reporter setup', async () => {
    const config = await import('../../../../playwright.config');
    const playwrightConfig = config.default;
    
    expect(Array.isArray(playwrightConfig.reporter)).toBe(true);
    expect(playwrightConfig.reporter).toHaveLength(3);
  });

  it('should have browser projects configured', async () => {
    const config = await import('../../../../playwright.config');
    const playwrightConfig = config.default;
    
    expect(Array.isArray(playwrightConfig.projects)).toBe(true);
    expect(playwrightConfig.projects).toHaveLength(5);
    
    const projectNames = playwrightConfig.projects.map((p: any) => p.name);
    expect(projectNames).toContain('chromium');
    expect(projectNames).toContain('firefox');
    expect(projectNames).toContain('webkit');
    expect(projectNames).toContain('Mobile Chrome');
    expect(projectNames).toContain('Mobile Safari');
  });

  it('should have webServer configuration', async () => {
    const config = await import('../../../../playwright.config');
    const playwrightConfig = config.default;
    
    expect(Array.isArray(playwrightConfig.webServer)).toBe(true);
    expect(playwrightConfig.webServer).toHaveLength(2);
    
    const frontendServer = playwrightConfig.webServer[0];
    const backendServer = playwrightConfig.webServer[1];
    
    expect(frontendServer.url).toBe('http://localhost:5173');
    expect(backendServer.url).toBe('http://localhost:3001/health');
  });

  it('should have base URL configuration', async () => {
    const config = await import('../../../../playwright.config');
    const playwrightConfig = config.default;
    
    expect(playwrightConfig.use?.baseURL).toBe('http://localhost:5173');
    expect(playwrightConfig.use?.apiURL).toBe('http://localhost:3001');
  });
});