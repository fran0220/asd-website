import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { testDatabase } from '../../e2e/setup/database-config';
import DatabaseResetUtility from '../../e2e/setup/database-reset';

describe('Test Database Environment Setup', () => {
  let resetUtility: DatabaseResetUtility;

  beforeEach(() => {
    resetUtility = new DatabaseResetUtility();
  });

  afterEach(async () => {
    await resetUtility.cleanup();
  });

  describe('Database Connection Isolation', () => {
    it('should use test database URL', () => {
      const testDbUrl = testDatabase.connectionUrl;
      expect(testDbUrl).toContain('asd_test');
      expect(testDbUrl).not.toContain('asd_dev');
      expect(testDbUrl).not.toContain('asd_prod');
    });

    it('should connect to test database successfully', async () => {
      const client = testDatabase.client;
      
      try {
        await client.$connect();
        const result = await client.$queryRaw`SELECT 1 as test`;
        expect(result).toEqual([{ test: 1 }]);
      } finally {
        await client.$disconnect();
      }
    });

    it('should verify test database isolation', async () => {
      const client = testDatabase.client;
      
      try {
        // Check current database name
        const result = await client.$queryRaw<Array<{ current_database: string }>>`
          SELECT current_database();
        `;
        
        expect(result[0].current_database).toBe('asd_test');
      } finally {
        await client.$disconnect();
      }
    });

    it('should use separate Redis database for tests', () => {
      const redisUrl = process.env.REDIS_URL;
      const redisDb = process.env.REDIS_DB;
      
      expect(redisUrl).toContain('redis://localhost:6379/1');
      expect(redisDb).toBe('1');
    });

    it('should have test-specific environment variables', () => {
      expect(process.env.NODE_ENV).toBe('test');
      expect(process.env.PORT).toBe('8083');
      expect(process.env.EMAIL_PROVIDER).toBe('mock');
      expect(process.env.MOCK_EXTERNAL_SERVICES).toBe('true');
    });
  });

  describe('Database Reset and Cleanup Functionality', () => {
    it('should reset database successfully', async () => {
      await expect(testDatabase.resetDatabase()).resolves.not.toThrow();
    });

    it('should seed test data successfully', async () => {
      await testDatabase.resetDatabase();
      await expect(testDatabase.seedDatabase()).resolves.not.toThrow();
      
      const client = testDatabase.client;
      const users = await client.user.findMany();
      expect(users.length).toBeGreaterThan(0);
    });

    it('should clean up database successfully', async () => {
      await testDatabase.seedDatabase();
      await testDatabase.cleanupDatabase();
      
      const client = testDatabase.client;
      const users = await client.user.findMany();
      expect(users.length).toBe(0);
    });

    it('should maintain data isolation between test runs', async () => {
      // First test run
      await testDatabase.resetDatabase();
      await testDatabase.seedDatabase();
      
      const client = testDatabase.client;
      let users = await client.user.findMany();
      const firstRunCount = users.length;
      
      // Reset and run again
      await testDatabase.resetDatabase();
      await testDatabase.seedDatabase();
      
      users = await client.user.findMany();
      const secondRunCount = users.length;
      
      expect(firstRunCount).toBe(secondRunCount);
      expect(firstRunCount).toBeGreaterThan(0);
    });

    it('should handle concurrent test database operations', async () => {
      const operations = [
        testDatabase.resetDatabase(),
        testDatabase.resetDatabase(),
        testDatabase.resetDatabase()
      ];
      
      await expect(Promise.all(operations)).resolves.not.toThrow();
    });
  });

  describe('Database Schema Validation', () => {
    it('should have required tables for testing', async () => {
      await testDatabase.resetDatabase();
      
      const client = testDatabase.client;
      const tables = await client.$queryRaw<Array<{ tablename: string }>>`
        SELECT tablename FROM pg_tables WHERE schemaname = 'public'
        ORDER BY tablename;
      `;
      
      const tableNames = tables.map(t => t.tablename);
      
      // Essential tables for testing
      expect(tableNames).toContain('users');
      expect(tableNames).toContain('sessions');
      expect(tableNames).toContain('accounts');
      expect(tableNames).toContain('child_profiles');
      expect(tableNames).toContain('professionals');
      expect(tableNames).toContain('collaboration_needs');
    });

    it('should support Better Auth models', async () => {
      await testDatabase.resetDatabase();
      await testDatabase.seedDatabase();
      
      const client = testDatabase.client;
      
      // Test user creation
      const user = await client.user.findFirst({
        where: { email: 'parent@test.com' }
      });
      
      expect(user).toBeDefined();
      expect(user?.role).toBe('parent');
      expect(user?.emailVerified).toBe(true);
    });

    it('should support business model relationships', async () => {
      await testDatabase.resetDatabase();
      await testDatabase.seedDatabase();
      
      const client = testDatabase.client;
      
      // Test user with child profile
      const userWithChild = await client.user.findFirst({
        where: { email: 'parent@test.com' },
        include: { childProfile: true }
      });
      
      expect(userWithChild?.childProfile).toBeDefined();
      expect(userWithChild?.childProfile?.childName).toBe('Test Child');
      
      // Test professional with profile
      const professional = await client.user.findFirst({
        where: { email: 'professional@test.com' },
        include: { professionalProfile: true }
      });
      
      expect(professional?.professionalProfile).toBeDefined();
      expect(professional?.professionalProfile?.isVerified).toBe(true);
    });
  });
});