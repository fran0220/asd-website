#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

class MemoryMonitor {
  constructor(options = {}) {
    this.interval = options.interval || 5000; // 5 seconds
    this.duration = options.duration || 300000; // 5 minutes
    this.outputFile = options.outputFile || path.join(__dirname, 'reports', `memory-report-${Date.now()}.json`);
    this.thresholds = {
      heapUsed: 500 * 1024 * 1024, // 500MB
      rss: 1000 * 1024 * 1024, // 1GB
      cpuUsage: 80 // 80%
    };
    
    this.metrics = [];
    this.alerts = [];
    this.isRunning = false;
    
    this.ensureReportsDir();
  }

  ensureReportsDir() {
    const reportsDir = path.dirname(this.outputFile);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
  }

  getCurrentMetrics() {
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    return {
      timestamp: new Date().toISOString(),
      memory: {
        rss: memUsage.rss,
        heapTotal: memUsage.heapTotal,
        heapUsed: memUsage.heapUsed,
        external: memUsage.external,
        arrayBuffers: memUsage.arrayBuffers
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system
      },
      uptime: process.uptime()
    };
  }

  async getSystemMetrics() {
    return new Promise((resolve) => {
      exec('ps -o %cpu,%mem,rss,vsz -p ' + process.pid, (error, stdout) => {
        if (error) {
          resolve({ cpu: 0, mem: 0, rss: 0, vsz: 0 });
          return;
        }

        const lines = stdout.trim().split('\n');
        if (lines.length < 2) {
          resolve({ cpu: 0, mem: 0, rss: 0, vsz: 0 });
          return;
        }

        const values = lines[1].trim().split(/\s+/);
        resolve({
          cpu: parseFloat(values[0]) || 0,
          mem: parseFloat(values[1]) || 0,
          rss: parseInt(values[2]) * 1024 || 0, // Convert KB to bytes
          vsz: parseInt(values[3]) * 1024 || 0  // Convert KB to bytes
        });
      });
    });
  }

  checkThresholds(metrics, systemMetrics) {
    const issues = [];

    if (metrics.memory.heapUsed > this.thresholds.heapUsed) {
      issues.push({
        type: 'memory',
        severity: 'warning',
        message: `Heap usage (${Math.round(metrics.memory.heapUsed / 1024 / 1024)}MB) exceeds threshold (${this.thresholds.heapUsed / 1024 / 1024}MB)`,
        value: metrics.memory.heapUsed,
        threshold: this.thresholds.heapUsed
      });
    }

    if (metrics.memory.rss > this.thresholds.rss) {
      issues.push({
        type: 'memory',
        severity: 'critical',
        message: `RSS memory (${Math.round(metrics.memory.rss / 1024 / 1024)}MB) exceeds threshold (${this.thresholds.rss / 1024 / 1024}MB)`,
        value: metrics.memory.rss,
        threshold: this.thresholds.rss
      });
    }

    if (systemMetrics.cpu > this.thresholds.cpuUsage) {
      issues.push({
        type: 'cpu',
        severity: 'warning',
        message: `CPU usage (${systemMetrics.cpu}%) exceeds threshold (${this.thresholds.cpuUsage}%)`,
        value: systemMetrics.cpu,
        threshold: this.thresholds.cpuUsage
      });
    }

    return issues;
  }

  async collectMetrics() {
    const metrics = this.getCurrentMetrics();
    const systemMetrics = await this.getSystemMetrics();
    
    const combinedMetrics = {
      ...metrics,
      system: systemMetrics
    };

    // Check thresholds
    const issues = this.checkThresholds(metrics, systemMetrics);
    if (issues.length > 0) {
      this.alerts.push({
        timestamp: metrics.timestamp,
        issues
      });
      
      issues.forEach(issue => {
        console.warn(`⚠️  ${issue.severity.toUpperCase()}: ${issue.message}`);
      });
    }

    this.metrics.push(combinedMetrics);
    
    // Log current status
    console.log(`Memory: ${Math.round(metrics.memory.heapUsed / 1024 / 1024)}MB heap, ${Math.round(metrics.memory.rss / 1024 / 1024)}MB RSS, CPU: ${systemMetrics.cpu}%`);
  }

