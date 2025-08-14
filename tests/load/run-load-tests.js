#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class LoadTestRunner {
  constructor() {
    this.results = [];
    this.startTime = new Date();
    this.testConfig = {
      baseUrl: process.env.LOAD_TEST_URL || 'http://localhost:3000',
      outputDir: path.join(__dirname, '../../performance/production'),
      reportDir: path.join(__dirname, 'reports'),
      thresholds: {
        maxResponseTime: 2000, // 2s as per KPI requirements
        maxErrorRate: 5, // 5% max error rate
        minThroughput: 100, // requests per second
        maxMemoryUsage: 500 // MB
      }
    };
    
    this.ensureDirectories();
  }

  ensureDirectories() {
    [this.testConfig.outputDir, this.testConfig.reportDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async runTest(configFile, testName) {
    return new Promise((resolve, reject) => {
      console.log(`\n🚀 Starting ${testName}...`);
      
      const reportFile = path.join(this.testConfig.reportDir, `${testName}-${Date.now()}.json`);
      const args = [
        'run',
        configFile,
        '--output',
        reportFile,
        '--target',
        this.testConfig.baseUrl
      ];

      const artillery = spawn('npx', ['artillery', ...args], {
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'test' }
      });

      let output = '';
      let errorOutput = '';

      artillery.stdout.on('data', (data) => {
        const text = data.toString();
        output += text;
        console.log(text);
      });

      artillery.stderr.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        console.error(text);
      });

      artillery.on('close', (code) => {
        const result = {
          testName,
          configFile,
          exitCode: code,
          output,
          errorOutput,
          reportFile,
          timestamp: new Date().toISOString()
        };

        if (code === 0) {
          console.log(`✅ ${testName} completed successfully`);
          this.analyzeResults(reportFile, result);
        } else {
          console.error(`❌ ${testName} failed with exit code ${code}`);
        }

        this.results.push(result);
        resolve(result);
      });

      artillery.on('error', (error) => {
        console.error(`❌ Failed to start ${testName}:`, error);
        reject(error);
      });
    });
  }

  analyzeResults(reportFile, result) {
    try {
      if (fs.existsSync(reportFile)) {
        const reportData = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
        const metrics = this.extractMetrics(reportData);
        result.metrics = metrics;
        
        console.log(`\n📊 Metrics for ${result.testName}:`);
        console.log(`   Response Time (p95): ${metrics.responseTime.p95}ms`);
        console.log(`   Error Rate: ${metrics.errorRate}%`);
        console.log(`   Throughput: ${metrics.throughput} req/s`);
        console.log(`   Total Requests: ${metrics.totalRequests}`);
        
        this.validateThresholds(metrics, result.testName);
      }
    } catch (error) {
      console.warn(`⚠️  Could not analyze results for ${result.testName}:`, error.message);
    }
  }

  extractMetrics(reportData) {
    const summary = reportData.aggregate;
    const counters = summary.counters || {};
    const summaries = summary.summaries || {};
    
    return {
      responseTime: {
        p50: summaries['http.response_time']?.p50 || 0,
        p95: summaries['http.response_time']?.p95 || 0,
        p99: summaries['http.response_time']?.p99 || 0,
        max: summaries['http.response_time']?.max || 0
      },
      errorRate: this.calculateErrorRate(counters),
      throughput: counters['http.requests'] ? 
        (counters['http.requests'] / (reportData.duration || 1)) : 0,
      totalRequests: counters['http.requests'] || 0,
      errors: {
        total: counters['errors.total'] || 0,
        timeout: counters['errors.ETIMEDOUT'] || 0,
        connection: counters['errors.ECONNREFUSED'] || 0
      }
    };
  }

  calculateErrorRate(counters) {
    const totalRequests = counters['http.requests'] || 0;
    const totalErrors = counters['errors.total'] || 0;
    return totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;
  }

  validateThresholds(metrics, testName) {
    const issues = [];
    
    if (metrics.responseTime.p95 > this.testConfig.thresholds.maxResponseTime) {
      issues.push(`P95 response time (${metrics.responseTime.p95}ms) exceeds threshold (${this.testConfig.thresholds.maxResponseTime}ms)`);
    }
    
    if (metrics.errorRate > this.testConfig.thresholds.maxErrorRate) {
      issues.push(`Error rate (${metrics.errorRate}%) exceeds threshold (${this.testConfig.thresholds.maxErrorRate}%)`);
    }
    
    if (metrics.throughput < this.testConfig.thresholds.minThroughput) {
      issues.push(`Throughput (${metrics.throughput} req/s) below threshold (${this.testConfig.thresholds.minThroughput} req/s)`);
    }

    if (issues.length > 0) {
      console.warn(`⚠️  Performance issues detected in ${testName}:`);
      issues.forEach(issue => console.warn(`   - ${issue}`));
    } else {
      console.log(`✅ All performance thresholds met for ${testName}`);
    }
  }

  async generateFinalReport() {
    const endTime = new Date();
    const duration = endTime - this.startTime;
    
    const report = {
      summary: {
        totalTests: this.results.length,
        passedTests: this.results.filter(r => r.exitCode === 0).length,
        failedTests: this.results.filter(r => r.exitCode !== 0).length,
        startTime: this.startTime.toISOString(),
        endTime: endTime.toISOString(),
        totalDuration: duration
      },
      tests: this.results,
      thresholds: this.testConfig.thresholds,
      recommendations: this.generateRecommendations()
    };

    const reportPath = path.join(this.testConfig.reportDir, `load-test-summary-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📋 Final Load Test Report:`);
    console.log(`   Total Tests: ${report.summary.totalTests}`);
    console.log(`   Passed: ${report.summary.passedTests}`);
    console.log(`   Failed: ${report.summary.failedTests}`);
    console.log(`   Duration: ${Math.round(duration / 1000)}s`);
    console.log(`   Report saved: ${reportPath}`);
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Analyze overall performance
    const allMetrics = this.results
      .filter(r => r.metrics)
      .map(r => r.metrics);
    
    if (allMetrics.length === 0) {
      return ['No performance metrics available for analysis'];
    }

    const avgResponseTime = allMetrics.reduce((sum, m) => sum + m.responseTime.p95, 0) / allMetrics.length;
    const avgErrorRate = allMetrics.reduce((sum, m) => sum + m.errorRate, 0) / allMetrics.length;
    const avgThroughput = allMetrics.reduce((sum, m) => sum + m.throughput, 0) / allMetrics.length;

    if (avgResponseTime > this.testConfig.thresholds.maxResponseTime) {
      recommendations.push('Consider optimizing database queries and implementing caching for better response times');
    }

    if (avgErrorRate > 2) {
      recommendations.push('Investigate error patterns and implement better error handling');
    }

    if (avgThroughput < this.testConfig.thresholds.minThroughput) {
      recommendations.push('Consider horizontal scaling or performance optimizations to improve throughput');
    }

    recommendations.push('Monitor memory usage during peak loads');
    recommendations.push('Implement connection pooling for database operations');
    recommendations.push('Consider implementing rate limiting to prevent overload');

    return recommendations;
  }

  async run() {
    console.log('🎯 Production Load Testing Suite');
    console.log('===============================');
    console.log(`Target: ${this.testConfig.baseUrl}`);
    console.log(`Start Time: ${this.startTime.toISOString()}\n`);

    try {
      // Main consultation workflow load test
      await this.runTest(
        path.join(__dirname, 'artillery-config.yml'),
        'consultation-workflow-load'
      );

      // Database-specific load test
      await this.runTest(
        path.join(__dirname, 'database-load-test.yml'),
        'database-performance-load'
      );

      // Generate final report
      const finalReport = await this.generateFinalReport();
      
      // Exit with appropriate code
      const hasFailures = finalReport.summary.failedTests > 0;
      process.exit(hasFailures ? 1 : 0);
      
    } catch (error) {
      console.error('❌ Load test suite failed:', error);
      process.exit(1);
    }
  }
}

// Run if called directly
if (require.main === module) {
  const runner = new LoadTestRunner();
  runner.run();
}

module.exports = LoadTestRunner;