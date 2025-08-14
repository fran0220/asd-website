import { describe, it, expect, beforeEach } from 'vitest';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

describe('CI/CD Script Validation', () => {
  const rootPath = path.join(__dirname, '..', '..', '..');
  
  beforeEach(() => {
    // Ensure we're in the right directory
    process.chdir(rootPath);
  });

  describe('Package.json Scripts', () => {
    it('should have all required test scripts', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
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

      // Build and lint scripts
      expect(scripts).toHaveProperty('build');
      expect(scripts).toHaveProperty('build:frontend');
      expect(scripts).toHaveProperty('build:backend');
      expect(scripts).toHaveProperty('lint');
      expect(scripts).toHaveProperty('lint:frontend');
      expect(scripts).toHaveProperty('lint:backend');

      // Development scripts
      expect(scripts).toHaveProperty('dev');
      expect(scripts).toHaveProperty('dev:frontend');
      expect(scripts).toHaveProperty('dev:backend');
    });

    it('should have proper script syntax', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const scripts = packageJson.scripts;

      // Check that scripts use proper command chaining
      expect(scripts['test:ci']).toContain('&&');
      expect(scripts['test:all']).toContain('&&');
      expect(scripts['build']).toContain('&&');
      expect(scripts['lint']).toContain('&&');

      // Check for proper directory navigation
      expect(scripts['test:frontend']).toContain('cd asd-frontend');
      expect(scripts['test:backend']).toContain('cd asd-backend');
      expect(scripts['build:frontend']).toContain('cd asd-frontend');
      expect(scripts['build:backend']).toContain('cd asd-backend');
    });

    it('should have parallel execution scripts', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const scripts = packageJson.scripts;

      expect(scripts).toHaveProperty('test:parallel');
      expect(scripts['test:parallel']).toContain('concurrently');
      expect(scripts['dev']).toContain('concurrently');
    });

    it('should have database management scripts', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const scripts = packageJson.scripts;

      expect(scripts).toHaveProperty('db:reset');
      expect(scripts).toHaveProperty('db:migrate');
      expect(scripts).toHaveProperty('db:seed');
    });
  });

  describe('GitHub Workflows', () => {
    it('should have main CI workflow file', () => {
      const ciPath = '.github/workflows/ci.yml';
      expect(fs.existsSync(ciPath)).toBe(true);

      const ciContent = fs.readFileSync(ciPath, 'utf8');
      expect(ciContent).toContain('name: CI/CD Pipeline');
      expect(ciContent).toContain('on:');
      expect(ciContent).toContain('push:');
      expect(ciContent).toContain('pull_request:');
    });

    it('should have environment setup workflow', () => {
      const envPath = '.github/workflows/env-setup.yml';
      expect(fs.existsSync(envPath)).toBe(true);

      const envContent = fs.readFileSync(envPath, 'utf8');
      expect(envContent).toContain('name: Environment Setup');
      expect(envContent).toContain('workflow_call:');
    });

    it('should have proper CI job structure', () => {
      const ciPath = '.github/workflows/ci.yml';
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      // Check for required jobs
      expect(ciContent).toContain('lint:');
      expect(ciContent).toContain('unit-tests:');
      expect(ciContent).toContain('integration-tests:');
      expect(ciContent).toContain('e2e-tests:');
      expect(ciContent).toContain('security-tests:');
      expect(ciContent).toContain('build-and-deploy:');

      // Check for required services
      expect(ciContent).toContain('postgres:');
      expect(ciContent).toContain('redis:');

      // Check for proper environment variables
      expect(ciContent).toContain('NODE_VERSION:');
      expect(ciContent).toContain('DATABASE_URL:');
      expect(ciContent).toContain('REDIS_URL:');
    });

    it('should have proper matrix strategy for parallel testing', () => {
      const ciPath = '.github/workflows/ci.yml';
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain('strategy:');
      expect(ciContent).toContain('matrix:');
      expect(ciContent).toContain('component: [frontend, backend]');
    });

    it('should have proper dependency management', () => {
      const ciPath = '.github/workflows/ci.yml';
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      // Check for job dependencies
      expect(ciContent).toContain('needs: [lint, unit-tests, integration-tests, e2e-tests, security-tests]');
      
      // Check for conditional deployment
      expect(ciContent).toContain("if: github.ref == 'refs/heads/main'");
    });
  });

  describe('Environment Configuration', () => {
    it('should validate test environment file structure', () => {
      const testEnvPath = 'asd-backend/.env.test';
      expect(fs.existsSync(testEnvPath)).toBe(true);

      const envContent = fs.readFileSync(testEnvPath, 'utf8');
      
      // Check for required test environment variables
      expect(envContent).toContain('NODE_ENV=test');
      expect(envContent).toContain('DATABASE_URL=');
      expect(envContent).toContain('REDIS_URL=');
      expect(envContent).toContain('MOCK_EXTERNAL_SERVICES=true');
      expect(envContent).toContain('SKIP_EMAIL_VERIFICATION=true');
    });

    it('should have proper database isolation in test environment', () => {
      const testEnvPath = 'asd-backend/.env.test';
      const envContent = fs.readFileSync(testEnvPath, 'utf8');
      
      // Check that test database is isolated
      expect(envContent).toMatch(/DATABASE_URL=.*asd_test/);
      expect(envContent).toMatch(/REDIS_DB=1/);
    });

    it('should have mocked services for testing', () => {
      const testEnvPath = 'asd-backend/.env.test';
      const envContent = fs.readFileSync(testEnvPath, 'utf8');
      
      expect(envContent).toContain('EMAIL_PROVIDER=mock');
      expect(envContent).toContain('OPENAI_API_KEY=test-key');
      expect(envContent).toContain('MEM0_ENABLED=false');
      expect(envContent).toContain('COPILOT_PERSISTENCE_ENABLED=false');
    });
  });

  describe('Script Execution Order', () => {
    it('should have proper test execution order in CI script', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const ciScript = packageJson.scripts['test:ci'];
      
      // Should run tests before build
      const steps = ciScript.split('&&').map(step => step.trim());
      
      expect(steps).toContain('npm run test:unit');
      expect(steps).toContain('npm run test:integration');
      expect(steps).toContain('npm run lint');
      expect(steps).toContain('npm run build');
      
      // Lint and tests should come before build
      const unitTestIndex = steps.indexOf('npm run test:unit');
      const integrationTestIndex = steps.indexOf('npm run test:integration');
      const lintIndex = steps.indexOf('npm run lint');
      const buildIndex = steps.indexOf('npm run build');
      
      expect(unitTestIndex).toBeLessThan(buildIndex);
      expect(integrationTestIndex).toBeLessThan(buildIndex);
      expect(lintIndex).toBeLessThan(buildIndex);
    });

    it('should validate test dependency chain', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const testAllScript = packageJson.scripts['test:all'];
      
      const steps = testAllScript.split('&&').map(step => step.trim());
      
      // Should include all test types
      expect(steps).toContain('npm run test:unit');
      expect(steps).toContain('npm run test:integration');
      expect(steps).toContain('npm run test:e2e');
      expect(steps).toContain('npm run test:security');
    });
  });

  describe('Error Handling and Failure Management', () => {
    it('should have proper error handling in lint fix scripts', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      
      // Lint fix for frontend should have error tolerance
      expect(packageJson.scripts['lint:fix:frontend']).toContain('|| true');
    });

    it('should validate GitHub workflow error handling', () => {
      const ciPath = '.github/workflows/ci.yml';
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      // Should have proper failure handling for artifacts
      expect(ciContent).toContain('if: always()');
      
      // Should have proper health checks for services
      expect(ciContent).toContain('--health-cmd');
      expect(ciContent).toContain('--health-interval');
      expect(ciContent).toContain('--health-timeout');
      expect(ciContent).toContain('--health-retries');
    });
  });

  describe('Performance and Optimization', () => {
    it('should use caching in CI workflows', () => {
      const ciPath = '.github/workflows/ci.yml';
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain("cache: 'npm'");
    });

    it('should have parallel execution capabilities', () => {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      
      expect(packageJson.devDependencies).toHaveProperty('concurrently');
      expect(packageJson.scripts['test:parallel']).toContain('concurrently');
    });

    it('should have proper matrix strategy for parallel CI jobs', () => {
      const ciPath = '.github/workflows/ci.yml';
      const ciContent = fs.readFileSync(ciPath, 'utf8');

      expect(ciContent).toContain('strategy:');
      expect(ciContent).toContain('matrix:');
    });
  });
});