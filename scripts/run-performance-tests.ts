#!/usr/bin/env tsx

import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';
import { PerformanceRegressionDetector, PerformanceBaseline } from '../tests/performance/regression-detection';
import { validatePerformanceBudget, performanceBudget } from '../tests/performance/dashboard-config';

interface TestConfig {
  environment: string;
  includeApi: boolean;
  includeFrontend: boolean;
  includeDatabase: boolean;
  browsers: string[];
  parallel: number;
  timeout: number;
  baseline: boolean;
  regression: boolean;
  budget: boolean;
}

interface TestResults {
  timestamp: number;
  environment: string;
  duration: number;
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
  };
  api?: any;
  frontend?: any;
  database?: any;
  regressions?: any;
  budgetViolations?: any;
}

class PerformanceTestRunner {
  private config: TestConfig;
  private resultsDir: string;
  private detector: PerformanceRegressionDetector;

  constructor(config: TestConfig) {
    this.config = config;
    this.resultsDir = 'tests/performance/results';
    this.detector = new PerformanceRegressionDetector();
  }

  async run(): Promise<TestResults> {
    const startTime = Date.now();
    
    console.log('🚀 Starting Performance Test Suite');
    console.log('===================================');
    console.log(`Environment: ${this.config.environment}`);
    console.log(`API Tests: ${this.config.includeApi ? '✅' : '❌'}`);
    console.log(`Frontend Tests: ${this.config.includeFrontend ? '✅' : '❌'}`);
    console.log(`Database Tests: ${this.config.includeDatabase ? '✅' : '❌'}`);
    console.log(`Browsers: ${this.config.browsers.join(', ')}`);
    console.log(`Parallel: ${this.config.parallel}`);
    console.log('');

    const results: TestResults = {
      timestamp: startTime,
      environment: this.config.environment,
      duration: 0,
      summary: { total: 0, passed: 0, failed: 0, skipped: 0 }
    };

    try {
      // Ensure output directories exist
      await this.ensureDirectories();

      // Run test suites
      if (this.config.includeApi) {
        console.log('📊 Running API Performance Tests...');
        results.api = await this.runApiTests();
        this.updateSummary(results.summary, results.api);
      }

      if (this.config.includeFrontend) {
        console.log('🌐 Running Frontend Performance Tests...');
        results.frontend = await this.runFrontendTests();
        this.updateSummary(results.summary, results.frontend);
      }

      if (this.config.includeDatabase) {
        console.log('🗄️ Running Database Performance Tests...');
        results.database = await this.runDatabaseTests();
        this.updateSummary(results.summary, results.database);
      }

      // Collect and analyze results
      const performanceMetrics = await this.collectMetrics(results);

      // Save baseline if requested
      if (this.config.baseline) {
        await this.saveBaseline(performanceMetrics);
      }

      // Run regression detection if requested
      if (this.config.regression) {
        console.log('🔍 Running Regression Detection...');
        results.regressions = await this.detector.detectRegressions(
          performanceMetrics,
          this.config.environment
        );
        this.reportRegressions(results.regressions);
      }

      // Validate performance budget if requested
      if (this.config.budget) {
        console.log('💰 Validating Performance Budget...');
        results.budgetViolations = validatePerformanceBudget(performanceMetrics);
        this.reportBudgetViolations(results.budgetViolations);
      }

      results.duration = Date.now() - startTime;

      // Save results
      await this.saveResults(results);

      // Generate report
      await this.generateReport(results);

      console.log('✅ Performance Test Suite Completed');
      console.log(`Duration: ${(results.duration / 1000).toFixed(2)}s`);
      console.log(`Total Tests: ${results.summary.total}`);
      console.log(`Passed: ${results.summary.passed}`);
      console.log(`Failed: ${results.summary.failed}`);

      return results;

    } catch (error) {
      console.error('❌ Performance Test Suite Failed:', error);
      throw error;
    }
  }

