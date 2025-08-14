export interface DashboardConfig {
  title: string;
  description: string;
  metrics: MetricDefinition[];
  charts: ChartConfig[];
  alerts: AlertConfig[];
  refreshInterval: number;
}

export interface MetricDefinition {
  id: string;
  name: string;
  description: string;
  unit: string;
  category: 'api' | 'frontend' | 'database' | 'infrastructure';
  target?: number;
  warning?: number;
  critical?: number;
  trend: 'lower_is_better' | 'higher_is_better';
}

export interface ChartConfig {
  id: string;
  title: string;
  type: 'line' | 'bar' | 'gauge' | 'heatmap';
  metrics: string[];
  timeRange: '1h' | '24h' | '7d' | '30d';
  aggregation: 'avg' | 'p50' | 'p95' | 'p99' | 'max' | 'min';
}

export interface AlertConfig {
  id: string;
  name: string;
  metric: string;
  condition: 'greater_than' | 'less_than' | 'equals';
  threshold: number;
  duration: string;
  severity: 'info' | 'warning' | 'critical';
  channels: ('email' | 'slack' | 'webhook')[];
}

export const performanceDashboardConfig: DashboardConfig = {
  title: 'ASD Platform Performance Dashboard',
  description: 'Real-time performance monitoring and alerting for the ASD assessment platform',
  refreshInterval: 30000, // 30 seconds

  metrics: [
    // API Performance Metrics
    {
      id: 'api_response_time_avg',
      name: 'API Response Time (Average)',
      description: 'Average response time across all API endpoints',
      unit: 'ms',
      category: 'api',
      target: 300,
      warning: 500,
      critical: 1000,
      trend: 'lower_is_better'
    },
    {
      id: 'api_response_time_p95',
      name: 'API Response Time (95th Percentile)',
      description: '95th percentile response time for API endpoints',
      unit: 'ms',
      category: 'api',
      target: 500,
      warning: 800,
      critical: 1500,
      trend: 'lower_is_better'
    },
    {
      id: 'api_throughput',
      name: 'API Throughput',
      description: 'Number of requests processed per second',
      unit: 'req/s',
      category: 'api',
      target: 100,
      warning: 50,
      critical: 20,
      trend: 'higher_is_better'
    },
    {
      id: 'api_error_rate',
      name: 'API Error Rate',
      description: 'Percentage of API requests resulting in errors',
      unit: '%',
      category: 'api',
      target: 0.5,
      warning: 2,
      critical: 5,
      trend: 'lower_is_better'
    },

    // Frontend Performance Metrics
    {
      id: 'page_load_time',
      name: 'Page Load Time',
      description: 'Time from navigation start to load complete',
      unit: 'ms',
      category: 'frontend',
      target: 2000,
      warning: 3000,
      critical: 5000,
      trend: 'lower_is_better'
    },
    {
      id: 'first_contentful_paint',
      name: 'First Contentful Paint',
      description: 'Time when first content appears on screen',
      unit: 'ms',
      category: 'frontend',
      target: 1000,
      warning: 1500,
      critical: 2500,
      trend: 'lower_is_better'
    },
    {
      id: 'largest_contentful_paint',
      name: 'Largest Contentful Paint',
      description: 'Time when largest content element becomes visible',
      unit: 'ms',
      category: 'frontend',
      target: 2000,
      warning: 2500,
      critical: 4000,
      trend: 'lower_is_better'
    },
    {
      id: 'time_to_interactive',
      name: 'Time to Interactive',
      description: 'Time when page becomes fully interactive',
      unit: 'ms',
      category: 'frontend',
      target: 1500,
      warning: 2000,
      critical: 3500,
      trend: 'lower_is_better'
    },
    {
      id: 'cumulative_layout_shift',
      name: 'Cumulative Layout Shift',
      description: 'Visual stability score',
      unit: 'score',
      category: 'frontend',
      target: 0.05,
      warning: 0.1,
      critical: 0.25,
      trend: 'lower_is_better'
    },

    // Database Performance Metrics
    {
      id: 'db_query_time_avg',
      name: 'Database Query Time (Average)',
      description: 'Average time for database queries to complete',
      unit: 'ms',
      category: 'database',
      target: 50,
      warning: 100,
      critical: 500,
      trend: 'lower_is_better'
    },
    {
      id: 'db_connection_pool_usage',
      name: 'Database Connection Pool Usage',
      description: 'Percentage of database connection pool in use',
      unit: '%',
      category: 'database',
      target: 60,
      warning: 80,
      critical: 95,
      trend: 'lower_is_better'
    },
    {
      id: 'db_slow_queries',
      name: 'Slow Database Queries',
      description: 'Number of queries taking longer than threshold',
      unit: 'count',
      category: 'database',
      target: 0,
      warning: 5,
      critical: 20,
      trend: 'lower_is_better'
    },

    // Infrastructure Metrics
    {
      id: 'memory_usage',
      name: 'Memory Usage',
      description: 'Application memory consumption',
      unit: 'MB',
      category: 'infrastructure',
      target: 256,
      warning: 512,
      critical: 1024,
      trend: 'lower_is_better'
    },
    {
      id: 'cpu_usage',
      name: 'CPU Usage',
      description: 'Application CPU utilization',
      unit: '%',
      category: 'infrastructure',
      target: 50,
      warning: 70,
      critical: 90,
      trend: 'lower_is_better'
    }
  ],

  charts: [
    {
      id: 'api_response_time_trend',
      title: 'API Response Time Trend',
      type: 'line',
      metrics: ['api_response_time_avg', 'api_response_time_p95'],
      timeRange: '24h',
      aggregation: 'avg'
    },
    {
      id: 'core_web_vitals',
      title: 'Core Web Vitals',
      type: 'gauge',
      metrics: ['first_contentful_paint', 'largest_contentful_paint', 'cumulative_layout_shift'],
      timeRange: '1h',
      aggregation: 'p95'
    },
    {
      id: 'api_throughput_errors',
      title: 'API Performance Overview',
      type: 'line',
      metrics: ['api_throughput', 'api_error_rate'],
      timeRange: '24h',
      aggregation: 'avg'
    },
    {
      id: 'page_performance_heatmap',
      title: 'Page Performance Heatmap',
      type: 'heatmap',
      metrics: ['page_load_time'],
      timeRange: '7d',
      aggregation: 'p95'
    },
    {
      id: 'database_performance',
      title: 'Database Performance',
      type: 'line',
      metrics: ['db_query_time_avg', 'db_slow_queries'],
      timeRange: '24h',
      aggregation: 'avg'
    },
    {
      id: 'infrastructure_resources',
      title: 'Infrastructure Resources',
      type: 'bar',
      metrics: ['memory_usage', 'cpu_usage'],
      timeRange: '1h',
      aggregation: 'avg'
    }
  ],

  alerts: [
    {
      id: 'critical_api_response_time',
      name: 'Critical API Response Time',
      metric: 'api_response_time_p95',
      condition: 'greater_than',
      threshold: 1500,
      duration: '5m',
      severity: 'critical',
      channels: ['email', 'slack']
    },
    {
      id: 'high_error_rate',
      name: 'High API Error Rate',
      metric: 'api_error_rate',
      condition: 'greater_than',
      threshold: 5,
      duration: '2m',
      severity: 'critical',
      channels: ['email', 'slack', 'webhook']
    },
    {
      id: 'poor_page_performance',
      name: 'Poor Page Performance',
      metric: 'largest_contentful_paint',
      condition: 'greater_than',
      threshold: 4000,
      duration: '10m',
      severity: 'warning',
      channels: ['slack']
    },
    {
      id: 'database_slow_queries',
      name: 'Excessive Slow Database Queries',
      metric: 'db_slow_queries',
      condition: 'greater_than',
      threshold: 20,
      duration: '5m',
      severity: 'critical',
      channels: ['email', 'slack']
    },
    {
      id: 'memory_leak_detection',
      name: 'Potential Memory Leak',
      metric: 'memory_usage',
      condition: 'greater_than',
      threshold: 1024,
      duration: '15m',
      severity: 'warning',
      channels: ['email']
    },
    {
      id: 'layout_shift_degradation',
      name: 'Layout Shift Degradation',
      metric: 'cumulative_layout_shift',
      condition: 'greater_than',
      threshold: 0.25,
      duration: '30m',
      severity: 'warning',
      channels: ['slack']
    }
  ]
};

