import { test, expect } from '@playwright/test';
import { TestDataService, AuthService } from '../../e2e/services';
import { configLoader, getApiBaseline, ApiBaseline } from '../config/config-loader';

interface PerformanceMetrics {
  endpoint: string;
  method: string;
  responseTime: number;
  statusCode: number;
  timestamp: number;
  requestSize?: number;
  responseSize?: number;
  memoryUsage?: number;
}

test.describe('API Performance Benchmarks', () => {
  let testDataService: TestDataService;
  let authService: AuthService;
  let performanceResults: PerformanceMetrics[] = [];

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    testDataService = new TestDataService(page);
    authService = new AuthService(page);
    await testDataService.createTestOrganizations();
  });

  test.afterAll(async () => {
    // Save performance results
    await savePerformanceResults(performanceResults);
    await generatePerformanceReport(performanceResults);
  });

  test('Authentication endpoint performance', async ({ request }) => {
    const metrics: PerformanceMetrics[] = [];
    
    // Test login endpoint performance
    for (let i = 0; i < 20; i++) {
      const startTime = Date.now();
      const response = await request.post('/api/v1/auth/login', {
        data: {
          email: 'test@example.com',
          password: 'testpassword123'
        }
      });
      const endTime = Date.now();
      
      metrics.push({
        endpoint: '/api/v1/auth/login',
        method: 'POST',
        responseTime: endTime - startTime,
        statusCode: response.status(),
        timestamp: startTime,
        responseSize: (await response.text()).length
      });
    }
    
    // Test session validation performance
    for (let i = 0; i < 50; i++) {
      const startTime = Date.now();
      const response = await request.get('/api/v1/auth/session');
      const endTime = Date.now();
      
      metrics.push({
        endpoint: '/api/v1/auth/session',
        method: 'GET',
        responseTime: endTime - startTime,
        statusCode: response.status(),
        timestamp: startTime,
        responseSize: (await response.text()).length
      });
    }
    
    performanceResults.push(...metrics);
    
    // Analyze performance
    const sessionMetrics = metrics.filter(m => m.endpoint === '/api/v1/auth/session');
    const avgResponseTime = sessionMetrics.reduce((sum, m) => sum + m.responseTime, 0) / sessionMetrics.length;
    const p95ResponseTime = calculatePercentile(sessionMetrics.map(m => m.responseTime), 95);
    
    const baseline = await getApiBaseline('/api/v1/auth/session');
    if (!baseline) {
      throw new Error('No baseline found for /api/v1/auth/session endpoint');
    }
    
    // Performance assertions
    expect(avgResponseTime).toBeLessThan(baseline.maxResponseTime);
    expect(p95ResponseTime).toBeLessThan(baseline.p95ResponseTime);
    
    console.log(`Auth Session - Avg: ${avgResponseTime}ms, P95: ${p95ResponseTime}ms`);
  });

  test('Consultation API performance under load', async ({ request }) => {
    const metrics: PerformanceMetrics[] = [];
    
    // Create test consultation data first
    const testConsultations = await createTestConsultations(request, 10);
    
    // Test consultation listing performance
    const concurrentRequests = 20;
    const requestsPerWorker = 10;
    
    const workers = Array.from({ length: concurrentRequests }, async (_, workerIndex) => {
      const workerMetrics: PerformanceMetrics[] = [];
      
      for (let i = 0; i < requestsPerWorker; i++) {
        const startTime = Date.now();
        const response = await request.get('/api/v1/collaboration/consultations', {
          params: {
            page: '1',
            limit: '20',
            status: 'SCHEDULED'
          }
        });
        const endTime = Date.now();
        
        workerMetrics.push({
          endpoint: '/api/v1/collaboration/consultations',
          method: 'GET',
          responseTime: endTime - startTime,
          statusCode: response.status(),
          timestamp: startTime,
          responseSize: (await response.text()).length
        });
      }
      
      return workerMetrics;
    });
    
    const allWorkerMetrics = await Promise.all(workers);
    const flatMetrics = allWorkerMetrics.flat();
    
    performanceResults.push(...flatMetrics);
    
    // Performance analysis
    const avgResponseTime = flatMetrics.reduce((sum, m) => sum + m.responseTime, 0) / flatMetrics.length;
    const p95ResponseTime = calculatePercentile(flatMetrics.map(m => m.responseTime), 95);
    const throughput = flatMetrics.length / ((Math.max(...flatMetrics.map(m => m.timestamp)) - Math.min(...flatMetrics.map(m => m.timestamp))) / 1000);
    
    const baseline = await getApiBaseline('/api/v1/collaboration/consultations');
    if (!baseline) {
      throw new Error('No baseline found for /api/v1/collaboration/consultations endpoint');
    }
    
    // Performance assertions
    expect(avgResponseTime).toBeLessThan(baseline.maxResponseTime);
    expect(p95ResponseTime).toBeLessThan(baseline.p95ResponseTime);
    expect(throughput).toBeGreaterThan(baseline.minThroughput);
    
    console.log(`Consultations - Avg: ${avgResponseTime}ms, P95: ${p95ResponseTime}ms, Throughput: ${throughput} req/s`);
  });

  test('Assessment creation and processing performance', async ({ request }) => {
    const metrics: PerformanceMetrics[] = [];
    
    // Test assessment creation performance
    for (let i = 0; i < 15; i++) {
      const startTime = Date.now();
      const response = await request.post('/api/v1/collaboration/assessments', {
        data: {
          type: 'COMPREHENSIVE_ASD',
          consultationId: 'test-consultation-id',
          templateId: 'ados-template',
          responses: generateTestAssessmentResponses(),
          metadata: {
            duration: 60,
            assessorId: 'test-professional-id'
          }
        }
      });
      const endTime = Date.now();
      
      metrics.push({
        endpoint: '/api/v1/collaboration/assessments',
        method: 'POST',
        responseTime: endTime - startTime,
        statusCode: response.status(),
        timestamp: startTime,
        requestSize: JSON.stringify(generateTestAssessmentResponses()).length,
        responseSize: (await response.text()).length
      });
    }
    
    // Test assessment processing (report generation)
    for (let i = 0; i < 10; i++) {
      const startTime = Date.now();
      const response = await request.post('/api/v1/collaboration/assessments/test-assessment-id/process', {
        data: {
          generateReport: true,
          includePricingRecommendations: true
        }
      });
      const endTime = Date.now();
      
      metrics.push({
        endpoint: '/api/v1/collaboration/assessments/process',
        method: 'POST',
        responseTime: endTime - startTime,
        statusCode: response.status(),
        timestamp: startTime
      });
    }
    
    performanceResults.push(...metrics);
    
    // Analyze assessment creation performance
    const creationMetrics = metrics.filter(m => m.method === 'POST' && !m.endpoint.includes('process'));
    const processingMetrics = metrics.filter(m => m.endpoint.includes('process'));
    
    const avgCreationTime = creationMetrics.reduce((sum, m) => sum + m.responseTime, 0) / creationMetrics.length;
    const avgProcessingTime = processingMetrics.reduce((sum, m) => sum + m.responseTime, 0) / processingMetrics.length;
    
    const baseline = await getApiBaseline('/api/v1/collaboration/assessments');
    if (!baseline) {
      throw new Error('No baseline found for /api/v1/collaboration/assessments endpoint');
    }
    
    // Performance assertions
    expect(avgCreationTime).toBeLessThan(baseline.maxResponseTime);
    expect(avgProcessingTime).toBeLessThan(baseline.maxResponseTime * 2); // Processing can take longer
    
    console.log(`Assessment Creation - Avg: ${avgCreationTime}ms`);
    console.log(`Assessment Processing - Avg: ${avgProcessingTime}ms`);
  });

  test('Database query performance benchmarks', async ({ request }) => {
    const metrics: PerformanceMetrics[] = [];
    
    // Test complex consultation queries with joins
    for (let i = 0; i < 30; i++) {
      const startTime = Date.now();
      const response = await request.get('/api/v1/collaboration/consultations/analytics', {
        params: {
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          includeAssessments: 'true',
          includeProjects: 'true',
          groupBy: 'month'
        }
      });
      const endTime = Date.now();
      
      metrics.push({
        endpoint: '/api/v1/collaboration/consultations/analytics',
        method: 'GET',
        responseTime: endTime - startTime,
        statusCode: response.status(),
        timestamp: startTime,
        responseSize: (await response.text()).length
      });
    }
    
    // Test project workspace queries with document aggregation
    for (let i = 0; i < 25; i++) {
      const startTime = Date.now();
      const response = await request.get('/api/v1/collaboration/projects/dashboard', {
        params: {
          includeDocuments: 'true',
          includeMilestones: 'true',
          includeActivity: 'true'
        }
      });
      const endTime = Date.now();
      
      metrics.push({
        endpoint: '/api/v1/collaboration/projects/dashboard',
        method: 'GET',
        responseTime: endTime - startTime,
        statusCode: response.status(),
        timestamp: startTime,
        responseSize: (await response.text()).length
      });
    }
    
    performanceResults.push(...metrics);
    
    // Analyze database performance
    const analyticsMetrics = metrics.filter(m => m.endpoint.includes('analytics'));
    const dashboardMetrics = metrics.filter(m => m.endpoint.includes('dashboard'));
    
    const avgAnalyticsTime = analyticsMetrics.reduce((sum, m) => sum + m.responseTime, 0) / analyticsMetrics.length;
    const avgDashboardTime = dashboardMetrics.reduce((sum, m) => sum + m.responseTime, 0) / dashboardMetrics.length;
    
    // Database queries should complete within configured budget
    const analyticsMaxTime = await configLoader.getDatabaseQueryBudget('analyticsMaxTime') || 1000;
    const dashboardMaxTime = await configLoader.getDatabaseQueryBudget('dashboardMaxTime') || 800;
    
    expect(avgAnalyticsTime).toBeLessThan(analyticsMaxTime);
    expect(avgDashboardTime).toBeLessThan(dashboardMaxTime);
    
    console.log(`Analytics Query - Avg: ${avgAnalyticsTime}ms`);
    console.log(`Dashboard Query - Avg: ${avgDashboardTime}ms`);
  });

  test('Memory usage during high load', async ({ request }) => {
    const metrics: PerformanceMetrics[] = [];
    
    // Simulate high load scenario
    const highLoadTest = async () => {
      const requests = [];
      
      // Create 50 concurrent requests of different types
      for (let i = 0; i < 10; i++) {
        requests.push(request.get('/api/v1/collaboration/consultations'));
        requests.push(request.get('/api/v1/collaboration/projects'));
        requests.push(request.get('/api/v1/collaboration/assessments'));
        requests.push(request.get('/api/v1/collaboration/contracts'));
        requests.push(request.post('/api/v1/collaboration/consultations/search', {
          data: { query: 'test search', filters: {} }
        }));
      }
      
      const startTime = Date.now();
      await Promise.all(requests);
      const endTime = Date.now();
      
      return {
        totalTime: endTime - startTime,
        requestCount: requests.length
      };
    };
    
    // Run multiple high load tests
    const loadTestResults = [];
    for (let i = 0; i < 5; i++) {
      const result = await highLoadTest();
      loadTestResults.push(result);
      
      // Brief pause between load tests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Analyze load test performance
    const avgTotalTime = loadTestResults.reduce((sum, r) => sum + r.totalTime, 0) / loadTestResults.length;
    const avgThroughput = loadTestResults[0].requestCount / (avgTotalTime / 1000);
    
    // High load should still maintain configured performance budgets
    const maxTotalTime = await configLoader.getHighLoadBudget('maxTotalTime') || 5000;
    const minThroughput = await configLoader.getHighLoadBudget('minThroughput') || 10;
    
    expect(avgTotalTime).toBeLessThan(maxTotalTime);
    expect(avgThroughput).toBeGreaterThan(minThroughput);
    
    console.log(`High Load - Avg Total Time: ${avgTotalTime}ms, Throughput: ${avgThroughput} req/s`);
  });
});

