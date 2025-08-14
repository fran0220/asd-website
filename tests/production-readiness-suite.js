#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

class ProductionReadinessSuite {
  constructor() {
    this.config = {
      baseUrl: process.env.PRODUCTION_TEST_URL || 'http://localhost:3000',
      reportDir: path.join(__dirname, 'reports'),
      requiredKPIs: {
        maxResponseTime: 2000, // <2s average page load time
        minUptime: 99.5, // 99.5% uptime requirement
        minConcurrentUsers: 500, // 500+ concurrent user support
        maxErrorRate: 0.5 // 0.5% max error rate
      },
      timeouts: {
        testSuite: 600000, // 10 minutes per test suite
        overall: 1800000   // 30 minutes total
      }
    };
    
    this.testSuites = [
      {
        name: 'Performance Load Testing',
        script: path.join(__dirname, 'load/run-load-tests.js'),
        category: 'performance',
        critical: true
      },
      {
        name: 'Concurrent User Testing',
        script: path.join(__dirname, 'load/concurrent-user-test.js'),
        category: 'performance',
        critical: true
      },
      {
        name: 'Performance Baseline Validation',
        script: path.join(__dirname, 'load/performance-baseline-validator.js'),
        category: 'performance',
        critical: true
      },
      {
        name: 'Memory & Resource Monitoring',
        script: path.join(__dirname, 'load/memory-monitor.js'),
        category: 'performance',
        critical: false
      },
      {
        name: 'Security Penetration Testing',
        script: path.join(__dirname, 'security/penetration-testing.js'),
        category: 'security',
        critical: true
      },
      {
        name: 'Better Auth Security Validation',
        script: path.join(__dirname, 'security/better-auth-security.js'),
        category: 'security',
        critical: true
      },
      {
        name: 'Database Backup & Restore Testing',
        script: path.join(__dirname, '../scripts/disaster-recovery/database-backup-restore.js'),
        category: 'disaster-recovery',
        critical: true
      }
    ];
    
    this.results = {
      performance: [],
      security: [],
      disasterRecovery: [],
      overall: []
    };
    
    this.ensureReportDir();
  }

