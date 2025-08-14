import * as fs from 'fs/promises';
import * as path from 'path';
import { configLoader, RegressionConfig } from './config/config-loader';

export interface PerformanceBaseline {
  endpoint?: string;
  page?: string;
  metric: string;
  value: number;
  threshold: number;
  timestamp: number;
  environment: string;
  buildId?: string;
}

export interface RegressionResult {
  metric: string;
  baseline: number;
  current: number;
  regression: number;
  isRegression: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
}

export interface PerformanceReport {
  summary: {
    totalChecks: number;
    regressions: number;
    improvements: number;
    stable: number;
  };
  regressions: RegressionResult[];
  improvements: RegressionResult[];
  timestamp: number;
  buildId?: string;
  environment: string;
}

export class PerformanceRegressionDetector {
  private baselineDir: string;
  private resultsDir: string;
  private regressionConfig: RegressionConfig | null = null;

  constructor(
    baselineDir: string = 'tests/performance/baselines',
    resultsDir: string = 'tests/performance/results'
  ) {
    this.baselineDir = baselineDir;
    this.resultsDir = resultsDir;
  }

  private async getRegressionConfig(): Promise<RegressionConfig> {
    if (!this.regressionConfig) {
      this.regressionConfig = await configLoader.loadRegressionThresholds();
    }
    return this.regressionConfig;
  }

  private async getThreshold(metric: string, environment: string = 'test'): Promise<number> {
    const config = await this.getRegressionConfig();
    
    // Find threshold in any category
    for (const category of Object.keys(config.thresholds)) {
      const categoryThresholds = config.thresholds[category];
      if (categoryThresholds[metric]) {
        const baseThreshold = categoryThresholds[metric].value;
        const tolerance = config.environments[environment]?.toleranceMultiplier || 1.0;
        return baseThreshold * tolerance;
      }
    }
    
    // Default threshold if not found
    return 15;
  }

  async saveBaseline(metrics: PerformanceBaseline[], environment: string = 'test'): Promise<void> {
    await this.ensureDirectory(this.baselineDir);
    
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `${environment}-baseline-${timestamp}.json`;
    const filepath = path.join(this.baselineDir, filename);
    
    await fs.writeFile(filepath, JSON.stringify(metrics, null, 2));
    
    // Also save as current baseline for easy access
    const currentBaselineFile = path.join(this.baselineDir, `${environment}-current.json`);
    await fs.writeFile(currentBaselineFile, JSON.stringify(metrics, null, 2));
  }