  generateReport() {
    const report = {
      summary: {
        duration: this.duration,
        interval: this.interval,
        totalSamples: this.metrics.length,
        alertCount: this.alerts.length,
        startTime: this.metrics[0]?.timestamp,
        endTime: this.metrics[this.metrics.length - 1]?.timestamp
      },
      statistics: this.calculateStatistics(),
      metrics: this.metrics,
      alerts: this.alerts,
      thresholds: this.thresholds,
      recommendations: this.generateRecommendations()
    };

    fs.writeFileSync(this.outputFile, JSON.stringify(report, null, 2));
    console.log(`📊 Memory monitoring report saved: ${this.outputFile}`);
    
    return report;
  }

  calculateStatistics() {
    if (this.metrics.length === 0) return {};

    const heapUsed = this.metrics.map(m => m.memory.heapUsed);
    const rss = this.metrics.map(m => m.memory.rss);
    const cpu = this.metrics.map(m => m.system.cpu);

    return {
      memory: {
        heap: {
          min: Math.min(...heapUsed),
          max: Math.max(...heapUsed),
          avg: heapUsed.reduce((a, b) => a + b, 0) / heapUsed.length,
          p95: this.percentile(heapUsed, 95)
        },
        rss: {
          min: Math.min(...rss),
          max: Math.max(...rss),
          avg: rss.reduce((a, b) => a + b, 0) / rss.length,
          p95: this.percentile(rss, 95)
        }
      },
      cpu: {
        min: Math.min(...cpu),
        max: Math.max(...cpu),
        avg: cpu.reduce((a, b) => a + b, 0) / cpu.length,
        p95: this.percentile(cpu, 95)
      }
    };
  }

  percentile(arr, p) {
    const sorted = [...arr].sort((a, b) => a - b);
    const index = (p / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;

    if (upper >= sorted.length) return sorted[sorted.length - 1];
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  }

  generateRecommendations() {
    const recommendations = [];
    const stats = this.calculateStatistics();

    if (this.alerts.length > 0) {
      recommendations.push('Memory or CPU alerts were triggered during monitoring');
    }

    if (stats.memory?.heap.max > this.thresholds.heapUsed) {
      recommendations.push('Consider optimizing memory usage and implementing garbage collection tuning');
    }

    if (stats.cpu?.max > 80) {
      recommendations.push('High CPU usage detected - consider profiling and optimizing CPU-intensive operations');
    }

    if (this.alerts.filter(a => a.issues.some(i => i.severity === 'critical')).length > 0) {
      recommendations.push('Critical resource usage detected - immediate optimization required');
    }

    recommendations.push('Monitor garbage collection patterns during high load');
    recommendations.push('Consider implementing memory pooling for frequently allocated objects');

    return recommendations;
  }

  async start() {
    console.log('🔍 Starting memory and resource monitoring...');
    console.log(`Duration: ${this.duration / 1000}s, Interval: ${this.interval / 1000}s`);
    
    this.isRunning = true;
    const startTime = Date.now();

    return new Promise((resolve) => {
      const intervalId = setInterval(async () => {
        if (!this.isRunning || (Date.now() - startTime) >= this.duration) {
          clearInterval(intervalId);
          console.log('✅ Memory monitoring completed');
          const report = this.generateReport();
          resolve(report);
          return;
        }

        await this.collectMetrics();
      }, this.interval);
    });
  }

  stop() {
    this.isRunning = false;
  }
}

// Run if called directly
if (require.main === module) {
  const options = {
    duration: parseInt(process.env.MONITOR_DURATION) || 300000, // 5 minutes
    interval: parseInt(process.env.MONITOR_INTERVAL) || 5000,   // 5 seconds
  };

  const monitor = new MemoryMonitor(options);
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Stopping memory monitor...');
    monitor.stop();
  });

  monitor.start().then((report) => {
    console.log('\n📋 Memory Monitoring Summary:');
    console.log(`   Total Samples: ${report.summary.totalSamples}`);
    console.log(`   Alerts: ${report.summary.alertCount}`);
    if (report.statistics.memory) {
      console.log(`   Peak Heap: ${Math.round(report.statistics.memory.heap.max / 1024 / 1024)}MB`);
      console.log(`   Peak RSS: ${Math.round(report.statistics.memory.rss.max / 1024 / 1024)}MB`);
    }
    if (report.statistics.cpu) {
      console.log(`   Peak CPU: ${report.statistics.cpu.max.toFixed(1)}%`);
    }
  });
}

module.exports = MemoryMonitor;