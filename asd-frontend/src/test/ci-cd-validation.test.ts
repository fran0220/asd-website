import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('CI/CD Configuration Validation', () => {
  const rootPath = path.join(__dirname, '..', '..', '..');

  describe('Package.json Scripts Validation', () => {
    it('should have all required test scripts in root package.json', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      expect(fs.existsSync(packageJsonPath)).toBe(true);

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const scripts = packageJson.scripts;

      // Core test scripts
      expect(scripts).toHaveProperty('test');
      expect(scripts).toHaveProperty('test:frontend');
      expect(scripts).toHaveProperty('test:backend');
      expect(scripts).toHaveProperty('test:e2e');
      expect(scripts).toHaveProperty('test:unit');
      expect(scripts).toHaveProperty('test:integration');
      expect(scripts).toHaveProperty('test:all');
      expect(scripts).toHaveProperty('test:ci');

      // Build and development scripts
      expect(scripts).toHaveProperty('build');
      expect(scripts).toHaveProperty('build:frontend');
      expect(scripts).toHaveProperty('build:backend');
      expect(scripts).toHaveProperty('dev');
      expect(scripts).toHaveProperty('lint');
    });

    it('should have proper CI script execution order', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const ciScript = packageJson.scripts['test:ci'];
      
      expect(ciScript).toBeDefined();
      expect(ciScript).toContain('npm run test:unit');
      expect(ciScript).toContain('npm run test:integration');
      expect(ciScript).toContain('npm run lint');
      expect(ciScript).toContain('npm run build');
    });

    it('should have parallel execution capabilities', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      expect(packageJson.devDependencies).toHaveProperty('concurrently');
      expect(packageJson.scripts['test:parallel']).toContain('concurrently');
      expect(packageJson.scripts['dev']).toContain('concurrently');
    });

    it('should have database management scripts', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const scripts = packageJson.scripts;

      expect(scripts).toHaveProperty('db:reset');
      expect(scripts).toHaveProperty('db:migrate');
      expect(scripts).toHaveProperty('db:seed');
    });
  });

  describe('GitHub Workflows Validation', () => {
    it('should have main CI workflow file', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      expect(fs.existsSync(ciPath)).toBe(true);

      const ciContent = fs.readFileSync(ciPath, 'utf8');
      expect(ciContent).toContain('name: CI/CD Pipeline');
      expect(ciContent).toContain('on:');
      expect(ciContent).toContain('push:');
      expect(ciContent).toContain('pull_request:');
    });

    it('should have environment setup workflow', () => {
      const envPath = path.join(rootPath, '.github', 'workflows', 'env-setup.yml');
      expect(fs.existsSync(envPath)).toBe(true);

      const envContent = fs.readFileSync(envPath, 'utf8');
      expect(envContent).toContain('name: Environment Setup');
      expect(envContent).toContain('workflow_call:');
    });

    it('should have proper CI job definitions', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      // Check for required jobs
      expect(ciContent).toContain('lint:');
      expect(ciContent).toContain('unit-tests:');
      expect(ciContent).toContain('integration-tests:');
      expect(ciContent).toContain('e2e-tests:');
      expect(ciContent).toContain('security-tests:');
      expect(ciContent).toContain('build-and-deploy:');
    });

    it('should have proper service dependencies', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain('postgres:');
      expect(ciContent).toContain('redis:');
      expect(ciContent).toContain('--health-cmd');
    });

    it('should have environment variables configured', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain('NODE_VERSION:');
      expect(ciContent).toContain('DATABASE_URL:');
      expect(ciContent).toContain('REDIS_URL:');
      expect(ciContent).toContain('NODE_ENV:');
    });

    it('should have matrix strategy for parallel testing', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain('strategy:');
      expect(ciContent).toContain('matrix:');
      expect(ciContent).toContain('component: [frontend, backend]');
    });
  });

  describe('Test Environment Configuration', () => {
    it('should have test environment file with proper isolation', () => {
      const testEnvPath = path.join(rootPath, 'asd-backend', '.env.test');
      expect(fs.existsSync(testEnvPath)).toBe(true);

      const envContent = fs.readFileSync(testEnvPath, 'utf8');
      
      expect(envContent).toContain('NODE_ENV=test');
      expect(envContent).toContain('asd_test');
      expect(envContent).toContain('REDIS_DB=1');
      expect(envContent).toContain('MOCK_EXTERNAL_SERVICES=true');
    });

    it('should have mocked services configuration', () => {
      const testEnvPath = path.join(rootPath, 'asd-backend', '.env.test');
      const envContent = fs.readFileSync(testEnvPath, 'utf8');
      
      expect(envContent).toContain('EMAIL_PROVIDER=mock');
      expect(envContent).toContain('OPENAI_API_KEY=test-key');
      expect(envContent).toContain('MEM0_ENABLED=false');
      expect(envContent).toContain('COPILOT_PERSISTENCE_ENABLED=false');
    });
  });

  describe('Test Execution Order Validation', () => {
    it('should validate proper test dependency chain', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      const testAllScript = packageJson.scripts['test:all'];
      expect(testAllScript).toBeDefined();
      
      const steps = testAllScript.split('&&').map(step => step.trim());
      expect(steps).toContain('npm run test:unit');
      expect(steps).toContain('npm run test:integration');
      expect(steps).toContain('npm run test:e2e');
      expect(steps).toContain('npm run test:security');
    });

    it('should have lint before build in CI pipeline', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const ciScript = packageJson.scripts['test:ci'];
      
      const steps = ciScript.split('&&').map(step => step.trim());
      const lintIndex = steps.findIndex(step => step.includes('lint'));
      const buildIndex = steps.findIndex(step => step.includes('build'));
      
      expect(lintIndex).toBeGreaterThan(-1);
      expect(buildIndex).toBeGreaterThan(-1);
      expect(lintIndex).toBeLessThan(buildIndex);
    });
  });

  describe('Error Handling and Reliability', () => {
    it('should have proper error handling in scripts', () => {
      const packageJsonPath = path.join(rootPath, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      // Some lint scripts should have error tolerance
      expect(packageJson.scripts['lint:fix:frontend']).toContain('|| true');
    });

    it('should have artifact upload on test failures', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain('if: always()');
      expect(ciContent).toContain('actions/upload-artifact@v4');
    });
  });

  describe('Performance Optimizations', () => {
    it('should use caching strategies', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain("cache: 'npm'");
    });

    it('should have conditional job execution', () => {
      const ciPath = path.join(rootPath, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain("if: github.ref == 'refs/heads/main'");
      expect(ciContent).toContain('needs:');
    });
  });
});