  async loadBaseline(environment: string = 'test'): Promise<PerformanceBaseline[]> {
    const baselineFile = path.join(this.baselineDir, `${environment}-current.json`);
    
    try {
      const data = await fs.readFile(baselineFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.warn(`No baseline found for environment: ${environment}`);
      return [];
    }
  }

  async detectRegressions(
    currentMetrics: PerformanceBaseline[],
    environment: string = 'test'
  ): Promise<PerformanceReport> {
    const baseline = await this.loadBaseline(environment);
    const regressions: RegressionResult[] = [];
    const improvements: RegressionResult[] = [];
    let stable = 0;

    for (const currentMetric of currentMetrics) {
      const baselineMetric = this.findMatchingBaseline(currentMetric, baseline);
      
      if (baselineMetric) {
        const result = await this.compareMetrics(currentMetric, baselineMetric, environment);
        
        const config = await this.getRegressionConfig();
        const improvementThreshold = config.severity.improvementThreshold.value;
        
        if (result.isRegression) {
          regressions.push(result);
        } else if (result.regression < improvementThreshold) {
          improvements.push(result);
        } else {
          stable++;
        }
      }
    }

    const report: PerformanceReport = {
      summary: {
        totalChecks: currentMetrics.length,
        regressions: regressions.length,
        improvements: improvements.length,
        stable
      },
      regressions: regressions.sort((a, b) => this.getSeverityScore(b.severity) - this.getSeverityScore(a.severity)),
      improvements,
      timestamp: Date.now(),
      environment
    };

    await this.saveReport(report, environment);
    return report;
  }

  private findMatchingBaseline(
    current: PerformanceBaseline,
    baseline: PerformanceBaseline[]
  ): PerformanceBaseline | undefined {
    return baseline.find(b => 
      b.metric === current.metric &&
      b.endpoint === current.endpoint &&
      b.page === current.page
    );
  }

  private async compareMetrics(
    current: PerformanceBaseline,
    baseline: PerformanceBaseline,
    environment: string = 'test'
  ): Promise<RegressionResult> {
    const regressionPercent = ((current.value - baseline.value) / baseline.value) * 100;
    const threshold = await this.getThreshold(current.metric, environment);
    
    const isRegression = regressionPercent > threshold;
    const severity = await this.calculateSeverity(regressionPercent, threshold);
    const recommendation = await this.generateRecommendation(current.metric, regressionPercent, severity);

    return {
      metric: current.metric,
      baseline: baseline.value,
      current: current.value,
      regression: regressionPercent,
      isRegression,
      severity,
      recommendation
    };
  }

  private async calculateSeverity(regression: number, threshold: number): Promise<'low' | 'medium' | 'high' | 'critical'> {
    const config = await this.getRegressionConfig();
    const levels = config.severity.levels;
    
    const severityRatio = regression / threshold;
    
    if (severityRatio >= levels.critical.multiplier) return 'critical';
    if (severityRatio >= levels.high.multiplier) return 'high';
    if (severityRatio >= levels.medium.multiplier) return 'medium';
    return 'low';
  }

  private getSeverityScore(severity: string): number {
    const scores = { critical: 4, high: 3, medium: 2, low: 1 };
    return scores[severity] || 0;
  }

  private async generateRecommendation(metric: string, regression: number, severity: string): Promise<string> {
    const baseRecommendations = {
      'api_response_time': 'Consider optimizing database queries, adding caching, or reviewing algorithmic complexity.',
      'api_throughput': 'Check for resource bottlenecks, database connection limits, or inefficient request handling.',
      'database_query_time': 'Review query execution plans, consider adding indexes, or optimizing complex joins.',
      'page_load_time': 'Optimize bundle size, enable compression, or improve server response times.',
      'first_contentful_paint': 'Reduce render-blocking resources, optimize critical CSS, or improve server response.',
      'largest_contentful_paint': 'Optimize large images, reduce server response times, or eliminate render-blocking resources.',
      'time_to_interactive': 'Reduce JavaScript execution time, minimize main thread work, or optimize third-party scripts.',
      'cumulative_layout_shift': 'Add size attributes to images, avoid inserting content above existing content, or preload fonts.',
      'memory_usage': 'Check for memory leaks, optimize data structures, or review component lifecycle management.',
      'bundle_size': 'Enable code splitting, remove unused dependencies, or optimize webpack configuration.',
      'search_response_time': 'Optimize search algorithms, implement debouncing, or improve search indexing.',
      'form_submission_time': 'Optimize validation logic, reduce payload size, or improve server processing.'
    };

    const baseRec = baseRecommendations[metric] || 'Review recent changes that may have impacted performance.';
    
    if (severity === 'critical') {
      return `URGENT: ${baseRec} This is a critical regression requiring immediate attention.`;
    } else if (severity === 'high') {
      return `HIGH PRIORITY: ${baseRec} Address this regression in the current sprint.`;
    } else if (severity === 'medium') {
      return `MEDIUM PRIORITY: ${baseRec} Plan to address this in the next sprint.`;
    } else {
      return `LOW PRIORITY: ${baseRec} Monitor trend and address if it continues.`;
    }
  }

  async saveReport(report: PerformanceReport, environment: string): Promise<void> {
    await this.ensureDirectory(this.resultsDir);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `regression-report-${environment}-${timestamp}.json`;
    const filepath = path.join(this.resultsDir, filename);
    
    await fs.writeFile(filepath, JSON.stringify(report, null, 2));
    
    // Also save as latest report
    const latestFile = path.join(this.resultsDir, `latest-${environment}.json`);
    await fs.writeFile(latestFile, JSON.stringify(report, null, 2));
  }

  async generateTrendAnalysis(environment: string, days: number = 7): Promise<any> {
    const trendData = await this.loadTrendData(environment, days);
    
    const trends = {};
    
    // Analyze trends for each metric
    Object.keys(trendData).forEach(metric => {
      const values = trendData[metric];
      if (values.length > 1) {
        const trend = this.calculateTrend(values);
        trends[metric] = {
          direction: trend > 0 ? 'increasing' : trend < 0 ? 'decreasing' : 'stable',
          rate: Math.abs(trend),
          concern: this.assessTrendConcern(metric, trend)
        };
      }
    });
    
    return {
      period: `${days} days`,
      metrics: trends,
      summary: this.summarizeTrends(trends)
    };
  }

  private async loadTrendData(environment: string, days: number): Promise<Record<string, number[]>> {
    // In a real implementation, this would load historical data from storage
    // For now, we'll return mock trend data
    return {};
  }

  private calculateTrend(values: number[]): number {
    // Simple linear regression to calculate trend
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = values;
    
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return slope;
  }

  private assessTrendConcern(metric: string, trend: number): 'low' | 'medium' | 'high' {
    const threshold = this.thresholds[metric] || 15;
    
    if (Math.abs(trend) > threshold / 2) return 'high';
    if (Math.abs(trend) > threshold / 4) return 'medium';
    return 'low';
  }

  private summarizeTrends(trends: Record<string, any>): any {
    const increasing = Object.keys(trends).filter(k => trends[k].direction === 'increasing').length;
    const decreasing = Object.keys(trends).filter(k => trends[k].direction === 'decreasing').length;
    const stable = Object.keys(trends).filter(k => trends[k].direction === 'stable').length;
    const highConcern = Object.keys(trends).filter(k => trends[k].concern === 'high').length;
    
    return {
      increasing,
      decreasing,
      stable,
      highConcern,
      overallHealth: highConcern === 0 ? 'good' : highConcern < 3 ? 'moderate' : 'poor'
    };
  }

  async createPerformanceBudget(): Promise<Record<string, any>> {
    const config = await configLoader.loadPerformanceBaselines();
    
    return {
      api: {
        responseTime: { 
          budget: config.api.endpoints[0]?.maxResponseTime || 500, 
          unit: 'ms', 
          description: 'API response time should be under budget' 
        },
        throughput: { 
          budget: config.api.endpoints[0]?.minThroughput || 100, 
          unit: 'req/s', 
          description: 'API should handle at least minimum throughput' 
        },
        errorRate: { budget: 1, unit: '%', description: 'API error rate should be under 1%' }
      },
      frontend: {
        loadTime: { 
          budget: config.frontend.loadTimes.pageLoad?.budget || 3000,
          unit: config.frontend.loadTimes.pageLoad?.unit || 'ms',
          description: config.frontend.loadTimes.pageLoad?.description || 'Page load time budget'
        },
        fcp: { 
          budget: config.frontend.coreWebVitals.firstContentfulPaint?.budget || 1500,
          unit: config.frontend.coreWebVitals.firstContentfulPaint?.unit || 'ms',
          description: config.frontend.coreWebVitals.firstContentfulPaint?.description || 'FCP budget'
        },
        lcp: { 
          budget: config.frontend.coreWebVitals.largestContentfulPaint?.budget || 2500,
          unit: config.frontend.coreWebVitals.largestContentfulPaint?.unit || 'ms',
          description: config.frontend.coreWebVitals.largestContentfulPaint?.description || 'LCP budget'
        },
        cls: { 
          budget: config.frontend.coreWebVitals.cumulativeLayoutShift?.budget || 0.1,
          unit: config.frontend.coreWebVitals.cumulativeLayoutShift?.unit || 'score',
          description: config.frontend.coreWebVitals.cumulativeLayoutShift?.description || 'CLS budget'
        },
        tti: { 
          budget: config.frontend.coreWebVitals.timeToInteractive?.budget || 2000,
          unit: config.frontend.coreWebVitals.timeToInteractive?.unit || 'ms',
          description: config.frontend.coreWebVitals.timeToInteractive?.description || 'TTI budget'
        }
      },
      resources: {
        bundleSize: { 
          budget: config.resources.network.bundleSize?.budget || 1024,
          unit: config.resources.network.bundleSize?.unit || 'KB',
          description: config.resources.network.bundleSize?.description || 'Bundle size budget'
        },
        networkRequests: { 
          budget: config.resources.network.requestCount?.budget || 50,
          unit: config.resources.network.requestCount?.unit || 'count',
          description: config.resources.network.requestCount?.description || 'Network requests budget'
        }
      }
    };
  }

  private async ensureDirectory(dir: string): Promise<void> {
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  }
}

// CLI interface for performance regression detection
export async function runRegressionDetection(
  currentMetricsFile: string,
  environment: string = 'test'
): Promise<void> {
  const detector = new PerformanceRegressionDetector();
  
  try {
    // Load current metrics
    const data = await fs.readFile(currentMetricsFile, 'utf-8');
    const currentMetrics: PerformanceBaseline[] = JSON.parse(data);
    
    // Detect regressions
    const report = await detector.detectRegressions(currentMetrics, environment);
    
    // Output results
    console.log('\n🔍 Performance Regression Analysis');
    console.log('=====================================');
    console.log(`Environment: ${environment}`);
    console.log(`Total checks: ${report.summary.totalChecks}`);
    console.log(`Regressions: ${report.summary.regressions}`);
    console.log(`Improvements: ${report.summary.improvements}`);
    console.log(`Stable: ${report.summary.stable}`);
    
    if (report.regressions.length > 0) {
      console.log('\n⚠️  Performance Regressions Detected:');
      report.regressions.forEach((regression, index) => {
        const icon = {
          critical: '🚨',
          high: '⚠️',
          medium: '⚡',
          low: '💡'
        }[regression.severity];
        
        console.log(`\n${index + 1}. ${icon} ${regression.metric.toUpperCase()}`);
        console.log(`   Baseline: ${regression.baseline}`);
        console.log(`   Current: ${regression.current}`);
        console.log(`   Regression: ${regression.regression.toFixed(2)}%`);
        console.log(`   Severity: ${regression.severity}`);
        console.log(`   Recommendation: ${regression.recommendation}`);
      });
      
      // Exit with error code if critical regressions found
      const criticalRegressions = report.regressions.filter(r => r.severity === 'critical');
      if (criticalRegressions.length > 0) {
        console.log(`\n🚨 ${criticalRegressions.length} critical regression(s) found!`);
        process.exit(1);
      }
    } else {
      console.log('\n✅ No performance regressions detected!');
    }
    
    if (report.improvements.length > 0) {
      console.log('\n🎉 Performance Improvements:');
      report.improvements.forEach((improvement, index) => {
        console.log(`${index + 1}. ${improvement.metric}: ${Math.abs(improvement.regression).toFixed(2)}% improvement`);
      });
    }
    
  } catch (error) {
    console.error('Error running regression detection:', error);
    process.exit(1);
  }
}