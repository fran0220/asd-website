import fs from 'fs';
import path from 'path';

export interface TestResult {
  testType: 'unit' | 'integration' | 'e2e' | 'security' | 'performance';
  component: 'frontend' | 'backend' | 'full-stack';
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  timestamp: string;
  testCount: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
  };
  coverage?: {
    lines: number;
    functions: number;
    branches: number;
    statements: number;
  };
  errors?: Array<{
    test: string;
    message: string;
    stack?: string;
  }>;
}

export interface AggregatedTestReport {
  summary: {
    totalTests: number;
    totalPassed: number;
    totalFailed: number;
    totalSkipped: number;
    totalDuration: number;
    overallStatus: 'passed' | 'failed' | 'partial';
    timestamp: string;
  };
  results: TestResult[];
  coverage: {
    overall: {
      lines: number;
      functions: number;
      branches: number;
      statements: number;
    };
    byComponent: Record<string, {
      lines: number;
      functions: number;
      branches: number;
      statements: number;
    }>;
  };
  trends: {
    previousRuns: Array<{
      timestamp: string;
      status: string;
      duration: number;
      testCount: number;
    }>;
  };
}

export class TestReportAggregator {
  private reportsDir: string;
  private aggregatedReportsDir: string;

  constructor(reportsDir: string = 'tests/reports') {
    this.reportsDir = reportsDir;
    this.aggregatedReportsDir = path.join(reportsDir, 'aggregated');
    this.ensureDirectoriesExist();
  }

  private ensureDirectoriesExist(): void {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
    if (!fs.existsSync(this.aggregatedReportsDir)) {
      fs.mkdirSync(this.aggregatedReportsDir, { recursive: true });
    }
  }

  async aggregateTestResults(): Promise<AggregatedTestReport> {
    const results: TestResult[] = [];
    
    // Collect Playwright e2e test results
    const playwrightResults = await this.collectPlaywrightResults();
    results.push(...playwrightResults);

    // Collect Vitest unit test results (frontend)
    const frontendUnitResults = await this.collectVitestResults('frontend');
    if (frontendUnitResults) results.push(frontendUnitResults);

    // Collect Vitest unit test results (backend)
    const backendUnitResults = await this.collectVitestResults('backend');
    if (backendUnitResults) results.push(backendUnitResults);

    // Collect integration test results
    const integrationResults = await this.collectIntegrationResults();
    if (integrationResults) results.push(integrationResults);

    // Calculate summary
    const summary = this.calculateSummary(results);
    
    // Calculate coverage
    const coverage = this.calculateCoverage(results);

    // Load previous trends
    const trends = await this.loadTrends();

    const aggregatedReport: AggregatedTestReport = {
      summary,
      results,
      coverage,
      trends
    };

    // Save aggregated report
    await this.saveAggregatedReport(aggregatedReport);

    // Update trends
    await this.updateTrends(summary);

    return aggregatedReport;
  }

  private async collectPlaywrightResults(): Promise<TestResult[]> {
    const playwrightReportsDir = 'tests/e2e/reports';
    const results: TestResult[] = [];

    try {
      // Check for JSON results
      const jsonReportPath = path.join(playwrightReportsDir, 'results.json');
      if (fs.existsSync(jsonReportPath)) {
        const jsonReport = JSON.parse(fs.readFileSync(jsonReportPath, 'utf8'));
        
        // Process Playwright JSON report structure
        const testResult: TestResult = {
          testType: 'e2e',
          component: 'full-stack',
          status: jsonReport.stats?.failed > 0 ? 'failed' : 'passed',
          duration: jsonReport.stats?.duration || 0,
          timestamp: new Date().toISOString(),
          testCount: {
            total: jsonReport.stats?.total || 0,
            passed: jsonReport.stats?.passed || 0,
            failed: jsonReport.stats?.failed || 0,
            skipped: jsonReport.stats?.skipped || 0
          },
          errors: jsonReport.failures?.map((failure: any) => ({
            test: failure.test,
            message: failure.message,
            stack: failure.stack
          })) || []
        };

        results.push(testResult);
      }
    } catch (error) {
      console.warn('Failed to collect Playwright results:', error);
    }

    return results;
  }

