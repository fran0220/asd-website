import * as fs from 'fs/promises';
import * as path from 'path';

export interface ApiBaseline {
  endpoint: string;
  maxResponseTime: number;
  p95ResponseTime: number;
  minThroughput: number;
  description: string;
}

export interface MetricBudget {
  budget: number;
  threshold: number;
  unit: string;
  description: string;
}

export interface PerformanceConfig {
  api: {
    endpoints: ApiBaseline[];
    databaseQueries: Record<string, number>;
    highLoadBudgets: Record<string, number>;
  };
  frontend: {
    coreWebVitals: Record<string, MetricBudget>;
    loadTimes: Record<string, MetricBudget>;
    interactivity: Record<string, MetricBudget>;
  };
  resources: {
    memory: Record<string, MetricBudget>;
    network: Record<string, MetricBudget>;
  };
  environments: Record<string, { multiplier: number; description: string }>;
}

export interface ThresholdConfig {
  value: number;
  unit: string;
  description: string;
}

export interface RegressionConfig {
  thresholds: Record<string, Record<string, ThresholdConfig>>;
  severity: {
    levels: Record<string, { multiplier: number; description: string }>;
    improvementThreshold: { value: number; unit: string; description: string };
  };
  environments: Record<string, { toleranceMultiplier: number; description: string }>;
}

export class PerformanceConfigLoader {
  private configDir: string;
  private performanceConfig: PerformanceConfig | null = null;
  private regressionConfig: RegressionConfig | null = null;

  constructor(configDir: string = 'tests/performance/config') {
    this.configDir = configDir;
  }

  async loadPerformanceBaselines(): Promise<PerformanceConfig> {
    if (!this.performanceConfig) {
      const configPath = path.join(this.configDir, 'performance-baselines.json');
      try {
        const data = await fs.readFile(configPath, 'utf-8');
        this.performanceConfig = JSON.parse(data);
      } catch (error) {
        throw new Error(`Failed to load performance baselines from ${configPath}: ${error.message}`);
      }
    }
    return this.performanceConfig;
  }

  async loadRegressionThresholds(): Promise<RegressionConfig> {
    if (!this.regressionConfig) {
      const configPath = path.join(this.configDir, 'regression-thresholds.json');
      try {
        const data = await fs.readFile(configPath, 'utf-8');
        this.regressionConfig = JSON.parse(data);
      } catch (error) {
        throw new Error(`Failed to load regression thresholds from ${configPath}: ${error.message}`);
      }
    }
    return this.regressionConfig;
  }

  async getApiBaseline(endpoint: string): Promise<ApiBaseline | undefined> {
    const config = await this.loadPerformanceBaselines();
    return config.api.endpoints.find(e => e.endpoint === endpoint);
  }

  async getApiBaselines(): Promise<ApiBaseline[]> {
    const config = await this.loadPerformanceBaselines();
    return config.api.endpoints;
  }

  async getFrontendBudget(metric: string): Promise<MetricBudget | undefined> {
    const config = await this.loadPerformanceBaselines();
    
    // Check core web vitals first
    if (config.frontend.coreWebVitals[metric]) {
      return config.frontend.coreWebVitals[metric];
    }
    
    // Check load times
    if (config.frontend.loadTimes[metric]) {
      return config.frontend.loadTimes[metric];
    }
    
    // Check interactivity metrics
    if (config.frontend.interactivity[metric]) {
      return config.frontend.interactivity[metric];
    }
    
    return undefined;
  }

  async getRegressionThreshold(category: string, metric: string): Promise<number> {
    const config = await this.loadRegressionThresholds();
    const thresholdConfig = config.thresholds[category]?.[metric];
    return thresholdConfig?.value || 15; // Default 15% threshold
  }

  async getEnvironmentMultiplier(environment: string): Promise<number> {
    const config = await this.loadPerformanceBaselines();
    return config.environments[environment]?.multiplier || 1.0;
  }

  async getEnvironmentTolerance(environment: string): Promise<number> {
    const config = await this.loadRegressionThresholds();
    return config.environments[environment]?.toleranceMultiplier || 1.0;
  }

  async getDatabaseQueryBudget(queryType: string): Promise<number | undefined> {
    const config = await this.loadPerformanceBaselines();
    return config.api.databaseQueries[queryType];
  }

  async getHighLoadBudget(metric: string): Promise<number | undefined> {
    const config = await this.loadPerformanceBaselines();
    return config.api.highLoadBudgets[metric];
  }

  async getSeverityLevels(): Promise<Record<string, { multiplier: number; description: string }>> {
    const config = await this.loadRegressionThresholds();
    return config.severity.levels;
  }

  async getImprovementThreshold(): Promise<number> {
    const config = await this.loadRegressionThresholds();
    return config.severity.improvementThreshold.value;
  }

  // Utility method to apply environment adjustments
  async adjustForEnvironment(value: number, environment: string, isThreshold: boolean = false): Promise<number> {
    if (isThreshold) {
      const tolerance = await this.getEnvironmentTolerance(environment);
      return value * tolerance;
    } else {
      const multiplier = await this.getEnvironmentMultiplier(environment);
      return value * multiplier;
    }
  }

  // Method to validate configuration integrity
  async validateConfigurations(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    try {
      const perfConfig = await this.loadPerformanceBaselines();
      const regConfig = await this.loadRegressionThresholds();

      // Validate performance config structure
      if (!perfConfig.api?.endpoints || !Array.isArray(perfConfig.api.endpoints)) {
        errors.push('Performance config missing or invalid API endpoints array');
      }

      if (!perfConfig.frontend?.coreWebVitals) {
        errors.push('Performance config missing frontend core web vitals');
      }

      // Validate regression config structure
      if (!regConfig.thresholds) {
        errors.push('Regression config missing thresholds object');
      }

      if (!regConfig.severity?.levels) {
        errors.push('Regression config missing severity levels');
      }

      // Check for matching environments
      const perfEnvs = Object.keys(perfConfig.environments || {});
      const regEnvs = Object.keys(regConfig.environments || {});
      
      const missingEnvs = perfEnvs.filter(env => !regEnvs.includes(env));
      if (missingEnvs.length > 0) {
        errors.push(`Environments missing in regression config: ${missingEnvs.join(', ')}`);
      }

    } catch (error) {
      errors.push(`Configuration validation error: ${error.message}`);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Method to reload configurations (useful for tests or config updates)
  async reloadConfigurations(): Promise<void> {
    this.performanceConfig = null;
    this.regressionConfig = null;
    await this.loadPerformanceBaselines();
    await this.loadRegressionThresholds();
  }
}

// Singleton instance for easy access
export const configLoader = new PerformanceConfigLoader();

// Helper function to quickly get baseline for an API endpoint
export async function getApiBaseline(endpoint: string): Promise<ApiBaseline | undefined> {
  return configLoader.getApiBaseline(endpoint);
}

// Helper function to get frontend metric budget
export async function getFrontendBudget(metric: string): Promise<MetricBudget | undefined> {
  return configLoader.getFrontendBudget(metric);
}

// Helper function to get regression threshold
export async function getRegressionThreshold(category: string, metric: string): Promise<number> {
  return configLoader.getRegressionThreshold(category, metric);
}