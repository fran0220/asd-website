import { PrismaClient, User } from '@prisma/client';
import bcrypt from 'bcryptjs';

export interface TestUserData {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
  emailVerified?: boolean;
  professionalCertificationStatus?: string;
}

export interface TestSessionData {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface TestAccountData {
  id: string;
  accountId: string;
  providerId: string;
  userId: string;
  password?: string;
}

export class BetterAuthFixtures {
  constructor(private prisma: PrismaClient) {}

  async createTestUser(userData: TestUserData): Promise<User> {
    const hashedPassword = userData.password ? await bcrypt.hash(userData.password, 10) : undefined;
    
    const user = await this.prisma.user.create({
      data: {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        emailVerified: userData.emailVerified ?? true,
        role: userData.role,
        professionalCertificationStatus: userData.professionalCertificationStatus,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Create account with password if provided
    if (userData.password && hashedPassword) {
      await this.prisma.account.create({
        data: {
          id: `account-${userData.id}`,
          accountId: userData.id,
          providerId: 'credential',
          userId: userData.id,
          password: hashedPassword,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    }

    return user;
  }

  async createTestSession(sessionData: TestSessionData): Promise<void> {
    await this.prisma.session.create({
      data: {
        id: sessionData.id,
        token: sessionData.token,
        userId: sessionData.userId,
        expiresAt: sessionData.expiresAt,
        ipAddress: sessionData.ipAddress,
        userAgent: sessionData.userAgent,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
  }

  async createParentUser(overrides: Partial<TestUserData> = {}): Promise<User> {
    return this.createTestUser({
      id: 'test-parent-user',
      name: 'Test Parent',
      email: 'parent@test.com',
      password: 'TestPassword123!',
      role: 'parent',
      ...overrides
    });
  }

  async createProfessionalUser(overrides: Partial<TestUserData> = {}): Promise<User> {
    const user = await this.createTestUser({
      id: 'test-professional-user',
      name: 'Test Professional',
      email: 'professional@test.com',
      password: 'TestPassword123!',
      role: 'professional',
      professionalCertificationStatus: 'VERIFIED',
      ...overrides
    });

    // Create professional profile
    await this.prisma.professional.create({
      data: {
        id: `prof-${user.id}`,
        userId: user.id,
        specialties: ['ASD_ASSESSMENT', 'BEHAVIORAL_THERAPY'],
        yearsOfExperience: 5,
        education: 'PhD in Clinical Psychology',
        licenseNumber: 'TEST-LIC-001',
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return user;
  }

  async createAdminUser(overrides: Partial<TestUserData> = {}): Promise<User> {
    return this.createTestUser({
      id: 'test-admin-user',
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'AdminPassword123!',
      role: 'admin',
      ...overrides
    });
  }

  async createSupervisorUser(overrides: Partial<TestUserData> = {}): Promise<User> {
    return this.createTestUser({
      id: 'test-supervisor-user',
      name: 'Test Supervisor',
      email: 'supervisor@test.com',
      password: 'SupervisorPassword123!',
      role: 'supervisor',
      ...overrides
    });
  }

  async createUserWithChildProfile(overrides: Partial<TestUserData> = {}): Promise<User> {
    const user = await this.createParentUser(overrides);
    
    await this.prisma.childProfile.create({
      data: {
        id: `child-${user.id}`,
        userId: user.id,
        childName: 'Test Child',
        birthDate: new Date('2018-06-15'),
        gender: 'Female',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return user;
  }

  async createActiveSession(userId: string): Promise<string> {
    const token = `test-session-${userId}-${Date.now()}`;
    
    await this.createTestSession({
      id: `session-${userId}`,
      userId,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      ipAddress: '127.0.0.1',
      userAgent: 'Test User Agent'
    });

    return token;
  }

  async createExpiredSession(userId: string): Promise<string> {
    const token = `expired-session-${userId}-${Date.now()}`;
    
    await this.createTestSession({
      id: `expired-session-${userId}`,
      userId,
      token,
      expiresAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
      ipAddress: '127.0.0.1',
      userAgent: 'Test User Agent'
    });

    return token;
  }

  async createOrganizationMembership(userId: string, organizationId: string, role: string = 'member'): Promise<void> {
    await this.prisma.member.create({
      data: {
        id: `member-${userId}-${organizationId}`,
        userId,
        organizationId,
        role,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
  }

  async createInvitation(email: string, organizationId: string, invitedById: string, role: string = 'member'): Promise<void> {
    await this.prisma.invitation.create({
      data: {
        id: `invitation-${email}-${organizationId}`,
        email,
        organizationId,
        role,
        status: 'PENDING',
        invitedById,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
  }

  async cleanupTestUsers(): Promise<void> {
    // Clean up in proper order due to foreign key constraints
    await this.prisma.invitation.deleteMany();
    await this.prisma.member.deleteMany();
    await this.prisma.session.deleteMany();
    await this.prisma.account.deleteMany();
    await this.prisma.collaborationNeed.deleteMany();
    await this.prisma.childProfile.deleteMany();
    await this.prisma.professional.deleteMany();
    await this.prisma.user.deleteMany();
  }
}

export default BetterAuthFixtures;