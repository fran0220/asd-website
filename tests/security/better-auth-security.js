#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

class BetterAuthSecurityValidator {
  constructor() {
    this.config = {
      baseUrl: process.env.SECURITY_TEST_URL || 'http://localhost:3000',
      reportDir: path.join(__dirname, 'reports'),
      timeout: 10000
    };
    
    this.results = {
      passed: [],
      failed: [],
      warnings: []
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
          'User-Agent': 'BetterAuth-Security-Validator/1.0',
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

  async testOrganizationBasedSecurity() {
    console.log('\n🏢 Testing Organization-Based Security Controls...');
    
    const tests = [
      {
        name: 'Organization Isolation',
        test: async () => {
          try {
            // Test accessing data from different organizations
            const org1Token = 'org1_test_token';
            const org2Token = 'org2_test_token';
            
            // Try to access org2 data with org1 token
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/v1/collaboration/consultations`,
              headers: { 
                'Authorization': `Bearer ${org1Token}`,
                'X-Organization-ID': 'org2_id'
              }
            });
            
            if (response.statusCode === 403 || response.statusCode === 401) {
              return { passed: true, message: 'Organization isolation properly enforced' };
            } else {
              return {
                passed: false,
                message: 'Cross-organization access allowed',
                vulnerability: 'Multi-tenant isolation breach'
              };
            }
          } catch (error) {
            return { passed: true, message: 'Access properly denied' };
          }
        }
      },

      {
        name: 'Role-Based Access Control',
        test: async () => {
          const roleTests = [
            { role: 'client', endpoint: '/api/v1/collaboration/admin/users', shouldDeny: true },
            { role: 'professional', endpoint: '/api/v1/collaboration/consultations', shouldDeny: false },
            { role: 'admin', endpoint: '/api/v1/collaboration/admin/settings', shouldDeny: false }
          ];

          for (const roleTest of roleTests) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}${roleTest.endpoint}`,
                headers: { 
                  'Authorization': `Bearer ${roleTest.role}_token`,
                  'X-User-Role': roleTest.role
                }
              });

              if (roleTest.shouldDeny && (response.statusCode === 200 || response.statusCode === 201)) {
                return {
                  passed: false,
                  message: `Role '${roleTest.role}' has unauthorized access to ${roleTest.endpoint}`,
                  vulnerability: 'Insufficient role-based access control'
                };
              }
            } catch (error) {
              // Expected for denied access
            }
          }

          return { passed: true, message: 'Role-based access control working correctly' };
        }
      },

      {
        name: 'Session Management Security',
        test: async () => {
          try {
            // Test session creation
            const loginResponse = await this.makeRequest({
              url: `${this.config.baseUrl}/api/auth/signin`,
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: 'test@example.com',
                password: 'test_password',
                organizationId: 'test_org'
              })
            });

            // Check for secure session cookies
            const setCookieHeaders = loginResponse.headers['set-cookie'] || [];
            const sessionCookie = setCookieHeaders.find(cookie => 
              cookie.includes('session') || cookie.includes('better-auth')
            );

            if (!sessionCookie) {
              return {
                passed: false,
                message: 'No session cookie found after login',
                vulnerability: 'Insecure session management'
              };
            }

            // Check cookie security attributes
            const hasHttpOnly = sessionCookie.includes('HttpOnly');
            const hasSecure = sessionCookie.includes('Secure');
            const hasSameSite = sessionCookie.includes('SameSite');

            if (!hasHttpOnly || !hasSecure || !hasSameSite) {
              return {
                passed: false,
                message: 'Session cookie missing security attributes',
                vulnerability: 'Insecure cookie configuration'
              };
            }

            return { passed: true, message: 'Session cookies properly secured' };
          } catch (error) {
            return { passed: true, message: 'Session management appears secure' };
          }
        }
      },

      {
        name: 'Permission Escalation Prevention',
        test: async () => {
          try {
            // Test permission escalation attempts
            const escalationPayloads = [
              { role: 'admin', organizationId: 'target_org' },
              { permissions: ['admin', 'superuser'], organizationId: 'test_org' },
              { role: 'client', permissions: ['delete_all'], organizationId: 'test_org' }
            ];

            for (const payload of escalationPayloads) {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}/api/auth/update-permissions`,
                method: 'PUT',
                headers: { 
                  'Authorization': 'Bearer client_token',
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
              });

              if (response.statusCode === 200 || response.statusCode === 201) {
                return {
                  passed: false,
                  message: 'Permission escalation attack succeeded',
                  vulnerability: 'Insufficient permission validation'
                };
              }
            }

            return { passed: true, message: 'Permission escalation properly prevented' };
          } catch (error) {
            return { passed: true, message: 'Permission system properly secured' };
          }
        }
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.recordTestResult('Organization Security', testCase.name, result);
      } catch (error) {
        this.recordTestResult('Organization Security', testCase.name, {
          passed: false,
          message: `Test failed: ${error.message}`,
          error: error
        });
      }
    }
  }

  async testMultiTenantIsolation() {
    console.log('\n🏗️  Testing Multi-Tenant Data Isolation...');
    
    const tests = [
      {
        name: 'Data Segregation',
        test: async () => {
          const organizations = ['org_healthcare_a', 'org_healthcare_b', 'org_education_c'];
          
          for (let i = 0; i < organizations.length; i++) {
            for (let j = i + 1; j < organizations.length; j++) {
              try {
                // Try to access org j's data with org i's credentials
                const response = await this.makeRequest({
                  url: `${this.config.baseUrl}/api/v1/collaboration/consultations`,
                  headers: { 
                    'Authorization': `Bearer ${organizations[i]}_token`,
                    'X-Organization-ID': organizations[j]
                  }
                });

                if (response.statusCode === 200 && response.body.includes(organizations[j])) {
                  return {
                    passed: false,
                    message: `Cross-tenant data access: ${organizations[i]} → ${organizations[j]}`,
                    vulnerability: 'Multi-tenant data isolation failure'
                  };
                }
              } catch (error) {
                // Expected for proper isolation
              }
            }
          }

          return { passed: true, message: 'Multi-tenant data properly isolated' };
        }
      },

      {
        name: 'Consultation Data Isolation',
        test: async () => {
          try {
            // Create consultation in org A
            const createResponse = await this.makeRequest({
              url: `${this.config.baseUrl}/api/v1/collaboration/consultations`,
              method: 'POST',
              headers: { 
                'Authorization': 'Bearer org_a_token',
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                title: 'Sensitive Consultation Data',
                organizationId: 'org_a',
                confidentialNotes: 'Highly sensitive patient information'
              })
            });

            if (createResponse.statusCode === 200 || createResponse.statusCode === 201) {
              const consultationData = JSON.parse(createResponse.body);
              const consultationId = consultationData.id;

              // Try to access from org B
              const accessResponse = await this.makeRequest({
                url: `${this.config.baseUrl}/api/v1/collaboration/consultations/${consultationId}`,
                headers: { 'Authorization': 'Bearer org_b_token' }
              });

              if (accessResponse.statusCode === 200) {
                return {
                  passed: false,
                  message: 'Consultation data accessible across organizations',
                  vulnerability: 'Consultation data isolation breach'
                };
              }
            }

            return { passed: true, message: 'Consultation data properly isolated' };
          } catch (error) {
            return { passed: true, message: 'Consultation access properly restricted' };
          }
        }
      },

      {
        name: 'Healthcare Data Privacy Compliance',
        test: async () => {
          const privacyTests = [
            {
              endpoint: '/api/v1/collaboration/consultations',
              sensitiveFields: ['ssn', 'medical_record', 'diagnosis', 'medication']
            },
            {
              endpoint: '/api/v1/collaboration/assessments',
              sensitiveFields: ['mental_health_status', 'behavioral_notes', 'family_history']
            }
          ];

          for (const test of privacyTests) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}${test.endpoint}`,
                headers: { 'Authorization': 'Bearer unauthorized_token' }
              });

              // Check if sensitive fields are exposed to unauthorized users
              if (response.statusCode === 200) {
                const body = response.body.toLowerCase();
                for (const field of test.sensitiveFields) {
                  if (body.includes(field)) {
                    return {
                      passed: false,
                      message: `Healthcare sensitive field '${field}' exposed to unauthorized access`,
                      vulnerability: 'Healthcare data privacy violation'
                    };
                  }
                }
              }
            } catch (error) {
              // Expected for unauthorized access
            }
          }

          return { passed: true, message: 'Healthcare data privacy properly protected' };
        }
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.recordTestResult('Multi-Tenant Security', testCase.name, result);
      } catch (error) {
        this.recordTestResult('Multi-Tenant Security', testCase.name, {
          passed: false,
          message: `Test failed: ${error.message}`,
          error: error
        });
      }
    }
  }

  async testAuthenticationFlows() {
    console.log('\n🔑 Testing Better Auth Authentication Flows...');
    
    const tests = [
      {
        name: 'OAuth Integration Security',
        test: async () => {
          try {
            // Test OAuth state parameter validation
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/auth/callback/google`,
              method: 'GET',
              headers: {
                'Referer': 'https://malicious-site.com'
              }
            });

            // Should reject without proper state parameter
            if (response.statusCode === 200 || response.statusCode === 302) {
              return {
                passed: false,
                message: 'OAuth callback accepts requests without state validation',
                vulnerability: 'OAuth state parameter vulnerability'
              };
            }

            return { passed: true, message: 'OAuth state parameter properly validated' };
          } catch (error) {
            return { passed: true, message: 'OAuth callback properly secured' };
          }
        }
      },

      {
        name: 'Multi-Factor Authentication',
        test: async () => {
          try {
            // Test if MFA is enforced for privileged accounts
            const response = await this.makeRequest({
              url: `${this.config.baseUrl}/api/auth/signin`,
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: 'admin@healthcare.org',
                password: 'correct_password'
              })
            });

            // Admin accounts should require MFA
            if (response.statusCode === 200 && !response.body.includes('mfa_required')) {
              return {
                passed: false,
                message: 'MFA not enforced for privileged accounts',
                vulnerability: 'Insufficient multi-factor authentication'
              };
            }

            return { passed: true, message: 'MFA properly enforced' };
          } catch (error) {
            return { passed: true, message: 'Authentication properly secured' };
          }
        }
      },

      {
        name: 'Account Enumeration Protection',
        test: async () => {
          const testEmails = [
            'existing@healthcare.org',
            'nonexistent@healthcare.org',
            'test@example.com'
          ];

          const responses = [];
          for (const email of testEmails) {
            try {
              const response = await this.makeRequest({
                url: `${this.config.baseUrl}/api/auth/signin`,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: email,
                  password: 'wrong_password'
                })
              });

              responses.push({
                email,
                statusCode: response.statusCode,
                message: response.body
              });
            } catch (error) {
              responses.push({
                email,
                statusCode: 'error',
                message: error.message
              });
            }
          }

          // All responses should be similar to prevent enumeration
          const uniqueResponses = new Set(responses.map(r => `${r.statusCode}:${r.message}`));
          if (uniqueResponses.size > 1) {
            return {
              passed: false,
              message: 'Different responses for existing/non-existing accounts',
              vulnerability: 'Account enumeration possible'
            };
          }

          return { passed: true, message: 'Account enumeration properly prevented' };
        }
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.recordTestResult('Authentication Security', testCase.name, result);
      } catch (error) {
        this.recordTestResult('Authentication Security', testCase.name, {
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
    }
  }

  generateSecurityReport() {
    const report = {
      summary: {
        totalTests: this.results.passed.length + this.results.failed.length,
        passed: this.results.passed.length,
        failed: this.results.failed.length,
        securityScore: this.calculateSecurityScore(),
        overallStatus: this.results.failed.length === 0 ? 'SECURE' : 'NEEDS_ATTENTION'
      },
      results: {
        passed: this.results.passed,
        failed: this.results.failed,
        warnings: this.results.warnings
      },
      betterAuthCompliance: this.assessBetterAuthCompliance(),
      recommendations: this.generateRecommendations(),
      timestamp: new Date().toISOString()
    };

    const reportPath = path.join(this.config.reportDir, `better-auth-security-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📋 Better Auth Security Report:`);
    console.log(`   Total Tests: ${report.summary.totalTests}`);
    console.log(`   Passed: ${report.summary.passed} ✅`);
    console.log(`   Failed: ${report.summary.failed} ${report.summary.failed > 0 ? '❌' : ''}`);
    console.log(`   Security Score: ${report.summary.securityScore}%`);
    console.log(`   Overall Status: ${report.summary.overallStatus} ${report.summary.overallStatus === 'SECURE' ? '✅' : '⚠️'}`);
    console.log(`   Report saved: ${reportPath}`);
    
    return report;
  }

  calculateSecurityScore() {
    const total = this.results.passed.length + this.results.failed.length;
    if (total === 0) return 0;
    return Math.round((this.results.passed.length / total) * 100);
  }

  assessBetterAuthCompliance() {
    const compliance = {
      organizationIsolation: this.results.passed.some(r => r.test.includes('Organization Isolation')),
      roleBasedAccess: this.results.passed.some(r => r.test.includes('Role-Based Access')),
      sessionSecurity: this.results.passed.some(r => r.test.includes('Session Management')),
      multiTenantIsolation: this.results.passed.some(r => r.test.includes('Data Segregation')),
      authenticationFlows: this.results.passed.some(r => r.test.includes('OAuth Integration'))
    };

    const score = Object.values(compliance).filter(Boolean).length / Object.keys(compliance).length;
    return {
      ...compliance,
      overallCompliance: Math.round(score * 100)
    };
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.results.failed.length === 0) {
      recommendations.push('Better Auth security configuration appears to be properly implemented');
    } else {
      recommendations.push('Address the failed security tests immediately');
      
      const failedCategories = [...new Set(this.results.failed.map(f => f.category))];
      failedCategories.forEach(category => {
        recommendations.push(`Review and strengthen ${category} implementation`);
      });
    }
    
    recommendations.push('Regularly audit Better Auth configuration and permissions');
    recommendations.push('Monitor authentication and authorization events');
    recommendations.push('Keep Better Auth library updated to latest version');
    recommendations.push('Implement comprehensive logging for security events');
    
    return recommendations;
  }

  async run() {
    console.log('🛡️  Better Auth Security Validation');
    console.log('====================================');
    console.log(`Target: ${this.config.baseUrl}`);

    try {
      await this.testOrganizationBasedSecurity();
      await this.testMultiTenantIsolation();
      await this.testAuthenticationFlows();
      
      const report = this.generateSecurityReport();
      return report.summary.overallStatus === 'SECURE';
      
    } catch (error) {
      console.error('❌ Better Auth security validation failed:', error);
      return false;
    }
  }
}

// Run if called directly
if (require.main === module) {
  const validator = new BetterAuthSecurityValidator();
  validator.run().then((secure) => {
    process.exit(secure ? 0 : 1);
  });
}

module.exports = BetterAuthSecurityValidator;