#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class ConcurrentUserTest {
  constructor() {
    this.testConfig = {
      targetUsers: 500,
      maxUsers: 600,
      baseUrl: process.env.LOAD_TEST_URL || 'http://localhost:3000',
      testDuration: 600, // 10 minutes
      reportDir: path.join(__dirname, 'reports'),
      thresholds: {
        maxResponseTime: 2000,
        maxErrorRate: 5,
        minSuccessRate: 95
      }
    };
    
    this.results = [];
    this.metrics = {
      concurrent_users: [],
      response_times: [],
      error_rates: [],
      throughput: []
    };
    
    this.ensureReportDir();
  }

  ensureReportDir() {
    if (!fs.existsSync(this.testConfig.reportDir)) {
      fs.mkdirSync(this.testConfig.reportDir, { recursive: true });
    }
  }

  generateConcurrentUserConfig(userCount) {
    const config = {
      config: {
        target: this.testConfig.baseUrl,
        phases: [
          {
            duration: 60,
            arrivalRate: Math.floor(userCount / 6), // Ramp up over 1 minute
            rampTo: Math.floor(userCount / 2),
            name: "Ramp-up phase"
          },
          {
            duration: 300, // 5 minutes sustained load
            arrivalRate: userCount,
            name: `Sustained ${userCount} concurrent users`
          },
          {
            duration: 60,
            arrivalRate: userCount,
            rampTo: Math.floor(userCount / 6),
            name: "Ramp-down phase"
          }
        ],
        processor: './artillery-processor.js',
        engines: {
          http: {
            timeout: 30000,
            pool: userCount + 100
          }
        }
      },
      scenarios: [
        {
          name: "Concurrent User Simulation",
          weight: 100,
          flow: [
            { function: "setAuthToken" },
            // Simulate real user behavior patterns
            {
              get: {
                url: "/api/v1/collaboration/consultations",
                name: "User Dashboard Load",
                qs: {
                  limit: 20,
                  status: "active"
                }
              }
            },
            { think: 3 }, // User reading time
            {
              post: {
                url: "/api/v1/collaboration/consultations",
                name: "Create New Consultation",
                json: {
                  title: "User {{ userId }} Consultation {{ $randomString() }}",
                  organizationId: "{{ organizationId }}",
                  professionalId: "{{ professionalId }}",
                  scheduledAt: "{{ $randomFutureDate() }}"
                },
                capture: [
                  { json: "$.id", as: "consultationId" }
                ]
              }
            },
            { think: 2 },
            {
              get: {
                url: "/api/v1/collaboration/consultations/{{ consultationId }}",
                name: "View Consultation Details"
              }
            },
            { think: 5 }, // User interaction time
            {
              post: {
                url: "/api/v1/collaboration/assessments",
                name: "Create Assessment",
                json: {
                  consultationId: "{{ consultationId }}",
                  templateType: "basic",
                  clientAge: "{{ $randomInt(5, 65) }}"
                }
              }
            }
          ]
        }
      ],
      before: {
        flow: [
          { function: "setupTestEnvironment" }
        ]
      },
      after: {
        flow: [
          { function: "cleanupTestEnvironment" }
        ]
      }
    };

    return config;
  }

  async runConcurrentUserTest(userCount) {
    console.log(`\n🔥 Testing ${userCount} concurrent users...`);
    
    const config = this.generateConcurrentUserConfig(userCount);
    const configFile = path.join(__dirname, `concurrent-${userCount}-users.yml`);
    const reportFile = path.join(this.testConfig.reportDir, `concurrent-${userCount}-users-${Date.now()}.json`);
    
    // Write temporary config file
    const yaml = this.convertToYaml(config);
    fs.writeFileSync(configFile, yaml);
    
    try {
      const result = await this.executeArtilleryTest(configFile, reportFile);
      
      // Clean up temporary config file
      fs.unlinkSync(configFile);
      
      return result;
    } catch (error) {
      // Clean up temporary config file even on error
      if (fs.existsSync(configFile)) {
        fs.unlinkSync(configFile);
      }
      throw error;
    }
  }

  convertToYaml(config) {
    // Simple YAML conversion for Artillery config
    let yaml = 'config:\n';
    yaml += `  target: '${config.config.target}'\n`;
    yaml += '  phases:\n';
    
    config.config.phases.forEach(phase => {
      yaml += `    - duration: ${phase.duration}\n`;
      yaml += `      arrivalRate: ${phase.arrivalRate}\n`;
      if (phase.rampTo) yaml += `      rampTo: ${phase.rampTo}\n`;
      yaml += `      name: "${phase.name}"\n`;
    });
    
    yaml += `  processor: '${config.config.processor}'\n`;
    yaml += '  engines:\n';
    yaml += '    http:\n';
    yaml += `      timeout: ${config.config.engines.http.timeout}\n`;
    yaml += `      pool: ${config.config.engines.http.pool}\n`;
    
    yaml += '\nscenarios:\n';
    config.scenarios.forEach(scenario => {
      yaml += `  - name: "${scenario.name}"\n`;
      yaml += `    weight: ${scenario.weight}\n`;
      yaml += '    flow:\n';
      scenario.flow.forEach(step => {
        if (step.function) {
          yaml += `      - function: "${step.function}"\n`;
        } else if (step.think) {
          yaml += `      - think: ${step.think}\n`;
        } else if (step.get) {
          yaml += '      - get:\n';
          yaml += `          url: "${step.get.url}"\n`;
          yaml += `          name: "${step.get.name}"\n`;
          if (step.get.qs) {
            yaml += '          qs:\n';
            Object.entries(step.get.qs).forEach(([key, value]) => {
              yaml += `            ${key}: "${value}"\n`;
            });
          }
        } else if (step.post) {
          yaml += '      - post:\n';
          yaml += `          url: "${step.post.url}"\n`;
          yaml += `          name: "${step.post.name}"\n`;
          if (step.post.json) {
            yaml += '          json:\n';
            Object.entries(step.post.json).forEach(([key, value]) => {
              yaml += `            ${key}: "${value}"\n`;
            });
          }
          if (step.post.capture) {
            yaml += '          capture:\n';
            step.post.capture.forEach(capture => {
              yaml += `            - json: "${capture.json}"\n`;
              yaml += `              as: "${capture.as}"\n`;
            });
          }
        }
      });
    });

    yaml += '\nbefore:\n  flow:\n    - function: "setupTestEnvironment"\n';
    yaml += '\nafter:\n  flow:\n    - function: "cleanupTestEnvironment"\n';
    
    return yaml;
  }

  async executeArtilleryTest(configFile, reportFile) {
    return new Promise((resolve, reject) => {
      const args = [
        'run',
        configFile,
        '--output',
        reportFile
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
        process.stdout.write(text);
      });

      artillery.stderr.on('data', (data) => {
        const text = data.toString();
        errorOutput += text;
        process.stderr.write(text);
      });

      artillery.on('close', (code) => {
        const result = {
          exitCode: code,
          output,
          errorOutput,
          reportFile,
          timestamp: new Date().toISOString()
        };

        if (code === 0) {
          this.analyzeTestResults(reportFile, result);
        }

        resolve(result);
      });

      artillery.on('error', (error) => {
        reject(error);
      });
    });
  }

  analyzeTestResults(reportFile, result) {
    try {
      if (fs.existsSync(reportFile)) {
        const reportData = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
        const metrics = this.extractConcurrentUserMetrics(reportData);
        result.metrics = metrics;
        
        console.log(`\n📊 Concurrent User Test Results:`);
        console.log(`   Simulated Users: ${metrics.simulatedUsers}`);
        console.log(`   Response Time (p95): ${metrics.responseTime.p95}ms`);
        console.log(`   Error Rate: ${metrics.errorRate}%`);
        console.log(`   Success Rate: ${metrics.successRate}%`);
        console.log(`   Total Requests: ${metrics.totalRequests}`);
        
        this.validateConcurrentUserThresholds(metrics);
      }
    } catch (error) {
      console.warn(`⚠️  Could not analyze concurrent user test results:`, error.message);
    }
  }

  extractConcurrentUserMetrics(reportData) {
    const summary = reportData.aggregate;
    const counters = summary.counters || {};
    const summaries = summary.summaries || {};
    
    const totalRequests = counters['http.requests'] || 0;
    const totalErrors = counters['errors.total'] || 0;
    const successfulRequests = totalRequests - totalErrors;
    
    return {
      simulatedUsers: Math.floor(totalRequests / (this.testConfig.testDuration / 60)), // Approximate concurrent users
      responseTime: {
        p50: summaries['http.response_time']?.p50 || 0,
        p95: summaries['http.response_time']?.p95 || 0,
        p99: summaries['http.response_time']?.p99 || 0,
        max: summaries['http.response_time']?.max || 0
      },
      errorRate: totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0,
      successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
      totalRequests,
      totalErrors,
      throughput: totalRequests / (reportData.duration || 1)
    };
  }

  validateConcurrentUserThresholds(metrics) {
    const issues = [];
    
    if (metrics.responseTime.p95 > this.testConfig.thresholds.maxResponseTime) {
      issues.push(`P95 response time (${metrics.responseTime.p95}ms) exceeds threshold`);
    }
    
    if (metrics.errorRate > this.testConfig.thresholds.maxErrorRate) {
      issues.push(`Error rate (${metrics.errorRate}%) exceeds threshold`);
    }
    
    if (metrics.successRate < this.testConfig.thresholds.minSuccessRate) {
      issues.push(`Success rate (${metrics.successRate}%) below threshold`);
    }

    if (issues.length > 0) {
      console.warn(`⚠️  Performance issues with concurrent users:`);
      issues.forEach(issue => console.warn(`   - ${issue}`));
      return false;
    } else {
      console.log(`✅ All concurrent user thresholds met`);
      return true;
    }
  }

  async run() {
    console.log('🎯 Concurrent User Testing Suite');
    console.log('================================');
    console.log(`Target: ${this.testConfig.baseUrl}`);
    console.log(`Required: ${this.testConfig.targetUsers}+ concurrent users\n`);

    try {
      // Test incremental user loads
      const userCounts = [100, 250, 400, 500, 550];
      let maxSuccessfulUsers = 0;

      for (const userCount of userCounts) {
        const result = await this.runConcurrentUserTest(userCount);
        this.results.push(result);

        if (result.exitCode === 0 && result.metrics) {
          const isSuccessful = this.validateConcurrentUserThresholds(result.metrics);
          if (isSuccessful) {
            maxSuccessfulUsers = userCount;
          }
        }

        // Stop if we exceed error thresholds
        if (result.metrics && result.metrics.errorRate > this.testConfig.thresholds.maxErrorRate) {
          console.warn(`🛑 Stopping at ${userCount} users due to high error rate`);
          break;
        }
      }

      // Generate final report
      const finalReport = this.generateConcurrentUserReport(maxSuccessfulUsers);
      console.log(`\n📋 Final Concurrent User Test Report:`);
      console.log(`   Maximum Successful Users: ${maxSuccessfulUsers}`);
      console.log(`   Target Requirement: ${this.testConfig.targetUsers} users`);
      console.log(`   Status: ${maxSuccessfulUsers >= this.testConfig.targetUsers ? '✅ PASSED' : '❌ FAILED'}`);
      
      return maxSuccessfulUsers >= this.testConfig.targetUsers;
      
    } catch (error) {
      console.error('❌ Concurrent user test failed:', error);
      return false;
    }
  }

  generateConcurrentUserReport(maxSuccessfulUsers) {
    const report = {
      summary: {
        targetUsers: this.testConfig.targetUsers,
        maxSuccessfulUsers,
        passed: maxSuccessfulUsers >= this.testConfig.targetUsers,
        testResults: this.results,
        timestamp: new Date().toISOString()
      },
      thresholds: this.testConfig.thresholds,
      recommendations: this.generateConcurrentUserRecommendations(maxSuccessfulUsers)
    };

    const reportPath = path.join(this.testConfig.reportDir, `concurrent-user-summary-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    return report;
  }

  generateConcurrentUserRecommendations(maxUsers) {
    const recommendations = [];
    
    if (maxUsers < this.testConfig.targetUsers) {
      recommendations.push('System does not meet 500+ concurrent user requirement');
      recommendations.push('Consider horizontal scaling and load balancing');
      recommendations.push('Optimize database connection pooling');
      recommendations.push('Implement caching strategies for frequently accessed data');
    } else {
      recommendations.push('System successfully supports 500+ concurrent users');
      recommendations.push('Monitor production metrics to ensure sustained performance');
    }

    recommendations.push('Implement real-time monitoring and alerting');
    recommendations.push('Consider auto-scaling capabilities for peak loads');
    
    return recommendations;
  }
}

// Run if called directly
if (require.main === module) {
  const test = new ConcurrentUserTest();
  test.run().then((passed) => {
    process.exit(passed ? 0 : 1);
  });
}

module.exports = ConcurrentUserTest;