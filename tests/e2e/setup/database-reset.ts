import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import { config } from 'dotenv';
import path from 'path';

// Load test environment
config({ path: path.join(process.cwd(), 'asd-backend', '.env.test') });

export class DatabaseResetUtility {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      }
    });
  }

  async resetTestDatabase(): Promise<void> {
    console.log('🔄 Resetting test database...');
    
    try {
      // Check if test database exists
      await this.ensureTestDatabaseExists();
      
      // Reset database schema
      await this.resetSchema();
      
      // Run migrations
      await this.runMigrations();
      
      console.log('✅ Test database reset completed');
    } catch (error) {
      console.error('❌ Failed to reset test database:', error);
      throw error;
    }
  }

  private async ensureTestDatabaseExists(): Promise<void> {
    const dbUrl = new URL(process.env.DATABASE_URL!);
    const dbName = dbUrl.pathname.slice(1); // Remove leading '/'
    
    if (dbName !== 'asd_test') {
      throw new Error('Invalid test database name. Expected "asd_test"');
    }

    // Connect to PostgreSQL to check/create database
    const adminUrl = `${dbUrl.protocol}//${dbUrl.username}:${dbUrl.password}@${dbUrl.host}/postgres`;
    const adminPrisma = new PrismaClient({
      datasources: {
        db: { url: adminUrl }
      }
    });

    try {
      // Check if database exists
      const result = await adminPrisma.$queryRaw<Array<{ datname: string }>>`
        SELECT datname FROM pg_database WHERE datname = ${dbName};
      `;

      if (result.length === 0) {
        // Create database if it doesn't exist
        await adminPrisma.$executeRawUnsafe(`CREATE DATABASE "${dbName}";`);
        console.log(`📦 Created test database: ${dbName}`);
      }
    } finally {
      await adminPrisma.$disconnect();
    }
  }

  private async resetSchema(): Promise<void> {
    // Drop all tables except _prisma_migrations
    await this.prisma.$executeRaw`
      DO $$ DECLARE
        r RECORD;
      BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename != '_prisma_migrations') LOOP
          EXECUTE 'DROP TABLE IF EXISTS ' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
      END $$;
    `;
  }

  private async runMigrations(): Promise<void> {
    try {
      // Run Prisma migrations for test environment
      execSync('npx prisma migrate deploy', {
        cwd: path.join(process.cwd(), 'asd-backend'),
        env: {
          ...process.env,
          DATABASE_URL: process.env.DATABASE_URL
        },
        stdio: 'pipe'
      });
    } catch (error) {
      console.error('Migration error:', error);
      throw new Error('Failed to run database migrations');
    }
  }

  async seedTestData(): Promise<void> {
    console.log('🌱 Seeding test data...');
    
    try {
      // Create test users
      const testUser = await this.prisma.user.create({
        data: {
          id: 'test-user-parent',
          name: 'Test Parent',
          email: 'parent@test.com',
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'parent'
        }
      });

      const testProfessional = await this.prisma.user.create({
        data: {
          id: 'test-user-professional',
          name: 'Test Professional',
          email: 'professional@test.com',
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'professional',
          professionalCertificationStatus: 'VERIFIED'
        }
      });

      const testAdmin = await this.prisma.user.create({
        data: {
          id: 'test-user-admin',
          name: 'Test Admin',
          email: 'admin@test.com',
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'admin'
        }
      });

      // Create child profile
      await this.prisma.childProfile.create({
        data: {
          id: 'test-child-1',
          userId: testUser.id,
          childName: 'Test Child',
          birthDate: new Date('2020-01-01'),
          gender: 'Male',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });

      // Create professional profile
      await this.prisma.professional.create({
        data: {
          id: 'test-professional-1',
          userId: testProfessional.id,
          specialties: ['ASD_ASSESSMENT', 'BEHAVIORAL_THERAPY'],
          yearsOfExperience: 5,
          education: 'PhD Clinical Psychology',
          licenseNumber: 'PSY12345',
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });

      // Create collaboration need
      await this.prisma.collaborationNeed.create({
        data: {
          id: 'test-need-1',
          userId: testUser.id,
          title: 'Seeking ASD Assessment',
          description: 'Looking for professional assessment for my child',
          status: 'ACTIVE',
          urgency: 'HIGH',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });

      console.log('✅ Test data seeded successfully');
    } catch (error) {
      console.error('❌ Failed to seed test data:', error);
      throw error;
    }
  }

  async cleanup(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

export default DatabaseResetUtility;