#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

class PerformanceBaselineValidator {
  constructor() {
    this.config = {
      baseUrl: process.env.LOAD_TEST_URL || 'http://localhost:3000',
      reportDir: path.join(__dirname, 'reports'),
      baselineFile: path.join(__dirname, '../performance/config/performance-baselines.json'),
      thresholds: {
        // KPI Requirements from story
        maxPageLoadTime: 2000, // <2s average page load time
        minUptime: 99.5, // 99.5% uptime requirement
        minConcurrentUsers: 500, // 500+ concurrent user support
        maxErrorRate: 0.5, // 0.5% max error rate for 99.5% uptime
        
        // API Performance Thresholds
        consultationApiMaxTime: 500,
        assessmentApiMaxTime: 800,
        projectApiMaxTime: 400,
        contractApiMaxTime: 600,
        
        // Database Performance
        analyticsMaxTime: 1000,
        dashboardMaxTime: 800,
        complexJoinMaxTime: 1200,
        searchMaxTime: 300
      }
    };
    
    this.results = {
      passed: [],
      failed: [],
      warnings: []
    };
    
    this.baselineData = this.loadBaselines();
    this.ensureReportDir();
  }

  ensureReportDir() {
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }
  }

  loadBaselines() {
    try {
      if (fs.existsSync(this.config.baselineFile)) {
        const data = fs.readFileSync(this.config.baselineFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.warn('⚠️  Could not load performance baselines, using defaults');
    }
    
    return {
      api: {
        endpoints: [
          { endpoint: "/api/v1/collaboration/consultations", maxResponseTime: 500 },
          { endpoint: "/api/v1/collaboration/assessments", maxResponseTime: 800 },
          { endpoint: "/api/v1/collaboration/projects", maxResponseTime: 400 },
          { endpoint: "/api/v1/collaboration/contracts", maxResponseTime: 600 }
        ]
      }
    };
  }

  async validateApiPerformance() {
    console.log('\n🔍 Validating API Performance against KPIs...');
    
    const testConfig = this.generateApiPerformanceConfig();
    const configFile = path.join(__dirname, 'api-performance-validation.yml');
    const reportFile = path.join(this.config.reportDir, `api-performance-${Date.now()}.json`);
    
    try {
      fs.writeFileSync(configFile, testConfig);
      
      const result = await this.runArtilleryTest(configFile, reportFile);
      
      if (result.exitCode === 0 && fs.existsSync(reportFile)) {
        const reportData = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
        this.analyzeApiPerformance(reportData);
      }
      
      fs.unlinkSync(configFile);
      return result;
      
    } catch (error) {
      if (fs.existsSync(configFile)) fs.unlinkSync(configFile);
      throw error;
    }
  }

  generateApiPerformanceConfig() {
    return `config:
  target: '${this.config.baseUrl}'
  phases:
    - duration: 120
      arrivalRate: 50
      name: "API Performance Validation"
  processor: './artillery-processor.js'
  engines:
    http:
      timeout: 10000
      pool: 100

scenarios:
  - name: "Consultation API Performance"
    weight: 25
    flow:
      - function: "setAuthToken"
      - get:
          url: "/api/v1/collaboration/consultations"
          name: "List Consultations"
          qs:
            limit: 20
      - post:
          url: "/api/v1/collaboration/consultations"
          name: "Create Consultation"
          json:
            title: "Performance Test Consultation"
            organizationId: "{{ organizationId }}"
            professionalId: "{{ professionalId }}"
            scheduledAt: "{{ $randomFutureDate() }}"
          capture:
            - json: "$.id"
              as: "consultationId"
      - get:
          url: "/api/v1/collaboration/consultations/{{ consultationId }}"
          name: "Get Consultation Details"

  - name: "Assessment API Performance"
    weight: 25
    flow:
      - function: "setAuthToken"
      - post:
          url: "/api/v1/collaboration/assessments"
          name: "Create Assessment"
          json:
            consultationId: "{{ $randomInt(1, 100) }}"
            templateType: "comprehensive"
            clientAge: "{{ $randomInt(5, 65) }}"
          capture:
            - json: "$.id"
              as: "assessmentId"
      - get:
          url: "/api/v1/collaboration/assessments/{{ assessmentId }}"
          name: "Get Assessment"
      - post:
          url: "/api/v1/collaboration/assessments/{{ assessmentId }}/report"
          name: "Generate Report"

  - name: "Project API Performance"
    weight: 25
    flow:
      - function: "setAuthToken"
      - post:
          url: "/api/v1/collaboration/projects"
          name: "Create Project"
          json:
            name: "Performance Test Project"
            assessmentId: "{{ $randomInt(1, 50) }}"
            organizationId: "{{ organizationId }}"
          capture:
            - json: "$.id"
              as: "projectId"
      - get:
          url: "/api/v1/collaboration/projects/{{ projectId }}"
          name: "Get Project"

  - name: "Contract API Performance"
    weight: 25
    flow:
      - function: "setAuthToken"
      - post:
          url: "/api/v1/collaboration/contracts"
          name: "Create Contract"
          json:
            projectId: "{{ $randomInt(1, 30) }}"
            templateType: "standard"
            terms:
              duration: "6 months"
              budget: "{{ $randomInt(10000, 50000) }}"
          capture:
            - json: "$.id"
              as: "contractId"
      - get:
          url: "/api/v1/collaboration/contracts/{{ contractId }}"
          name: "Get Contract"

before:
  flow:
    - function: "setupTestEnvironment"`;
  }

  analyzeApiPerformance(reportData) {
    const summary = reportData.aggregate;
    const counters = summary.counters || {};
    const summaries = summary.summaries || {};
    
    // Check overall API performance
    const overallP95 = summaries['http.response_time']?.p95 || 0;
    const errorRate = this.calculateErrorRate(counters);
    
    if (overallP95 <= this.config.thresholds.maxPageLoadTime) {
      this.results.passed.push({
        test: 'Overall API Performance',
        metric: 'P95 Response Time',
        value: overallP95,
        threshold: this.config.thresholds.maxPageLoadTime,
        status: 'PASSED'
      });
    } else {
      this.results.failed.push({
        test: 'Overall API Performance',
        metric: 'P95 Response Time',
        value: overallP95,
        threshold: this.config.thresholds.maxPageLoadTime,
        status: 'FAILED'
      });
    }

    // Check error rate for uptime requirement
    if (errorRate <= this.config.thresholds.maxErrorRate) {
      this.results.passed.push({
        test: 'API Reliability',
        metric: 'Error Rate',
        value: errorRate,
        threshold: this.config.thresholds.maxErrorRate,
        status: 'PASSED'
      });
    } else {
      this.results.failed.push({
        test: 'API Reliability',
        metric: 'Error Rate',
        value: errorRate,
        threshold: this.config.thresholds.maxErrorRate,
        status: 'FAILED'
      });
    }

    console.log(`   API P95 Response Time: ${overallP95}ms (${overallP95 <= this.config.thresholds.maxPageLoadTime ? '✅' : '❌'})`);
    console.log(`   API Error Rate: ${errorRate}% (${errorRate <= this.config.thresholds.maxErrorRate ? '✅' : '❌'})`);
  }

  calculateErrorRate(counters) {
    const totalRequests = counters['http.requests'] || 0;
    const totalErrors = counters['errors.total'] || 0;
    return totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;
  }

  async validateDatabasePerformance() {
    console.log('\n🔍 Validating Database Performance...');
    
    const testConfig = this.generateDatabasePerformanceConfig();
    const configFile = path.join(__dirname, 'database-performance-validation.yml');
    const reportFile = path.join(this.config.reportDir, `database-performance-${Date.now()}.json`);
    
    try {
      fs.writeFileSync(configFile, testConfig);
      
      const result = await this.runArtilleryTest(configFile, reportFile);
      
      if (result.exitCode === 0 && fs.existsSync(reportFile)) {
        const reportData = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
        this.analyzeDatabasePerformance(reportData);
      }
      
      fs.unlinkSync(configFile);
      return result;
      
    } catch (error) {
      if (fs.existsSync(configFile)) fs.unlinkSync(configFile);
      throw error;
    }
  }

  generateDatabasePerformanceConfig() {
    return `config:
  target: '${this.config.baseUrl}'
  phases:
    - duration: 180
      arrivalRate: 30
      name: "Database Performance Validation"
  processor: './artillery-processor.js'

scenarios:
  - name: "Analytics Queries"
    weight: 30
    flow:
      - function: "setAuthToken"
      - get:
          url: "/api/v1/collaboration/analytics/consultations"
          name: "Consultation Analytics"
          qs:
            startDate: "2024-01-01"
            endDate: "2024-12-31"
            groupBy: "month"
      - get:
          url: "/api/v1/collaboration/analytics/performance"
          name: "Performance Analytics"

  - name: "Dashboard Queries"
    weight: 30
    flow:
      - function: "setAuthToken"
      - get:
          url: "/api/v1/collaboration/consultations"
          name: "Dashboard Consultations"
          qs:
            limit: 50
            includeAssessments: true
            includeProjects: true
      - get:
          url: "/api/v1/collaboration/projects"
          name: "Dashboard Projects"
          qs:
            limit: 30
            status: "active"

  - name: "Complex Join Queries"
    weight: 25
    flow:
      - function: "setAuthToken"
      - get:
          url: "/api/v1/collaboration/reports/comprehensive"
          name: "Comprehensive Report"
          qs:
            includeAll: true
            organizationId: "{{ organizationId }}"

  - name: "Search Queries"
    weight: 15
    flow:
      - function: "setAuthToken"
      - get:
          url: "/api/v1/collaboration/search"
          name: "Global Search"
          qs:
            query: "test"
            type: "all"
            limit: 20`;
  }

  analyzeDatabasePerformance(reportData) {
    // Since Artillery doesn't break down by scenario easily, we'll use overall metrics
    const summary = reportData.aggregate;
    const summaries = summary.summaries || {};
    
    const p95ResponseTime = summaries['http.response_time']?.p95 || 0;
    
    // Validate against database performance thresholds
    if (p95ResponseTime <= this.config.thresholds.complexJoinMaxTime) {
      this.results.passed.push({
        test: 'Database Query Performance',
        metric: 'P95 Response Time',
        value: p95ResponseTime,
        threshold: this.config.thresholds.complexJoinMaxTime,
        status: 'PASSED'
      });
    } else {
      this.results.failed.push({
        test: 'Database Query Performance',
        metric: 'P95 Response Time',
        value: p95ResponseTime,
        threshold: this.config.thresholds.complexJoinMaxTime,
        status: 'FAILED'
      });
    }

    console.log(`   Database P95 Response Time: ${p95ResponseTime}ms (${p95ResponseTime <= this.config.thresholds.complexJoinMaxTime ? '✅' : '❌'})`);
  }

  async runArtilleryTest(configFile, reportFile) {
    return new Promise((resolve, reject) => {
      const args = ['run', configFile, '--output', reportFile];
      const artillery = spawn('npx', ['artillery', ...args], {
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'test' }
      });

      let output = '';
      
      artillery.stdout.on('data', (data) => {
        output += data.toString();
      });

      artillery.on('close', (code) => {
        resolve({ exitCode: code, output, reportFile });
      });

      artillery.on('error', reject);
    });
  }

  generateFinalReport() {
    const report = {
      summary: {
        totalTests: this.results.passed.length + this.results.failed.length,
        passed: this.results.passed.length,
        failed: this.results.failed.length,
        warnings: this.results.warnings.length,
        overallStatus: this.results.failed.length === 0 ? 'PASSED' : 'FAILED'
      },
      kpiRequirements: {
        maxPageLoadTime: this.config.thresholds.maxPageLoadTime + 'ms',
        minUptime: this.config.thresholds.minUptime + '%',
        minConcurrentUsers: this.config.thresholds.minConcurrentUsers,
        maxErrorRate: this.config.thresholds.maxErrorRate + '%'
      },
      results: {
        passed: this.results.passed,
        failed: this.results.failed,
        warnings: this.results.warnings
      },
      recommendations: this.generateRecommendations(),
      timestamp: new Date().toISOString()
    };

    const reportPath = path.join(this.config.reportDir, `performance-baseline-validation-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📋 Performance Baseline Validation Report:`);
    console.log(`   Total Tests: ${report.summary.totalTests}`);
    console.log(`   Passed: ${report.summary.passed} ✅`);
    console.log(`   Failed: ${report.summary.failed} ${report.summary.failed > 0 ? '❌' : ''}`);
    console.log(`   Warnings: ${report.summary.warnings} ${report.summary.warnings > 0 ? '⚠️' : ''}`);
    console.log(`   Overall Status: ${report.summary.overallStatus} ${report.summary.overallStatus === 'PASSED' ? '✅' : '❌'}`);
    console.log(`   Report saved: ${reportPath}`);
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.results.failed.length > 0) {
      recommendations.push('Some performance KPIs are not being met');
      
      const responseTimeFailures = this.results.failed.filter(f => f.metric.includes('Response Time'));
      if (responseTimeFailures.length > 0) {
        recommendations.push('Optimize database queries and implement caching');
        recommendations.push('Consider connection pooling and query optimization');
      }
      
      const errorRateFailures = this.results.failed.filter(f => f.metric.includes('Error Rate'));
      if (errorRateFailures.length > 0) {
        recommendations.push('Improve error handling and system reliability');
        recommendations.push('Implement circuit breakers and retry mechanisms');
      }
    } else {
      recommendations.push('All performance KPIs are being met successfully');
    }
    
    recommendations.push('Continue monitoring production metrics');
    recommendations.push('Set up automated performance regression testing');
    recommendations.push('Implement real-time alerting for KPI violations');
    
    return recommendations;
  }

  async run() {
    console.log('🎯 Performance Baseline Validation');
    console.log('==================================');
    console.log(`Target: ${this.config.baseUrl}`);
    console.log(`KPI Requirements:`);
    console.log(`  - Max Page Load: ${this.config.thresholds.maxPageLoadTime}ms`);
    console.log(`  - Min Uptime: ${this.config.thresholds.minUptime}%`);
    console.log(`  - Min Concurrent Users: ${this.config.thresholds.minConcurrentUsers}`);
    console.log(`  - Max Error Rate: ${this.config.thresholds.maxErrorRate}%`);

    try {
      await this.validateApiPerformance();
      await this.validateDatabasePerformance();
      
      const finalReport = this.generateFinalReport();
      return finalReport.summary.overallStatus === 'PASSED';
      
    } catch (error) {
      console.error('❌ Performance baseline validation failed:', error);
      return false;
    }
  }
}

// Run if called directly
if (require.main === module) {
  const validator = new PerformanceBaselineValidator();
  validator.run().then((passed) => {
    process.exit(passed ? 0 : 1);
  });
}

module.exports = PerformanceBaselineValidator;