  private async collectVitestResults(component: 'frontend' | 'backend'): Promise<TestResult | null> {
    const componentDir = component === 'frontend' ? 'asd-frontend' : 'asd-backend';
    const coverageDir = path.join(componentDir, 'coverage');

    try {
      // Look for Vitest JSON report
      const reportPath = path.join(componentDir, 'test-results.json');
      
      // Mock Vitest results structure (would need actual implementation)
      const testResult: TestResult = {
        testType: 'unit',
        component,
        status: 'passed', // Would be determined from actual results
        duration: 0,
        timestamp: new Date().toISOString(),
        testCount: {
          total: 0,
          passed: 0,
          failed: 0,
          skipped: 0
        }
      };

      // Try to read coverage information
      const coveragePath = path.join(coverageDir, 'coverage-summary.json');
      if (fs.existsSync(coveragePath)) {
        const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
        testResult.coverage = {
          lines: coverage.total?.lines?.pct || 0,
          functions: coverage.total?.functions?.pct || 0,
          branches: coverage.total?.branches?.pct || 0,
          statements: coverage.total?.statements?.pct || 0
        };
      }

      return testResult;
    } catch (error) {
      console.warn(`Failed to collect ${component} test results:`, error);
      return null;
    }
  }

  private async collectIntegrationResults(): Promise<TestResult | null> {
    try {
      // Look for backend integration test results
      const reportPath = path.join('asd-backend', 'integration-test-results.json');
      
      // Mock integration test results
      const testResult: TestResult = {
        testType: 'integration',
        component: 'backend',
        status: 'passed',
        duration: 0,
        timestamp: new Date().toISOString(),
        testCount: {
          total: 0,
          passed: 0,
          failed: 0,
          skipped: 0
        }
      };

      return testResult;
    } catch (error) {
      console.warn('Failed to collect integration test results:', error);
      return null;
    }
  }

  private calculateSummary(results: TestResult[]) {
    const totalTests = results.reduce((sum, r) => sum + r.testCount.total, 0);
    const totalPassed = results.reduce((sum, r) => sum + r.testCount.passed, 0);
    const totalFailed = results.reduce((sum, r) => sum + r.testCount.failed, 0);
    const totalSkipped = results.reduce((sum, r) => sum + r.testCount.skipped, 0);
    const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);

    const overallStatus: 'passed' | 'failed' | 'partial' = 
      totalFailed === 0 ? 'passed' : 
      totalPassed > 0 ? 'partial' : 'failed';