// Performance budget configuration
export const performanceBudget = {
  api: {
    endpoints: {
      '/api/v1/auth/session': { maxResponseTime: 200, maxErrorRate: 1 },
      '/api/v1/collaboration/consultations': { maxResponseTime: 500, maxErrorRate: 2 },
      '/api/v1/collaboration/assessments': { maxResponseTime: 800, maxErrorRate: 3 },
      '/api/v1/collaboration/projects': { maxResponseTime: 400, maxErrorRate: 2 },
      '/api/v1/collaboration/contracts': { maxResponseTime: 600, maxErrorRate: 2 }
    },
    global: {
      maxAverageResponseTime: 350,
      minThroughput: 50,
      maxErrorRate: 2
    }
  },
  
  frontend: {
    pages: {
      '/app/dashboard': { maxLoadTime: 3000, maxFCP: 1500, maxLCP: 2500, maxCLS: 0.1 },
      '/app/consultation/search': { maxLoadTime: 2500, maxFCP: 1200, maxLCP: 2000, maxCLS: 0.05 },
      '/app/projects': { maxLoadTime: 2800, maxFCP: 1300, maxLCP: 2200, maxCLS: 0.08 },
      '/app/contracts/active': { maxLoadTime: 3200, maxFCP: 1400, maxLCP: 2600, maxCLS: 0.1 }
    },
    resources: {
      maxBundleSize: 1024 * 1024, // 1MB
      maxImageSize: 500 * 1024,   // 500KB
      maxNetworkRequests: 50,
      maxCacheHitRate: 70 // Minimum 70% cache hit rate
    }
  },
  
  database: {
    queries: {
      maxAverageQueryTime: 100,
      maxSlowQueriesPerMinute: 5,
      maxConnectionPoolUsage: 80
    }
  },
  
  infrastructure: {
    maxMemoryUsage: 512, // MB
    maxCpuUsage: 70,     // %
    maxDiskUsage: 80     // %
  }
};

