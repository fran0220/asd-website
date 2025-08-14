import { PrismaClient } from '@prisma/client';
import { config } from 'dotenv';
import path from 'path';

// Load test environment variables
config({ path: path.join(process.cwd(), 'asd-backend', '.env.test') });

export interface TestDatabaseConfig {
  client: PrismaClient;
  connectionUrl: string;
  resetDatabase: () => Promise<void>;
  seedDatabase: () => Promise<void>;
  cleanupDatabase: () => Promise<void>;
}

class TestDatabaseManager {
  private static instance: TestDatabaseManager;
  private prismaClient: PrismaClient | null = null;
  
  private constructor() {}

  static getInstance(): TestDatabaseManager {
    if (!TestDatabaseManager.instance) {
      TestDatabaseManager.instance = new TestDatabaseManager();
    }
    return TestDatabaseManager.instance;
  }

  getClient(): PrismaClient {
    if (!this.prismaClient) {
      this.prismaClient = new PrismaClient({
        datasources: {
          db: {
            url: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/asd_test'
          }
        },
        log: process.env.NODE_ENV === 'test' ? [] : ['error'],
      });
    }
    return this.prismaClient;
  }

  async resetDatabase(): Promise<void> {
    const client = this.getClient();
    
    // Disable foreign key checks temporarily
    await client.$executeRaw`SET session_replication_role = replica;`;
    
    try {
      // Get all table names
      const tables = await client.$queryRaw<Array<{ tablename: string }>>`
        SELECT tablename FROM pg_tables WHERE schemaname = 'public';
      `;
      
      // Truncate all tables
      for (const table of tables) {
        if (table.tablename !== '_prisma_migrations') {
          await client.$executeRawUnsafe(`TRUNCATE TABLE "${table.tablename}" CASCADE;`);
        }
      }
    } finally {
      // Re-enable foreign key checks
      await client.$executeRaw`SET session_replication_role = DEFAULT;`;
    }
  }

  async seedDatabase(): Promise<void> {
    const client = this.getClient();
    
    // Create basic test data
    const testUser = await client.user.create({
      data: {
        id: 'test-user-1',
        name: 'Test User',
        email: 'test@example.com',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        role: 'parent'
      }
    });

    const testProfessional = await client.user.create({
      data: {
        id: 'test-professional-1',
        name: 'Test Professional',
        email: 'professional@example.com',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        role: 'professional',
        professionalCertificationStatus: 'VERIFIED'
      }
    });

    // Create professional profile
    await client.professional.create({
      data: {
        id: 'prof-1',
        userId: testProfessional.id,
        specialties: ['ASD_ASSESSMENT'],
        yearsOfExperience: 10,
        education: 'PhD in Clinical Psychology',
        licenseNumber: 'TEST-LIC-001',
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return;
  }

  async cleanupDatabase(): Promise<void> {
    await this.resetDatabase();
  }

  async disconnect(): Promise<void> {
    if (this.prismaClient) {
      await this.prismaClient.$disconnect();
      this.prismaClient = null;
    }
  }
}

export const testDatabase: TestDatabaseConfig = {
  get client() {
    return TestDatabaseManager.getInstance().getClient();
  },
  get connectionUrl() {
    return process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/asd_test';
  },
  resetDatabase: () => TestDatabaseManager.getInstance().resetDatabase(),
  seedDatabase: () => TestDatabaseManager.getInstance().seedDatabase(),
  cleanupDatabase: () => TestDatabaseManager.getInstance().cleanupDatabase()
};

export default testDatabase;