    return {
      totalTests,
      totalPassed,
      totalFailed,
      totalSkipped,
      totalDuration,
      overallStatus,
      timestamp: new Date().toISOString()
    };
  }

  private calculateCoverage(results: TestResult[]) {
    const resultsWithCoverage = results.filter(r => r.coverage);
    
    if (resultsWithCoverage.length === 0) {
      return {
        overall: { lines: 0, functions: 0, branches: 0, statements: 0 },
        byComponent: {}
      };
    }

    const overall = resultsWithCoverage.reduce(
      (acc, r) => ({
        lines: acc.lines + (r.coverage?.lines || 0),
        functions: acc.functions + (r.coverage?.functions || 0),
        branches: acc.branches + (r.coverage?.branches || 0),
        statements: acc.statements + (r.coverage?.statements || 0)
      }),
      { lines: 0, functions: 0, branches: 0, statements: 0 }
    );

    // Average the coverage percentages
    const count = resultsWithCoverage.length;
    overall.lines /= count;
    overall.functions /= count;
    overall.branches /= count;
    overall.statements /= count;

    const byComponent: Record<string, any> = {};
    resultsWithCoverage.forEach(r => {
      if (r.coverage) {
        byComponent[r.component] = r.coverage;
      }
    });

    return { overall, byComponent };
  }

  private async loadTrends() {
    const trendsPath = path.join(this.aggregatedReportsDir, 'trends.json');
    
    try {
      if (fs.existsSync(trendsPath)) {
        const trends = JSON.parse(fs.readFileSync(trendsPath, 'utf8'));
        return trends;
      }
    } catch (error) {
      console.warn('Failed to load trends:', error);
    }

    return { previousRuns: [] };
  }

  private async updateTrends(summary: any) {
    const trendsPath = path.join(this.aggregatedReportsDir, 'trends.json');
    const trends = await this.loadTrends();

    trends.previousRuns.unshift({
      timestamp: summary.timestamp,
      status: summary.overallStatus,
      duration: summary.totalDuration,
      testCount: summary.totalTests
    });

    // Keep only last 50 runs
    trends.previousRuns = trends.previousRuns.slice(0, 50);

    fs.writeFileSync(trendsPath, JSON.stringify(trends, null, 2));
  }

  private async saveAggregatedReport(report: AggregatedTestReport) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportPath = path.join(this.aggregatedReportsDir, `test-report-${timestamp}.json`);
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Also save as latest
    const latestPath = path.join(this.aggregatedReportsDir, 'latest-report.json');
    fs.writeFileSync(latestPath, JSON.stringify(report, null, 2));

    console.log(`Test report saved to: ${reportPath}`);
  }

  async generateHTMLReport(report: AggregatedTestReport): Promise<string> {
    const htmlContent = this.generateHTMLContent(report);
    const htmlPath = path.join(this.aggregatedReportsDir, 'index.html');
    
    fs.writeFileSync(htmlPath, htmlContent);
    console.log(`HTML report saved to: ${htmlPath}`);
    
    return htmlPath;
  }

  private generateHTMLContent(report: AggregatedTestReport): string {
    const { summary, results, coverage } = report;
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Report - ${summary.timestamp}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-bottom: 30px; }
        .metric { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center; }
        .metric-value { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .passed { color: #4caf50; }
        .failed { color: #f44336; }
        .partial { color: #ff9800; }
        .results-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .results-table th, .results-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        .results-table th { background-color: #f5f5f5; }
        .status-badge { padding: 4px 8px; border-radius: 4px; color: white; font-size: 12px; }
        .status-passed { background-color: #4caf50; }
        .status-failed { background-color: #f44336; }
        .coverage-section { margin-top: 30px; }
        .coverage-bar { background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden; margin: 5px 0; }
        .coverage-fill { height: 100%; background: linear-gradient(to right, #4caf50, #8bc34a); }
    </style>
</head>
<body>
    <div class="header">
        <h1>Test Report</h1>
        <p><strong>Generated:</strong> ${summary.timestamp}</p>
        <p><strong>Status:</strong> <span class="${summary.overallStatus}">${summary.overallStatus.toUpperCase()}</span></p>
    </div>

    <div class="summary">
        <div class="metric">
            <div class="metric-value">${summary.totalTests}</div>
            <div>Total Tests</div>
        </div>
        <div class="metric">
            <div class="metric-value passed">${summary.totalPassed}</div>
            <div>Passed</div>
        </div>
        <div class="metric">
            <div class="metric-value failed">${summary.totalFailed}</div>
            <div>Failed</div>
        </div>
        <div class="metric">
            <div class="metric-value">${summary.totalSkipped}</div>
            <div>Skipped</div>
        </div>
        <div class="metric">
            <div class="metric-value">${(summary.totalDuration / 1000).toFixed(2)}s</div>
            <div>Duration</div>
        </div>
    </div>

    <h2>Test Results by Type</h2>
    <table class="results-table">
        <thead>
            <tr>
                <th>Type</th>
                <th>Component</th>
                <th>Status</th>
                <th>Tests</th>
                <th>Duration</th>
                <th>Coverage</th>
            </tr>
        </thead>
        <tbody>
            ${results.map(result => `
                <tr>
                    <td>${result.testType}</td>
                    <td>${result.component}</td>
                    <td><span class="status-badge status-${result.status}">${result.status}</span></td>
                    <td>${result.testCount.passed}/${result.testCount.total}</td>
                    <td>${(result.duration / 1000).toFixed(2)}s</td>
                    <td>${result.coverage ? `${result.coverage.statements.toFixed(1)}%` : 'N/A'}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="coverage-section">
        <h2>Code Coverage</h2>
        <div>
            <h3>Overall Coverage</h3>
            <div>
                <label>Lines: ${coverage.overall.lines.toFixed(1)}%</label>
                <div class="coverage-bar">
                    <div class="coverage-fill" style="width: ${coverage.overall.lines}%"></div>
                </div>
            </div>
            <div>
                <label>Functions: ${coverage.overall.functions.toFixed(1)}%</label>
                <div class="coverage-bar">
                    <div class="coverage-fill" style="width: ${coverage.overall.functions}%"></div>
                </div>
            </div>
            <div>
                <label>Branches: ${coverage.overall.branches.toFixed(1)}%</label>
                <div class="coverage-bar">
                    <div class="coverage-fill" style="width: ${coverage.overall.branches}%"></div>
                </div>
            </div>
            <div>
                <label>Statements: ${coverage.overall.statements.toFixed(1)}%</label>
                <div class="coverage-bar">
                    <div class="coverage-fill" style="width: ${coverage.overall.statements}%"></div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;
  }
}

export default TestReportAggregator;