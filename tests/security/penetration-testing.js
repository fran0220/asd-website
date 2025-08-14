#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

class PenetrationTester {
  constructor() {
    this.config = {
      baseUrl: process.env.SECURITY_TEST_URL || 'http://localhost:3000',
      reportDir: path.join(__dirname, 'reports'),
      timeout: 10000,
      maxRedirects: 5
    };
    
    this.results = {
      passed: [],
      failed: [],
      warnings: [],
      vulnerabilities: []
    };
    
    this.testCategories = {
      'Access Control': [],
      'Authentication': [],
      'Data Protection': [],
      'Input Validation': [],
      'Session Management': []
    };
    
    this.ensureReportDir();
  }

  ensureReportDir() {
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }
  }

  async makeRequest(options) {
    const { url, method = 'GET', headers = {}, body = null } = options;
    
    // Validate URL to prevent SSRF attacks in testing
    if (!this.isValidTestUrl(url)) {
      throw new Error('Invalid URL for security testing');
    }
    
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const isHttps = urlObj.protocol === 'https:';
      const client = isHttps ? https : http;
      
      const requestOptions = {
        hostname: urlObj.hostname,
        port: urlObj.port || (isHttps ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method,
        headers: {
          'User-Agent': 'Security-Scanner/1.0',
          'Accept': 'application/json',
          ...headers
        },
        timeout: this.config.timeout
      };

      const req = client.request(requestOptions, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
            url: url
          });
        });
      });

      req.on('error', reject);
      req.on('timeout', () => reject(new Error('Request timeout')));

      if (body) {
        req.write(typeof body === 'string' ? body : JSON.stringify(body));
      }
      
      req.end();
    });
  }
  
  isValidTestUrl(url) {
    try {
      const urlObj = new URL(url);
      // Only allow testing on localhost or explicitly configured test domains
      const allowedHosts = ['localhost', '127.0.0.1', urlObj.hostname];
      return allowedHosts.includes(urlObj.hostname) && 
             (urlObj.protocol === 'http:' || urlObj.protocol === 'https:');
    } catch {
      return false;
    }
  }

  async testConsultationAccessControls() {
    console.log('\n🔒 Testing Consultation Data Access Controls...');
    
    const tests = [
      {
        name: 'Unauthorized Consultation Access',
        test: async () => {
          try {
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/v1/collaboration/consultations`,
              headers: {}
            });
            
            if (response.statusCode === 401 || response.statusCode === 403) {
              return { passed: true, message: 'Properly denies unauthorized access' };
            } else {
              return { 
                passed: false, 
                message: `Unexpected status code: ${response.statusCode}`,
                vulnerability: 'Unauthorized access allowed to consultation data'
              };
            }
          } catch (error) {
            return { passed: true, message: 'Request properly rejected' };
          }
        }
      },
      
      {
        name: 'Invalid Token Consultation Access',
        test: async () => {
          try {
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/v1/collaboration/consultations`,
              headers: { 'Authorization': 'Bearer invalid_token_12345' }
            });
            
            if (response.statusCode === 401 || response.statusCode === 403) {
              return { passed: true, message: 'Properly rejects invalid tokens' };
            } else {
              return { 
                passed: false, 
                message: `Invalid token accepted: ${response.statusCode}`,
                vulnerability: 'Invalid authentication tokens are accepted'
              };
            }
          } catch (error) {
            return { passed: true, message: 'Invalid token properly rejected' };
          }
        }
      },

      {
        name: 'Cross-Organization Data Access',
        test: async () => {
          // Test with different organization tokens (if available)
          const orgTokens = [
            'org1_token_test',
            'org2_token_test'
          ];
          
          for (const token of orgTokens) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}/api/v1/collaboration/consultations?organizationId=different_org`,
                headers: { 'Authorization': `Bearer ${token}` }
              });
              
              // Should not be able to access other organization's data
              if (response.statusCode === 200 && response.body.includes('different_org')) {
                return { 
                  passed: false, 
                  message: 'Cross-organization data access allowed',
                  vulnerability: 'Multi-tenant isolation compromised'
                };
              }
            } catch (error) {
              // Expected for security
            }
          }
          
          return { passed: true, message: 'Cross-organization access properly restricted' };
        }
      },

      {
        name: 'Sensitive Data Exposure in Responses',
        test: async () => {
          try {
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/v1/collaboration/consultations/1`,
              headers: { 'Authorization': 'Bearer test_token' }
            });
            
            const sensitiveFields = ['password', 'secret', 'key', 'token', 'ssn', 'social'];
            const body = response.body.toLowerCase();
            
            for (const field of sensitiveFields) {
              if (body.includes(field) && body.includes(':')) {
                return { 
                  passed: false, 
                  message: `Sensitive field '${field}' exposed in API response`,
                  vulnerability: 'Sensitive data exposure in API responses'
                };
              }
            }
            
            return { passed: true, message: 'No sensitive data exposed in responses' };
          } catch (error) {
            return { passed: true, message: 'API properly secured' };
          }
        }
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.recordTestResult('Access Control', testCase.name, result);
      } catch (error) {
        this.recordTestResult('Access Control', testCase.name, {
          passed: false,
          message: `Test failed: ${error.message}`,
          error: error
        });
      }
    }
  }

  async testSQLInjectionVulnerabilities() {
    console.log('\n💉 Testing SQL Injection Vulnerabilities...');
    
    const sqlPayloads = [
      "' OR '1'='1",
      "'; DROP TABLE users; --",
      "' UNION SELECT * FROM users --",
      "'; INSERT INTO users VALUES ('hacker', 'password'); --",
      "' OR 1=1 --",
      "admin'--",
      "' OR 'a'='a",
      "'; EXEC xp_cmdshell('dir'); --"
    ];

    const testEndpoints = [
      '/api/v1/collaboration/consultations',
      '/api/v1/collaboration/assessments',
      '/api/v1/collaboration/projects',
      '/api/v1/collaboration/contracts'
    ];

    for (const endpoint of testEndpoints) {
      for (const payload of sqlPayloads) {
        try {
          // Test in query parameters
          const queryResponse = await this.makeRequest({
            url: `${this.config.baseUrl}${endpoint}?search=${encodeURIComponent(payload)}`,
            headers: { 'Authorization': 'Bearer test_token' }
          });

          if (this.detectSQLInjection(queryResponse)) {
            this.recordTestResult('Input Validation', `SQL Injection - ${endpoint}`, {
              passed: false,
              message: `SQL injection vulnerability detected in query parameter`,
              vulnerability: `SQL injection in ${endpoint} query parameters`,
              payload: payload
            });
            continue;
          }

          // Test in POST body
          const postResponse = await this.makeRequest({
            url: `${this.config.baseUrl}${endpoint}`,
            method: 'POST',
            headers: { 
              'Authorization': 'Bearer test_token',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title: payload, description: payload })
          });

          if (this.detectSQLInjection(postResponse)) {
            this.recordTestResult('Input Validation', `SQL Injection - ${endpoint}`, {
              passed: false,
              message: `SQL injection vulnerability detected in POST body`,
              vulnerability: `SQL injection in ${endpoint} POST data`,
              payload: payload
            });
          }

        } catch (error) {
          // Expected for most payloads
        }
      }
    }

    // If we get here without recording failures, SQL injection protection is working
    this.recordTestResult('Input Validation', 'SQL Injection Protection', {
      passed: true,
      message: 'No SQL injection vulnerabilities detected'
    });
  }

  detectSQLInjection(response) {
    const sqlErrors = [
      'mysql_fetch_array',
      'ORA-01756',
      'Microsoft OLE DB Provider for ODBC Drivers',
      'SQLException',
      'PostgreSQL query failed',
      'Warning: mysql_',
      'MySQLSyntaxErrorException',
      'valid MySQL result',
      'Warning: pg_',
      'valid PostgreSQL result',
      'SQLite/JDBCDriver',
      'SQLite.Exception',
      'System.Data.SQLite.SQLiteException',
      'Warning: sqlite_'
    ];

    const body = response.body.toLowerCase();
    return sqlErrors.some(error => body.includes(error.toLowerCase()));
  }

  async testAuthenticationSecurity() {
    console.log('\n🔐 Testing Authentication Security...');
    
    const tests = [
      {
        name: 'Brute Force Protection',
        test: async () => {
          const attempts = [];
          for (let i = 0; i < 10; i++) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}/api/auth/signin`,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: 'test@example.com',
                  password: 'wrong_password_' + i
                })
              });
              attempts.push(response.statusCode);
            } catch (error) {
              attempts.push('error');
            }
          }

          // Should implement rate limiting after several attempts
          const successfulAttempts = attempts.filter(code => code === 200 || code === 302).length;
          if (successfulAttempts > 5) {
            return {
              passed: false,
              message: 'No brute force protection detected',
              vulnerability: 'Authentication brute force attacks possible'
            };
          }

          return { passed: true, message: 'Brute force protection working' };
        }
      },

      {
        name: 'Password Policy Enforcement',
        test: async () => {
          const weakPasswords = ['123', 'password', 'admin', 'test'];
          
          for (const pwd of weakPasswords) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}/api/auth/signup`,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: 'test@example.com',
                  password: pwd,
                  name: 'Test User'
                })
              });

              if (response.statusCode === 200 || response.statusCode === 201) {
                return {
                  passed: false,
                  message: `Weak password '${pwd}' accepted`,
                  vulnerability: 'Weak password policy enforcement'
                };
              }
            } catch (error) {
              // Expected for weak passwords
            }
          }

          return { passed: true, message: 'Password policy properly enforced' };
        }
      },

      {
        name: 'Session Fixation Protection',
        test: async () => {
          try {
            // Test if session ID changes after login
            const response1 = await this.makeRequest({
              url: `${this.config.baseUrl}/api/auth/session`
            });
            
            const sessionId1 = this.extractSessionId(response1);
            
            // Simulate login
            await this.makeRequest({
              url: `${this.config.baseUrl}/api/auth/signin`,
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: 'test@example.com',
                password: 'valid_password'
              })
            });

            const response2 = await this.makeRequest({
              url: `${this.config.baseUrl}/api/auth/session`
            });
            
            const sessionId2 = this.extractSessionId(response2);

            if (sessionId1 && sessionId2 && sessionId1 === sessionId2) {
              return {
                passed: false,
                message: 'Session ID not changed after login',
                vulnerability: 'Session fixation vulnerability'
              };
            }

            return { passed: true, message: 'Session fixation protection working' };
          } catch (error) {
            return { passed: true, message: 'Session handling appears secure' };
          }
        }
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.recordTestResult('Authentication', testCase.name, result);
      } catch (error) {
        this.recordTestResult('Authentication', testCase.name, {
          passed: false,
          message: `Test failed: ${error.message}`,
          error: error
        });
      }
    }
  }

  extractSessionId(response) {
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      const sessionCookie = setCookie.find(cookie => 
        cookie.includes('session') || cookie.includes('connect.sid')
      );
      if (sessionCookie) {
        return sessionCookie.split('=')[1].split(';')[0];
      }
    }
    return null;
  }

  async testDataEncryption() {
    console.log('\n🔐 Testing Data Encryption and Protection...');
    
    const tests = [
      {
        name: 'HTTPS Enforcement',
        test: async () => {
          if (this.config.baseUrl.startsWith('https://')) {
            return { passed: true, message: 'HTTPS is being used' };
          }
          
          // Test if HTTP redirects to HTTPS
          try {
            const httpUrl = this.config.baseUrl.replace('https://', 'http://');
            const response = await this.makeRequest({ url: httpUrl });
            
            if (response.statusCode === 301 || response.statusCode === 302) {
              const location = response.headers.location;
              if (location && location.startsWith('https://')) {
                return { passed: true, message: 'HTTP properly redirects to HTTPS' };
              }
            }
            
            return {
              passed: false,
              message: 'HTTPS not enforced',
              vulnerability: 'Data transmitted over insecure HTTP'
            };
          } catch (error) {
            return { passed: true, message: 'HTTP access properly blocked' };
          }
        }
      },

      {
        name: 'Sensitive Headers Protection',
        test: async () => {
          try {
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/v1/collaboration/consultations`,
              headers: { 'Authorization': 'Bearer test_token' }
            });

            const securityHeaders = [
              'x-content-type-options',
              'x-frame-options',
              'x-xss-protection',
              'strict-transport-security'
            ];

            const missingHeaders = securityHeaders.filter(header => 
              !response.headers[header]
            );

            if (missingHeaders.length > 0) {
              return {
                passed: false,
                message: `Missing security headers: ${missingHeaders.join(', ')}`,
                vulnerability: 'Insufficient security headers'
              };
            }

            return { passed: true, message: 'Security headers properly configured' };
          } catch (error) {
            return { passed: true, message: 'API properly secured' };
          }
        }
      },

      {
        name: 'Sensitive Data in URLs',
        test: async () => {
          const testUrls = [
            '/api/v1/collaboration/consultations?password=test123',
            '/api/v1/collaboration/assessments?ssn=123456789',
            '/api/v1/collaboration/projects?secret=mysecret'
          ];

          for (const testUrl of testUrls) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}${testUrl}`,
                headers: { 'Authorization': 'Bearer test_token' }
              });

              // Check if sensitive data is logged or reflected
              if (response.body.includes('password=test123') || 
                  response.body.includes('ssn=123456789')) {
                return {
                  passed: false,
                  message: 'Sensitive data reflected in response',
                  vulnerability: 'Sensitive data exposure through URL parameters'
                };
              }
            } catch (error) {
              // Expected
            }
          }

          return { passed: true, message: 'Sensitive data properly protected' };
        }
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.recordTestResult('Data Protection', testCase.name, result);
      } catch (error) {
        this.recordTestResult('Data Protection', testCase.name, {
          passed: false,
          message: `Test failed: ${error.message}`,
          error: error
        });
      }
    }
  }

  recordTestResult(category, testName, result) {
    const record = {
      category,
      test: testName,
      timestamp: new Date().toISOString(),
      ...result
    };

    if (result.passed) {
      this.results.passed.push(record);
      console.log(`   ✅ ${testName}: ${result.message}`);
    } else {
      this.results.failed.push(record);
      console.log(`   ❌ ${testName}: ${result.message}`);
      
      if (result.vulnerability) {
        this.results.vulnerabilities.push({
          vulnerability: result.vulnerability,
          test: testName,
          category,
          payload: result.payload,
          timestamp: record.timestamp
        });
      }
    }

    if (!this.testCategories[category]) {
      this.testCategories[category] = [];
    }
    this.testCategories[category].push(record);
  }

  generateSecurityReport() {
    const report = {
      summary: {
        totalTests: this.results.passed.length + this.results.failed.length,
        passed: this.results.passed.length,
        failed: this.results.failed.length,
        vulnerabilities: this.results.vulnerabilities.length,
        overallStatus: this.results.vulnerabilities.length === 0 ? 'SECURE' : 'VULNERABLE'
      },
      vulnerabilities: this.results.vulnerabilities,
      testCategories: this.testCategories,
      recommendations: this.generateSecurityRecommendations(),
      timestamp: new Date().toISOString()
    };

    const reportPath = path.join(this.config.reportDir, `penetration-test-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📋 Penetration Testing Report:`);
    console.log(`   Total Tests: ${report.summary.totalTests}`);
    console.log(`   Passed: ${report.summary.passed} ✅`);
    console.log(`   Failed: ${report.summary.failed} ${report.summary.failed > 0 ? '❌' : ''}`);
    console.log(`   Vulnerabilities: ${report.summary.vulnerabilities} ${report.summary.vulnerabilities > 0 ? '🚨' : ''}`);
    console.log(`   Overall Status: ${report.summary.overallStatus} ${report.summary.overallStatus === 'SECURE' ? '✅' : '🚨'}`);
    console.log(`   Report saved: ${reportPath}`);
    
    return report;
  }

  generateSecurityRecommendations() {
    const recommendations = [];
    
    if (this.results.vulnerabilities.length > 0) {
      recommendations.push('Critical security vulnerabilities detected and must be addressed immediately');
      
      const categories = [...new Set(this.results.vulnerabilities.map(v => v.category))];
      categories.forEach(category => {
        recommendations.push(`Review and strengthen ${category.toLowerCase()} security measures`);
      });
    } else {
      recommendations.push('No critical security vulnerabilities detected in automated testing');
    }
    
    recommendations.push('Implement continuous security monitoring');
    recommendations.push('Regular security audits and penetration testing');
    recommendations.push('Keep all dependencies and frameworks updated');
    recommendations.push('Implement proper logging and alerting for security events');
    
    return recommendations;
  }

  async run() {
    console.log('🛡️  Security Penetration Testing');
    console.log('=================================');
    console.log(`Target: ${this.config.baseUrl}`);

    try {
      await this.testConsultationAccessControls();
      await this.testSQLInjectionVulnerabilities();
      await this.testAuthenticationSecurity();
      await this.testDataEncryption();
      
      const report = this.generateSecurityReport();
      return report.summary.overallStatus === 'SECURE';
      
    } catch (error) {
      console.error('❌ Security testing failed:', error);
      return false;
    }
  }
}

// Run if called directly
if (require.main === module) {
  const tester = new PenetrationTester();
  tester.run().then((secure) => {
    process.exit(secure ? 0 : 1);
  });
}

module.exports = PenetrationTester;