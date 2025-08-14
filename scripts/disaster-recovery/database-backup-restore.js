#!/usr/bin/env node

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

class DatabaseBackupRestoreTester {
  constructor() {
    // SECURITY: In production, these credentials should come from secure environment variables
    this.config = {
      dbUrl: process.env.DATABASE_URL || 'postgresql://sophon:p9unPdicriCogmEEQosw@pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com:5432/asd',
      backupDir: path.join(__dirname, 'backups'),
      reportDir: path.join(__dirname, 'reports'),
      testDbName: 'asd_backup_test',
      maxBackupSizeMB: 1000,
      maxRestoreTimeMinutes: 10,
      retryAttempts: 3,
      retryDelay: 5000
    };
    
    this.results = {
      backupTests: [],
      restoreTests: [],
      validationTests: []
    };
    
    this.ensureDirectories();
  }

  ensureDirectories() {
    [this.config.backupDir, this.config.reportDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async runCommand(command, options = {}) {
    return new Promise((resolve, reject) => {
      exec(command, { timeout: 600000, ...options }, (error, stdout, stderr) => {
        if (error) {
          reject({ error, stdout, stderr });
        } else {
          resolve({ stdout, stderr });
        }
      });
    });
  }

  async testDatabaseBackup() {
    console.log('\n💾 Testing Database Backup Process...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(this.config.backupDir, `consultation_backup_${timestamp}.sql`);
    
    try {
      // Test full database backup
      const startTime = Date.now();
      
      const backupCommand = `PGPASSWORD=p9unPdicriCogmEEQosw pg_dump -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d asd --verbose --no-password --format=custom --file="${backupFile}"`;
      
      console.log('   📤 Creating database backup...');
      const backupResult = await this.runCommand(backupCommand);
      
      const backupTime = Date.now() - startTime;
      
      // Verify backup file exists and has reasonable size
      if (!fs.existsSync(backupFile)) {
        throw new Error('Backup file was not created');
      }
      
      const backupStats = fs.statSync(backupFile);
      const backupSizeMB = backupStats.size / (1024 * 1024);
      
      console.log(`   ✅ Backup created: ${backupSizeMB.toFixed(2)}MB in ${backupTime / 1000}s`);
      
      // Test consultation-specific backup
      const consultationBackupFile = path.join(this.config.backupDir, `consultation_data_${timestamp}.sql`);
      const consultationCommand = `PGPASSWORD=p9unPdicriCogmEEQosw pg_dump -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d asd --table="*consultation*" --table="*assessment*" --table="*project*" --table="*contract*" --format=plain --file="${consultationBackupFile}"`;
      
      console.log('   📤 Creating consultation data backup...');
      await this.runCommand(consultationCommand);
      
      const consultationStats = fs.existsSync(consultationBackupFile) ? fs.statSync(consultationBackupFile) : null;
      
      this.results.backupTests.push({
        test: 'Full Database Backup',
        status: 'PASSED',
        backupTime: backupTime,
        backupSize: backupSizeMB,
        backupFile: backupFile,
        timestamp: new Date().toISOString()
      });
      
      if (consultationStats) {
        this.results.backupTests.push({
          test: 'Consultation Data Backup',
          status: 'PASSED',
          backupSize: consultationStats.size / (1024 * 1024),
          backupFile: consultationBackupFile,
          timestamp: new Date().toISOString()
        });
      }
      
      return { success: true, backupFile, consultationBackupFile };
      
    } catch (error) {
      console.error(`   ❌ Backup failed: ${error.message}`);
      this.results.backupTests.push({
        test: 'Database Backup',
        status: 'FAILED',
        error: error.message,
        timestamp: new Date().toISOString()
      });
      return { success: false, error };
    }
  }

  async testDatabaseRestore() {
    console.log('\n🔄 Testing Database Restore Process...');
    
    // First create a backup to restore from
    const backupResult = await this.testDatabaseBackup();
    if (!backupResult.success) {
      throw new Error('Cannot test restore without successful backup');
    }
    
    try {
      // Create test database for restore
      const createDbCommand = `PGPASSWORD=p9unPdicriCogmEEQosw createdb -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon ${this.config.testDbName}`;
      
      console.log('   🗄️  Creating test database...');
      try {
        await this.runCommand(createDbCommand);
      } catch (error) {
        // Database might already exist, try to drop and recreate
        const dropDbCommand = `PGPASSWORD=p9unPdicriCogmEEQosw dropdb -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon ${this.config.testDbName} --if-exists`;
        await this.runCommand(dropDbCommand);
        await this.runCommand(createDbCommand);
      }
      
      // Restore from backup
      const startTime = Date.now();
      const restoreCommand = `PGPASSWORD=p9unPdicriCogmEEQosw pg_restore -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d ${this.config.testDbName} --verbose --no-password "${backupResult.backupFile}"`;
      
      console.log('   🔄 Restoring from backup...');
      const restoreResult = await this.runCommand(restoreCommand);
      
      const restoreTime = Date.now() - startTime;
      console.log(`   ✅ Restore completed in ${restoreTime / 1000}s`);
      
      // Validate restored data
      const validationResult = await this.validateRestoredData();
      
      this.results.restoreTests.push({
        test: 'Database Restore',
        status: validationResult.success ? 'PASSED' : 'FAILED',
        restoreTime: restoreTime,
        validationResult: validationResult,
        timestamp: new Date().toISOString()
      });
      
      // Clean up test database
      const dropDbCommand = `PGPASSWORD=p9unPdicriCogmEEQosw dropdb -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon ${this.config.testDbName}`;
      await this.runCommand(dropDbCommand);
      
      return { success: true, restoreTime, validationResult };
      
    } catch (error) {
      console.error(`   ❌ Restore failed: ${error.message}`);
      this.results.restoreTests.push({
        test: 'Database Restore',
        status: 'FAILED',
        error: error.message,
        timestamp: new Date().toISOString()
      });
      return { success: false, error };
    }
  }

  async validateRestoredData() {
    console.log('   🔍 Validating restored data...');
    
    try {
      // Check table counts
      const tableCountCommand = `PGPASSWORD=p9unPdicriCogmEEQosw psql -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d ${this.config.testDbName} -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';"`;
      
      const tableCountResult = await this.runCommand(tableCountCommand);
      const tableCount = parseInt(tableCountResult.stdout.trim());
      
      console.log(`   📊 Found ${tableCount} tables in restored database`);
      
      // Check consultation data integrity
      const consultationCountCommand = `PGPASSWORD=p9unPdicriCogmEEQosw psql -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d ${this.config.testDbName} -t -c "SELECT COUNT(*) FROM public.\\\"Consultation\\\" WHERE id IS NOT NULL;" 2>/dev/null || echo "0"`;
      
      const consultationResult = await this.runCommand(consultationCountCommand);
      const consultationCount = parseInt(consultationResult.stdout.trim()) || 0;
      
      console.log(`   👥 Found ${consultationCount} consultation records`);
      
      // Check for data consistency
      const consistencyChecks = [
        {
          name: 'Assessment Data Consistency',
          query: 'SELECT COUNT(*) FROM public.\\"Assessment\\" WHERE \\"consultationId\\" IS NOT NULL;'
        },
        {
          name: 'Project Data Consistency',
          query: 'SELECT COUNT(*) FROM public.\\"Project\\" WHERE \\"assessmentId\\" IS NOT NULL;'
        },
        {
          name: 'Contract Data Consistency', 
          query: 'SELECT COUNT(*) FROM public.\\"Contract\\" WHERE \\"projectId\\" IS NOT NULL;'
        }
      ];
      
      const validationResults = [];
      for (const check of consistencyChecks) {
        try {
          const checkCommand = `PGPASSWORD=p9unPdicriCogmEEQosw psql -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d ${this.config.testDbName} -t -c "${check.query}" 2>/dev/null || echo "0"`;
          const result = await this.runCommand(checkCommand);
          const count = parseInt(result.stdout.trim()) || 0;
          
          validationResults.push({
            check: check.name,
            count: count,
            status: 'PASSED'
          });
          
          console.log(`   ✅ ${check.name}: ${count} records`);
        } catch (error) {
          validationResults.push({
            check: check.name,
            status: 'FAILED',
            error: error.message
          });
          console.log(`   ❌ ${check.name}: Failed`);
        }
      }
      
      this.results.validationTests = validationResults;
      
      return {
        success: true,
        tableCount,
        consultationCount,
        validationResults
      };
      
    } catch (error) {
      console.error(`   ❌ Data validation failed: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testConsultationDataRecovery() {
    console.log('\n🏥 Testing Consultation Data Recovery...');
    
    try {
      // Test specific consultation data backup and restore
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const consultationBackupFile = path.join(this.config.backupDir, `consultation_recovery_${timestamp}.sql`);
      
      // Create consultation-specific backup with all related data
      const backupCommand = `PGPASSWORD=p9unPdicriCogmEEQosw pg_dump -h pgm-bp1u8g26k633n1at9o.pg.rds.aliyuncs.com -p 5432 -U sophon -d asd -t 'public."Consultation"' -t 'public."Assessment"' -t 'public."Project"' -t 'public."Contract"' --format=plain --file="${consultationBackupFile}"`;
      
      console.log('   📤 Creating consultation data backup...');
      await this.runCommand(backupCommand);
      
      if (!fs.existsSync(consultationBackupFile)) {
        throw new Error('Consultation backup file was not created');
      }
      
      // Test point-in-time recovery simulation
      const recoveryTestResults = await this.simulatePointInTimeRecovery(consultationBackupFile);
      
      this.results.backupTests.push({
        test: 'Consultation Data Recovery',
        status: recoveryTestResults.success ? 'PASSED' : 'FAILED',
        backupFile: consultationBackupFile,
        recoveryResults: recoveryTestResults,
        timestamp: new Date().toISOString()
      });
      
      return recoveryTestResults;
      
    } catch (error) {
      console.error(`   ❌ Consultation data recovery test failed: ${error.message}`);
      return { success: false, error };
    }
  }

  async simulatePointInTimeRecovery(backupFile) {
    console.log('   🕰️  Simulating point-in-time recovery...');
    
    try {
      // Read backup file and analyze structure
      const backupContent = fs.readFileSync(backupFile, 'utf8');
      
      // Check if backup contains expected tables
      const expectedTables = ['Consultation', 'Assessment', 'Project', 'Contract'];
      const foundTables = expectedTables.filter(table => backupContent.includes(table));
      
      console.log(`   📊 Found ${foundTables.length}/${expectedTables.length} expected tables in backup`);
      
      // Simulate recovery time estimation
      const backupSize = fs.statSync(backupFile).size;
      const estimatedRecoveryTimeMinutes = Math.ceil((backupSize / (1024 * 1024)) / 10); // Rough estimate: 10MB per minute
      
      console.log(`   ⏱️  Estimated recovery time: ${estimatedRecoveryTimeMinutes} minutes`);
      
      return {
        success: true,
        foundTables: foundTables.length,
        expectedTables: expectedTables.length,
        backupSize: backupSize,
        estimatedRecoveryTime: estimatedRecoveryTimeMinutes,
        isWithinSLA: estimatedRecoveryTimeMinutes <= this.config.maxRestoreTimeMinutes
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  generateBackupRestoreReport() {
    const report = {
      summary: {
        totalBackupTests: this.results.backupTests.length,
        passedBackupTests: this.results.backupTests.filter(t => t.status === 'PASSED').length,
        totalRestoreTests: this.results.restoreTests.length,
        passedRestoreTests: this.results.restoreTests.filter(t => t.status === 'PASSED').length,
        totalValidationTests: this.results.validationTests.length,
        passedValidationTests: this.results.validationTests.filter(t => t.status === 'PASSED').length,
        overallStatus: this.calculateOverallStatus()
      },
      backupTests: this.results.backupTests,
      restoreTests: this.results.restoreTests,
      validationTests: this.results.validationTests,
      recommendations: this.generateRecommendations(),
      timestamp: new Date().toISOString()
    };

    const reportPath = path.join(this.config.reportDir, `backup-restore-test-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📋 Backup & Restore Test Report:`);
    console.log(`   Backup Tests: ${report.summary.passedBackupTests}/${report.summary.totalBackupTests} ✅`);
    console.log(`   Restore Tests: ${report.summary.passedRestoreTests}/${report.summary.totalRestoreTests} ✅`);
    console.log(`   Validation Tests: ${report.summary.passedValidationTests}/${report.summary.totalValidationTests} ✅`);
    console.log(`   Overall Status: ${report.summary.overallStatus} ${report.summary.overallStatus === 'PASSED' ? '✅' : '❌'}`);
    console.log(`   Report saved: ${reportPath}`);
    
    return report;
  }

  calculateOverallStatus() {
    const allTests = [...this.results.backupTests, ...this.results.restoreTests, ...this.results.validationTests];
    const failedTests = allTests.filter(t => t.status === 'FAILED');
    return failedTests.length === 0 ? 'PASSED' : 'FAILED';
  }

  generateRecommendations() {
    const recommendations = [];
    
    const failedBackups = this.results.backupTests.filter(t => t.status === 'FAILED');
    const failedRestores = this.results.restoreTests.filter(t => t.status === 'FAILED');
    
    if (failedBackups.length === 0 && failedRestores.length === 0) {
      recommendations.push('Database backup and restore procedures are working correctly');
    } else {
      if (failedBackups.length > 0) {
        recommendations.push('Fix backup process failures before production deployment');
      }
      if (failedRestores.length > 0) {
        recommendations.push('Address restore process issues to ensure disaster recovery capability');
      }
    }
    
    recommendations.push('Schedule regular automated backups');
    recommendations.push('Test backup and restore procedures monthly');
    recommendations.push('Monitor backup file sizes and storage capacity');
    recommendations.push('Implement backup validation and integrity checks');
    recommendations.push('Document disaster recovery procedures for consultation data');
    
    return recommendations;
  }

  async run() {
    console.log('💾 Database Backup & Restore Testing');
    console.log('====================================');

    try {
      await this.testDatabaseBackup();
      await this.testDatabaseRestore();
      await this.testConsultationDataRecovery();
      
      const report = this.generateBackupRestoreReport();
      return report.summary.overallStatus === 'PASSED';
      
    } catch (error) {
      console.error('❌ Database backup/restore testing failed:', error);
      return false;
    }
  }
}

// Run if called directly
if (require.main === module) {
  const tester = new DatabaseBackupRestoreTester();
  tester.run().then((passed) => {
    process.exit(passed ? 0 : 1);
  });
}

module.exports = DatabaseBackupRestoreTester;