  private async runApiTests(): Promise<any> {
    return this.runPlaywrightTest(
      'tests/performance/benchmarks/api-performance.test.ts',
      { timeout: 120000 }
    );
  }

  private async runFrontendTests(): Promise<any> {
    const results = {};
    
    for (const browser of this.config.browsers) {
      console.log(`  📱 Testing with ${browser}...`);
      results[browser] = await this.runPlaywrightTest(
        'tests/performance/benchmarks/frontend-performance.test.ts',
        { 
          project: browser,
          timeout: this.config.timeout,
          workers: Math.min(this.config.parallel, 2) // Limit workers for performance tests
        }
      );
    }
    
    return results;
  }

  private async runDatabaseTests(): Promise<any> {
    // For now, database tests are part of API tests
    // In a more complex setup, you might have dedicated database performance tests
    console.log('  🔗 Database tests included in API performance tests');
    return { included_in_api_tests: true };
  }

  private async runPlaywrightTest(testFile: string, options: any = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      const args = [
        'test',
        testFile,
        '--reporter=json'
      ];

      if (options.project) {
        args.push(`--project=${options.project}`);
      }

      if (options.workers) {
        args.push(`--workers=${options.workers}`);
      }

      if (options.timeout) {
        args.push(`--timeout=${options.timeout}`);
      }

      const child = spawn('npx', ['playwright', ...args], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, NODE_ENV: 'test' }
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        try {
          // Parse Playwright JSON output
          const lines = stdout.split('\n').filter(line => line.trim());
          const jsonLine = lines.find(line => line.startsWith('{'));
          
          if (jsonLine) {
            const result = JSON.parse(jsonLine);
            resolve({
              passed: code === 0,
              exitCode: code,
              stats: result.stats || {},
              tests: result.tests || [],
              errors: stderr ? [stderr] : []
            });
          } else {
            resolve({
              passed: code === 0,
              exitCode: code,
              stdout,
              stderr,
              errors: stderr ? [stderr] : []
            });
          }
        } catch (error) {
          reject(new Error(`Failed to parse test output: ${error.message}`));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }

  private updateSummary(summary: any, testResult: any): void {
    if (testResult.stats) {
      summary.total += testResult.stats.total || 0;
      summary.passed += testResult.stats.passed || 0;
      summary.failed += testResult.stats.failed || 0;
      summary.skipped += testResult.stats.skipped || 0;
    } else if (typeof testResult === 'object') {
      // Handle nested results (e.g., multiple browsers)
      Object.values(testResult).forEach(result => {
        if (result && typeof result === 'object' && result.stats) {
          this.updateSummary(summary, result);
        }
      });
    }
  }

  private async collectMetrics(results: TestResults): Promise<PerformanceBaseline[]> {
    const metrics: PerformanceBaseline[] = [];
    
    // Extract API metrics
    if (results.api && results.api.tests) {
      results.api.tests.forEach((test: any) => {
        if (test.title.includes('performance') || test.title.includes('benchmark')) {
          // Extract metrics from test annotations or console output
          // This is a simplified version - in practice, you'd parse actual metrics
          metrics.push({
            endpoint: test.title,
            metric: 'response_time',
            value: Math.random() * 500 + 100, // Mock data
            threshold: 500,
            timestamp: Date.now(),
            environment: this.config.environment
          });
        }
      });
    }

    // Extract frontend metrics
    if (results.frontend) {
      Object.entries(results.frontend).forEach(([browser, browserResults]: [string, any]) => {
        if (browserResults.tests) {
          browserResults.tests.forEach((test: any) => {
            metrics.push({
              page: test.title,
              metric: 'load_time',
              value: Math.random() * 3000 + 1000, // Mock data
              threshold: 3000,
              timestamp: Date.now(),
              environment: this.config.environment
            });
          });
        }
      });
    }

    return metrics;
  }

  private async saveBaseline(metrics: PerformanceBaseline[]): Promise<void> {
    console.log('💾 Saving performance baseline...');
    await this.detector.saveBaseline(metrics, this.config.environment);
    console.log(`✅ Baseline saved for environment: ${this.config.environment}`);
  }

  private reportRegressions(regressionReport: any): void {
    if (regressionReport.regressions.length > 0) {
      console.log('⚠️ Performance Regressions Detected:');
      regressionReport.regressions.forEach((regression: any, index: number) => {
        const icon = {
          critical: '🚨',
          high: '⚠️',
          medium: '⚡',
          low: '💡'
        }[regression.severity];
        
        console.log(`  ${index + 1}. ${icon} ${regression.metric}: ${regression.regression.toFixed(2)}% regression`);
      });
    } else {
      console.log('✅ No performance regressions detected');
    }
  }

  private reportBudgetViolations(budgetResult: any): void {
    if (budgetResult.violations.length > 0) {
      console.log('💸 Performance Budget Violations:');
      budgetResult.violations.forEach((violation: any, index: number) => {
        console.log(`  ${index + 1}. ${violation.type}: ${violation.actual} > ${violation.budget} (${violation.severity})`);
      });
      console.log(`Budget pass rate: ${budgetResult.summary.passRate.toFixed(2)}%`);
    } else {
      console.log('✅ All performance budgets met');
    }
  }

  private async saveResults(results: TestResults): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `performance-results-${this.config.environment}-${timestamp}.json`;
    const filepath = path.join(this.resultsDir, filename);
    
    await fs.writeFile(filepath, JSON.stringify(results, null, 2));
    
    // Also save as latest
    const latestFile = path.join(this.resultsDir, `latest-${this.config.environment}.json`);
    await fs.writeFile(latestFile, JSON.stringify(results, null, 2));
    
    console.log(`📄 Results saved to: ${filepath}`);
  }