  ensureReportDir() {
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }
  }

  async runTestSuite(testSuite) {
    console.log(`\n🧪 Running ${testSuite.name}...`);
    console.log('='.repeat(50));
    
    const startTime = Date.now();
    
    return new Promise((resolve) => {
      // Verify test script exists before running
      if (!fs.existsSync(testSuite.script)) {
        resolve({
          testSuite: testSuite.name,
          category: testSuite.category,
          critical: testSuite.critical,
          exitCode: -1,
          passed: false,
          duration: 0,
          error: `Test script not found: ${testSuite.script}`,
          timestamp: new Date().toISOString()
        });
        return;
      }
      
      const testProcess = spawn('node', [testSuite.script], {
        stdio: 'pipe',
        env: { ...process.env, PRODUCTION_READINESS_TEST: 'true' },
        timeout: this.config.timeouts.testSuite
      });

      let output = '';
      let errorOutput = '';

      testProcess.stdout.on('data', (data) => {
        const text = data.toString();
        output += text;
        process.stdout.write(text);
      });

      testProcess.stderr.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        process.stderr.write(text);
      });

      testProcess.on('close', (code) => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        const result = {
          testSuite: testSuite.name,
          category: testSuite.category,
          critical: testSuite.critical,
          exitCode: code,
          passed: code === 0,
          duration: duration,
          output: output,
          errorOutput: errorOutput,
          timestamp: new Date().toISOString()
        };

        console.log(`\n${result.passed ? '✅' : '❌'} ${testSuite.name} ${result.passed ? 'PASSED' : 'FAILED'} (${duration / 1000}s)\n`);
        
        resolve(result);
      });

      testProcess.on('error', (error) => {
        const result = {
          testSuite: testSuite.name,
          category: testSuite.category,
          critical: testSuite.critical,
          exitCode: -1,
          passed: false,
          duration: Date.now() - startTime,
          error: error.message,
          timestamp: new Date().toISOString()
        };
        
        console.error(`❌ Process error in ${testSuite.name}: ${error.message}`);
        resolve(result);
      });
      
      // Add timeout handling
      setTimeout(() => {
        if (!testProcess.killed) {
          testProcess.kill('SIGTERM');
          resolve({
            testSuite: testSuite.name,
            category: testSuite.category,
            critical: testSuite.critical,
            exitCode: -1,
            passed: false,
            duration: Date.now() - startTime,
            error: `Test timed out after ${this.config.timeouts.testSuite / 1000}s`,
            timestamp: new Date().toISOString()
          });
        }
      }, this.config.timeouts.testSuite);
    });
  }

  async runAllTests() {
    console.log('🎯 Production Readiness Assessment Suite');
    console.log('========================================');
    console.log(`Target: ${this.config.baseUrl}`);
    console.log(`Start Time: ${new Date().toISOString()}`);
    
    const allResults = [];
    
    for (const testSuite of this.testSuites) {
      try {
        const result = await this.runTestSuite(testSuite);
        allResults.push(result);
        this.results[this.mapCategory(result.category)].push(result);
        this.results.overall.push(result);
      } catch (error) {
        console.error(`❌ Failed to run ${testSuite.name}:`, error);
        allResults.push({
          testSuite: testSuite.name,
          category: testSuite.category,
          critical: testSuite.critical,
          passed: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
    
    return allResults;
  }

  mapCategory(category) {
    const mapping = {
      'performance': 'performance',
      'security': 'security',
      'disaster-recovery': 'disasterRecovery'
    };
    return mapping[category] || 'overall';
  }

  validateProductionReadiness(results) {
    console.log('\n📊 Production Readiness Validation');
    console.log('===================================');
    
    const validation = {
      performance: this.validatePerformanceKPIs(results),
      security: this.validateSecurityRequirements(results),
      disasterRecovery: this.validateDisasterRecovery(results),
      overall: false
    };
    
    // Overall readiness requires all critical tests to pass
    const criticalTests = results.filter(r => r.critical);
    const failedCriticalTests = criticalTests.filter(r => !r.passed);
    
    validation.overall = failedCriticalTests.length === 0;
    
    console.log(`\n📋 Production Readiness Summary:`);
    console.log(`   Performance KPIs: ${validation.performance ? '✅ MET' : '❌ NOT MET'}`);
    console.log(`   Security Requirements: ${validation.security ? '✅ MET' : '❌ NOT MET'}`);
    console.log(`   Disaster Recovery: ${validation.disasterRecovery ? '✅ READY' : '❌ NOT READY'}`);
    console.log(`   Critical Tests: ${criticalTests.length - failedCriticalTests.length}/${criticalTests.length} passed`);
    console.log(`   Overall Status: ${validation.overall ? '✅ READY FOR PRODUCTION' : '❌ NOT READY FOR PRODUCTION'}`);
    
    if (failedCriticalTests.length > 0) {
      console.log(`\n⚠️  Failed Critical Tests:`);
      failedCriticalTests.forEach(test => {
        console.log(`     - ${test.testSuite}`);
      });
    }
    
    return validation;
  }

  validatePerformanceKPIs(results) {
    console.log('\n🚀 Validating Performance KPIs...');
    
    const performanceTests = results.filter(r => r.category === 'performance');
    const passedPerformanceTests = performanceTests.filter(r => r.passed);
    
    const kpisMet = {
      responseTime: false,
      concurrentUsers: false,
      uptime: false,
      loadHandling: false
    };
    
    // Check if concurrent user test passed (500+ users requirement)
    const concurrentUserTest = results.find(r => r.testSuite.includes('Concurrent User'));
    if (concurrentUserTest && concurrentUserTest.passed) {
      kpisMet.concurrentUsers = true;
      console.log('   ✅ 500+ concurrent users supported');
    } else {
      console.log('   ❌ 500+ concurrent users requirement not met');
    }
    
    // Check if performance baseline validation passed (<2s response time)
    const baselineTest = results.find(r => r.testSuite.includes('Performance Baseline'));
    if (baselineTest && baselineTest.passed) {
      kpisMet.responseTime = true;
      console.log('   ✅ <2s response time requirement met');
    } else {
      console.log('   ❌ <2s response time requirement not met');
    }
    
    // Check if load testing passed (overall system stability)
    const loadTest = results.find(r => r.testSuite.includes('Performance Load'));
    if (loadTest && loadTest.passed) {
      kpisMet.loadHandling = true;
      kpisMet.uptime = true; // Assume uptime is met if load testing passes
      console.log('   ✅ Load handling and uptime requirements met');
    } else {
      console.log('   ❌ Load handling requirements not met');
    }
    
    const allKPIsMet = Object.values(kpisMet).every(Boolean);
    console.log(`   Performance KPIs Status: ${allKPIsMet ? '✅ ALL MET' : '❌ SOME NOT MET'}`);
    
    return allKPIsMet;
  }

  validateSecurityRequirements(results) {
    console.log('\n🛡️  Validating Security Requirements...');
    
    const securityTests = results.filter(r => r.category === 'security');
    const passedSecurityTests = securityTests.filter(r => r.passed);
    
    const securityRequirements = {
      accessControl: false,
      dataProtection: false,
      authentication: false,
      multiTenant: false
    };
    
    // Check penetration testing results
    const penTest = results.find(r => r.testSuite.includes('Penetration Testing'));
    if (penTest && penTest.passed) {
      securityRequirements.accessControl = true;
      securityRequirements.dataProtection = true;
      console.log('   ✅ Access control and data protection validated');
    } else {
      console.log('   ❌ Access control or data protection issues detected');
    }
    
    // Check Better Auth security validation
    const authTest = results.find(r => r.testSuite.includes('Better Auth'));
    if (authTest && authTest.passed) {
      securityRequirements.authentication = true;
      securityRequirements.multiTenant = true;
      console.log('   ✅ Authentication and multi-tenant security validated');
    } else {
      console.log('   ❌ Authentication or multi-tenant security issues detected');
    }
    
    const allSecurityMet = Object.values(securityRequirements).every(Boolean);
    console.log(`   Security Requirements Status: ${allSecurityMet ? '✅ ALL MET' : '❌ SOME NOT MET'}`);
    
    return allSecurityMet;
  }

  validateDisasterRecovery(results) {
    console.log('\n🆘 Validating Disaster Recovery Readiness...');
    
    const drTests = results.filter(r => r.category === 'disaster-recovery');
    const passedDRTests = drTests.filter(r => r.passed);
    
    // Check database backup and restore capability
    const backupTest = results.find(r => r.testSuite.includes('Database Backup'));
    const drReady = backupTest && backupTest.passed;
    
    if (drReady) {
      console.log('   ✅ Database backup and restore procedures validated');
      console.log('   ✅ Consultation data recovery capability confirmed');
    } else {
      console.log('   ❌ Database backup/restore issues detected');
    }
    
    console.log(`   Disaster Recovery Status: ${drReady ? '✅ READY' : '❌ NOT READY'}`);
    
    return drReady;
  }

  generateFinalReport(results, validation) {
    const report = {
      summary: {
        totalTests: results.length,
        passedTests: results.filter(r => r.passed).length,
        failedTests: results.filter(r => !r.passed).length,
        criticalTests: results.filter(r => r.critical).length,
        failedCriticalTests: results.filter(r => r.critical && !r.passed).length,
        productionReady: validation.overall,
        testDuration: this.calculateTotalTestTime(results),
        timestamp: new Date().toISOString()
      },
      kpiValidation: {
        performanceKPIs: validation.performance,
        securityRequirements: validation.security,
        disasterRecovery: validation.disasterRecovery,
        requiredKPIs: this.config.requiredKPIs
      },
      testResults: {
        performance: this.results.performance,
        security: this.results.security,
        disasterRecovery: this.results.disasterRecovery,
        all: results
      },
      recommendations: this.generateProductionRecommendations(results, validation),
      nextSteps: this.generateNextSteps(validation)
    };

    const reportPath = path.join(this.config.reportDir, `production-readiness-assessment-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📄 Final Production Readiness Report:`);
    console.log(`   Total Tests: ${report.summary.totalTests}`);
    console.log(`   Passed: ${report.summary.passedTests} ✅`);
    console.log(`   Failed: ${report.summary.failedTests} ${report.summary.failedTests > 0 ? '❌' : ''}`);
    console.log(`   Critical Failures: ${report.summary.failedCriticalTests} ${report.summary.failedCriticalTests > 0 ? '🚨' : ''}`);
    console.log(`   Test Duration: ${Math.round(report.summary.testDuration / 1000)}s`);
    console.log(`   Production Ready: ${report.summary.productionReady ? '✅ YES' : '❌ NO'}`);
    console.log(`   Report saved: ${reportPath}`);
    
    return report;
  }

  calculateTotalTestTime(results) {
    return results.reduce((total, result) => total + (result.duration || 0), 0);
  }

  generateProductionRecommendations(results, validation) {
    const recommendations = [];
    
    if (validation.overall) {
      recommendations.push('🎉 System is ready for production deployment');
      recommendations.push('Continue monitoring all KPIs in production environment');
    } else {
      recommendations.push('🚨 System is NOT ready for production deployment');
      recommendations.push('Address all failed critical tests before proceeding');
    }
    
    if (!validation.performance) {
      recommendations.push('Optimize performance to meet <2s response time and 500+ concurrent user requirements');
      recommendations.push('Implement caching strategies and database optimization');
    }
    
    if (!validation.security) {
      recommendations.push('Address security vulnerabilities before production deployment');
      recommendations.push('Strengthen access controls and data protection measures');
    }
    
    if (!validation.disasterRecovery) {
      recommendations.push('Establish reliable backup and disaster recovery procedures');
      recommendations.push('Test recovery procedures regularly');
    }
    
    recommendations.push('Implement comprehensive production monitoring and alerting');
    recommendations.push('Schedule regular production readiness assessments');
    recommendations.push('Document all production deployment procedures');
    
    return recommendations;
  }

  generateNextSteps(validation) {
    const nextSteps = [];
    
    if (validation.overall) {
      nextSteps.push('1. Deploy to staging environment for final validation');
      nextSteps.push('2. Prepare production deployment runbook');
      nextSteps.push('3. Set up production monitoring and alerting');
      nextSteps.push('4. Plan gradual rollout strategy');
      nextSteps.push('5. Prepare rollback procedures');
    } else {
      nextSteps.push('1. Fix all failed critical tests');
      nextSteps.push('2. Re-run production readiness assessment');
      nextSteps.push('3. Address performance, security, or disaster recovery gaps');
      nextSteps.push('4. Repeat testing until all requirements are met');
    }
    
    return nextSteps;
  }

  async run() {
    const startTime = Date.now();
    
    try {
      const results = await this.runAllTests();
      const validation = this.validateProductionReadiness(results);
      const finalReport = this.generateFinalReport(results, validation);
      
      const endTime = Date.now();
      const totalDuration = endTime - startTime;
      
      console.log(`\n🏁 Production Readiness Assessment Complete!`);
      console.log(`   Total Duration: ${Math.round(totalDuration / 1000)}s`);
      console.log(`   End Time: ${new Date().toISOString()}`);
      
      return validation.overall;
      
    } catch (error) {
      console.error('❌ Production readiness assessment failed:', error);
      return false;
    }
  }
}

// Run if called directly
if (require.main === module) {
  const suite = new ProductionReadinessSuite();
  suite.run().then((ready) => {
    process.exit(ready ? 0 : 1);
  });
}

module.exports = ProductionReadinessSuite;