// SLA definitions
export const serviceLevelAgreements = {
  availability: {
    target: 99.9,      // 99.9% uptime
    measurement: 'monthly'
  },
  
  performance: {
    apiResponseTime: {
      target: 500,     // ms
      percentile: 95,
      measurement: 'daily'
    },
    
    pageLoadTime: {
      target: 3000,    // ms
      percentile: 90,
      measurement: 'daily'
    }
  },
  
  reliability: {
    errorRate: {
      target: 1,       // %
      measurement: 'hourly'
    },
    
    meanTimeToRecovery: {
      target: 30,      // minutes
      measurement: 'per_incident'
    }
  }
};

// Export function to validate current metrics against budget
export function validatePerformanceBudget(metrics: any[]): {
  passed: boolean;
  violations: any[];
  summary: any;
} {
  const violations: any[] = [];
  let totalChecks = 0;
  
  // Check API budget
  metrics.forEach(metric => {
    totalChecks++;
    
    if (metric.category === 'api') {
      const endpointBudget = performanceBudget.api.endpoints[metric.endpoint];
      const globalBudget = performanceBudget.api.global;
      
      if (endpointBudget && metric.responseTime > endpointBudget.maxResponseTime) {
        violations.push({
          type: 'api_response_time',
          endpoint: metric.endpoint,
          actual: metric.responseTime,
          budget: endpointBudget.maxResponseTime,
          severity: 'warning'
        });
      }
      
      if (metric.responseTime > globalBudget.maxAverageResponseTime) {
        violations.push({
          type: 'api_global_response_time',
          endpoint: metric.endpoint,
          actual: metric.responseTime,
          budget: globalBudget.maxAverageResponseTime,
          severity: 'error'
        });
      }
    }
    
    // Check frontend budget
    if (metric.category === 'frontend') {
      const pageBudget = performanceBudget.frontend.pages[metric.page];
      
      if (pageBudget) {
        if (metric.loadTime && metric.loadTime > pageBudget.maxLoadTime) {
          violations.push({
            type: 'frontend_load_time',
            page: metric.page,
            actual: metric.loadTime,
            budget: pageBudget.maxLoadTime,
            severity: 'warning'
          });
        }
        
        if (metric.fcp && metric.fcp > pageBudget.maxFCP) {
          violations.push({
            type: 'frontend_fcp',
            page: metric.page,
            actual: metric.fcp,
            budget: pageBudget.maxFCP,
            severity: 'warning'
          });
        }
      }
    }
  });
  
  return {
    passed: violations.length === 0,
    violations,
    summary: {
      totalChecks,
      violationCount: violations.length,
      passRate: ((totalChecks - violations.length) / totalChecks) * 100
    }
  };
}