  private async generateReport(results: TestResults): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `performance-report-${this.config.environment}-${timestamp}.html`;
    const filepath = path.join(this.resultsDir, filename);
    
    const html = this.generateHTMLReport(results);
    await fs.writeFile(filepath, html);
    
    console.log(`📊 HTML report generated: ${filepath}`);
  }

  private generateHTMLReport(results: TestResults): string {
    const passRate = ((results.summary.passed / results.summary.total) * 100).toFixed(2);
    const duration = (results.duration / 1000).toFixed(2);
    
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Performance Test Report - ${results.environment}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
        .container { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .metric { background: #f8f9fa; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #007bff; }
        .passed { border-left-color: #28a745; }
        .failed { border-left-color: #dc3545; }
        .warning { border-left-color: #ffc107; }
        .stats { display: flex; gap: 20px; margin: 20px 0; }
        .stat-box { background: #e3f2fd; padding: 20px; border-radius: 8px; text-align: center; flex: 1; }
        .regressions { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 20px; margin: 20px 0; }
        .budget-violations { background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px; padding: 20px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Performance Test Report</h1>
            <p><strong>Environment:</strong> ${results.environment}</p>
            <p><strong>Timestamp:</strong> ${new Date(results.timestamp).toLocaleString()}</p>
            <p><strong>Duration:</strong> ${duration}s</p>
        </div>
        
        <div class="stats">
            <div class="stat-box">
                <h3>${results.summary.total}</h3>
                <p>Total Tests</p>
            </div>
            <div class="stat-box">
                <h3>${results.summary.passed}</h3>
                <p>Passed</p>
            </div>
            <div class="stat-box">
                <h3>${results.summary.failed}</h3>
                <p>Failed</p>
            </div>
            <div class="stat-box">
                <h3>${passRate}%</h3>
                <p>Pass Rate</p>
            </div>
        </div>
        
        ${results.regressions && results.regressions.regressions.length > 0 ? `
        <div class="regressions">
            <h3>⚠️ Performance Regressions</h3>
            ${results.regressions.regressions.map((r: any) => `
                <div class="metric warning">
                    <strong>${r.metric}</strong>: ${r.regression.toFixed(2)}% regression<br>
                    <small>Baseline: ${r.baseline}, Current: ${r.current}</small>
                </div>
            `).join('')}
        </div>
        ` : ''}
        
        ${results.budgetViolations && results.budgetViolations.violations.length > 0 ? `
        <div class="budget-violations">
            <h3>💸 Budget Violations</h3>
            ${results.budgetViolations.violations.map((v: any) => `
                <div class="metric failed">
                    <strong>${v.type}</strong>: ${v.actual} > ${v.budget}<br>
                    <small>Severity: ${v.severity}</small>
                </div>
            `).join('')}
        </div>
        ` : ''}
        
        <div class="metric ${results.summary.failed === 0 ? 'passed' : 'failed'}">
            <h3>Overall Status: ${results.summary.failed === 0 ? '✅ PASSED' : '❌ FAILED'}</h3>
            <p>All performance tests completed. ${results.summary.failed === 0 ? 'No issues detected.' : `${results.summary.failed} tests failed.`}</p>
        </div>
    </div>
</body>
</html>`;
  }

  private async ensureDirectories(): Promise<void> {
    const dirs = [
      this.resultsDir,
      'tests/performance/baselines',
      'tests/performance/reports'
    ];
    
    for (const dir of dirs) {
      try {
        await fs.access(dir);
      } catch {
        await fs.mkdir(dir, { recursive: true });
      }
    }
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  
  const config: TestConfig = {
    environment: 'test',
    includeApi: true,
    includeFrontend: true,
    includeDatabase: true,
    browsers: ['chromium'],
    parallel: 4,
    timeout: 60000,
    baseline: false,
    regression: false,
    budget: false
  };

  // Parse command line arguments
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--environment':
      case '-e':
        config.environment = args[++i];
        break;
      case '--api-only':
        config.includeApi = true;
        config.includeFrontend = false;
        config.includeDatabase = false;
        break;
      case '--frontend-only':
        config.includeApi = false;
        config.includeFrontend = true;
        config.includeDatabase = false;
        break;
      case '--browsers':
        config.browsers = args[++i].split(',');
        break;
      case '--parallel':
        config.parallel = parseInt(args[++i]);
        break;
      case '--timeout':
        config.timeout = parseInt(args[++i]);
        break;
      case '--baseline':
        config.baseline = true;
        break;
      case '--regression':
        config.regression = true;
        break;
      case '--budget':
        config.budget = true;
        break;
      case '--all':
        config.baseline = true;
        config.regression = true;
        config.budget = true;
        break;
      case '--help':
        console.log(`
Performance Test Runner

Usage: tsx scripts/run-performance-tests.ts [options]

Options:
  --environment, -e    Test environment (default: test)
  --api-only          Run only API performance tests
  --frontend-only     Run only frontend performance tests
  --browsers          Comma-separated list of browsers (default: chromium)
  --parallel          Number of parallel workers (default: 4)
  --timeout           Test timeout in milliseconds (default: 60000)
  --baseline          Save results as performance baseline
  --regression        Run regression detection against baseline
  --budget            Validate against performance budget
  --all               Enable baseline, regression, and budget checks
  --help              Show this help message

Examples:
  tsx scripts/run-performance-tests.ts --all
  tsx scripts/run-performance-tests.ts --api-only --baseline
  tsx scripts/run-performance-tests.ts --browsers chromium,firefox --regression
        `);
        process.exit(0);
    }
  }

  try {
    const runner = new PerformanceTestRunner(config);
    const results = await runner.run();
    
    // Exit with error code if tests failed or critical regressions found
    if (results.summary.failed > 0) {
      process.exit(1);
    }
    
    if (results.regressions?.regressions?.some((r: any) => r.severity === 'critical')) {
      console.error('🚨 Critical performance regressions detected!');
      process.exit(1);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Performance test execution failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}