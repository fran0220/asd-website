const fs = require('fs');
const path = require('path');

// Test data for organizations and professionals
const testOrganizations = [
  'org_test_001', 'org_test_002', 'org_test_003', 'org_test_004', 'org_test_005'
];

const testProfessionals = [
  'prof_test_001', 'prof_test_002', 'prof_test_003', 'prof_test_004', 'prof_test_005'
];

// Authentication tokens cache
let authTokens = [];
let tokenIndex = 0;

/**
 * Setup test environment before load testing
 */
function setupTestEnvironment(context, events, done) {
  console.log('Setting up load test environment...');
  
  // Generate test auth tokens (in real scenario, these would be obtained from auth service)
  authTokens = [
    'test_token_001', 'test_token_002', 'test_token_003',
    'test_token_004', 'test_token_005', 'test_token_006'
  ];
  
  context.vars.organizationId = testOrganizations[Math.floor(Math.random() * testOrganizations.length)];
  context.vars.professionalId = testProfessionals[Math.floor(Math.random() * testProfessionals.length)];
  
  done();
}

/**
 * Set authentication token for each request
 */
function setAuthToken(context, events, done) {
  // Rotate through available tokens to simulate multiple users
  const token = authTokens[tokenIndex % authTokens.length];
  tokenIndex++;
  
  context.vars.authToken = token;
  
  // Set authorization header
  if (!context.vars.$headers) {
    context.vars.$headers = {};
  }
  context.vars.$headers['Authorization'] = `Bearer ${token}`;
  
  done();
}

/**
 * Generate random string for test data
 */
function randomString(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate random integer between min and max
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate random future date within next 30 days
 */
function randomFutureDate() {
  const now = new Date();
  const futureDate = new Date(now.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000);
  return futureDate.toISOString();
}

/**
 * Custom metrics collection
 */
function collectMetrics(context, events, done) {
  events.on('response', (data) => {
    const responseTime = data.latency;
    const statusCode = data.statusCode;
    const endpoint = data.request.uri.pathname;
    
    // Log slow responses
    if (responseTime > 2000) {
      console.warn(`Slow response detected: ${endpoint} took ${responseTime}ms`);
    }
    
    // Log error responses
    if (statusCode >= 400) {
      console.error(`Error response: ${endpoint} returned ${statusCode}`);
    }
  });
  
  done();
}

/**
 * Database performance simulation
 */
function simulateDatabaseLoad(context, events, done) {
  // Simulate database queries that might be heavy during load testing
  context.vars.queryParams = {
    limit: randomInt(10, 50),
    offset: randomInt(0, 1000),
    sortBy: ['createdAt', 'updatedAt', 'priority'][randomInt(0, 2)],
    includeArchived: Math.random() > 0.7
  };
  
  done();
}

/**
 * Memory usage tracking
 */
function trackMemoryUsage(context, events, done) {
  const memUsage = process.memoryUsage();
  
  // Log memory usage if it exceeds threshold
  const memoryThresholdMB = 500;
  const heapUsedMB = memUsage.heapUsed / 1024 / 1024;
  
  if (heapUsedMB > memoryThresholdMB) {
    console.warn(`High memory usage detected: ${heapUsedMB.toFixed(2)}MB`);
  }
  
  context.vars.memoryUsage = heapUsedMB;
  done();
}

/**
 * Error rate monitoring
 */
function monitorErrorRate(context, events, done) {
  let errorCount = 0;
  let totalRequests = 0;
  
  events.on('response', (data) => {
    totalRequests++;
    if (data.statusCode >= 400) {
      errorCount++;
    }
    
    const errorRate = totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0;
    
    // Alert if error rate exceeds 5%
    if (errorRate > 5 && totalRequests > 10) {
      console.error(`High error rate detected: ${errorRate.toFixed(2)}%`);
    }
  });
  
  done();
}

/**
 * Cleanup test environment after load testing
 */
function cleanupTestEnvironment(context, events, done) {
  console.log('Cleaning up load test environment...');
  
  // Log final metrics
  const finalMemory = process.memoryUsage();
  console.log(`Final memory usage: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
  
  done();
}

// Template functions for Artillery
global.$randomString = randomString;
global.$randomInt = randomInt;
global.$randomFutureDate = randomFutureDate;

module.exports = {
  setupTestEnvironment,
  setAuthToken,
  collectMetrics,
  simulateDatabaseLoad,
  trackMemoryUsage,
  monitorErrorRate,
  cleanupTestEnvironment
};