// Helper functions
function calculatePercentile(values: number[], percentile: number): number {
  const sorted = values.slice().sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[index];
}

async function createTestConsultations(request: any, count: number) {
  const consultations = [];
  for (let i = 0; i < count; i++) {
    const response = await request.post('/api/v1/collaboration/consultations', {
      data: {
        title: `Performance Test Consultation ${i}`,
        type: 'INITIAL_ASSESSMENT',
        scheduledAt: new Date(Date.now() + i * 3600000).toISOString(),
        duration: 60,
        status: 'SCHEDULED'
      }
    });
    consultations.push(await response.json());
  }
  return consultations;
}

function generateTestAssessmentResponses() {
  return {
    socialInteraction: {
      eyeContact: { score: 2, notes: 'Occasional eye contact' },
      socialSmile: { score: 1, notes: 'Limited social smiling' },
      jointAttention: { score: 2, notes: 'Some joint attention behaviors' }
    },
    communication: {
      verbalCommunication: { score: 1, notes: 'Limited verbal communication' },
      nonverbalCommunication: { score: 2, notes: 'Some gestures present' },
      pragmaticLanguage: { score: 1, notes: 'Challenges with pragmatic use' }
    },
    restrictedBehaviors: {
      repetitiveMotor: { score: 2, notes: 'Some repetitive movements' },
      sensoryProcessing: { score: 3, notes: 'Significant sensory sensitivities' },
      routines: { score: 2, notes: 'Preference for routines' }
    }
  };
}

async function savePerformanceResults(results: PerformanceMetrics[]) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `api-performance-${timestamp}.json`;
  
  // In a real implementation, this would save to file system or database
  console.log(`Saving ${results.length} performance metrics to ${filename}`);
}

async function generatePerformanceReport(results: PerformanceMetrics[]) {
  const report = {
    summary: {
      totalRequests: results.length,
      avgResponseTime: results.reduce((sum, r) => sum + r.responseTime, 0) / results.length,
      p95ResponseTime: calculatePercentile(results.map(r => r.responseTime), 95),
      p99ResponseTime: calculatePercentile(results.map(r => r.responseTime), 99),
      successRate: (results.filter(r => r.statusCode < 400).length / results.length) * 100
    },
    byEndpoint: {}
  };
  
  // Group results by endpoint
  const endpointGroups = results.reduce((groups, result) => {
    const key = `${result.method} ${result.endpoint}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(result);
    return groups;
  }, {} as Record<string, PerformanceMetrics[]>);
  
  // Calculate metrics for each endpoint
  Object.entries(endpointGroups).forEach(([endpoint, metrics]) => {
    report.byEndpoint[endpoint] = {
      requestCount: metrics.length,
      avgResponseTime: metrics.reduce((sum, m) => sum + m.responseTime, 0) / metrics.length,
      p95ResponseTime: calculatePercentile(metrics.map(m => m.responseTime), 95),
      successRate: (metrics.filter(m => m.statusCode < 400).length / metrics.length) * 100
    };
  });
  
  console.log('Performance Report:', JSON.stringify(report, null, 2));
}