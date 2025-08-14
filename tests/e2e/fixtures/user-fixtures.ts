import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export interface UserFixtureData {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'parent' | 'professional' | 'admin' | 'supervisor';
  emailVerified?: boolean;
  professionalCertificationStatus?: string;
}

export interface ChildProfileFixtureData {
  id: string;
  userId: string;
  childName: string;
  birthDate: Date;
  gender?: string;
  diagnosis?: string;
  notes?: string;
}

export interface ProfessionalFixtureData {
  id: string;
  userId: string;
  specialties: string[];
  yearsOfExperience: number;
  education: string;
  licenseNumber: string;
  isVerified: boolean;
  bio?: string;
  hourlyRate?: number;
}

export class UserFixtures {
  constructor(private prisma: PrismaClient) {}

  // Parent Users
  async createParentUser(overrides: Partial<UserFixtureData> = {}): Promise<string> {
    const userData = {
      id: `parent-${Date.now()}`,
      name: 'Test Parent',
      email: `parent${Date.now()}@test.com`,
      password: 'TestPassword123!',
      role: 'parent' as const,
      emailVerified: true,
      ...overrides
    };

    const hashedPassword = userData.password ? await bcrypt.hash(userData.password, 10) : undefined;

    const user = await this.prisma.user.create({
      data: {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        emailVerified: userData.emailVerified,
        role: userData.role,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Create credential account
    if (hashedPassword) {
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

    return user.id;
  }

  async createParentWithChild(childData?: Partial<ChildProfileFixtureData>): Promise<{ parentId: string; childId: string }> {
    const parentId = await this.createParentUser();
    
    const childProfileData = {
      id: `child-${Date.now()}`,
      userId: parentId,
      childName: 'Test Child',
      birthDate: new Date('2018-03-15'),
      gender: 'Male',
      ...childData
    };

    const child = await this.prisma.childProfile.create({
      data: {
        id: childProfileData.id,
        userId: childProfileData.userId,
        childName: childProfileData.childName,
        birthDate: childProfileData.birthDate,
        gender: childProfileData.gender,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return { parentId, childId: child.id };
  }

  // Professional Users
  async createProfessionalUser(overrides: Partial<UserFixtureData> = {}): Promise<string> {
    const userData = {
      id: `professional-${Date.now()}`,
      name: 'Test Professional',
      email: `professional${Date.now()}@test.com`,
      password: 'TestPassword123!',
      role: 'professional' as const,
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED',
      ...overrides
    };

    const hashedPassword = userData.password ? await bcrypt.hash(userData.password, 10) : undefined;

    const user = await this.prisma.user.create({
      data: {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        emailVerified: userData.emailVerified,
        role: userData.role,
        professionalCertificationStatus: userData.professionalCertificationStatus,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    if (hashedPassword) {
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

    return user.id;
  }

  async createProfessionalWithProfile(professionalData?: Partial<ProfessionalFixtureData>): Promise<{ professionalId: string; profileId: string }> {
    const professionalId = await this.createProfessionalUser();
    
    const profileData = {
      id: `prof-profile-${Date.now()}`,
      userId: professionalId,
      specialties: ['ASD_ASSESSMENT', 'BEHAVIORAL_THERAPY'],
      yearsOfExperience: 5,
      education: 'PhD in Clinical Psychology',
      licenseNumber: `LIC-${Date.now()}`,
      isVerified: true,
      ...professionalData
    };

    const profile = await this.prisma.professional.create({
      data: {
        id: profileData.id,
        userId: profileData.userId,
        specialties: profileData.specialties,
        yearsOfExperience: profileData.yearsOfExperience,
        education: profileData.education,
        licenseNumber: profileData.licenseNumber,
        isVerified: profileData.isVerified,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return { professionalId, profileId: profile.id };
  }

  // Admin Users
  async createAdminUser(overrides: Partial<UserFixtureData> = {}): Promise<string> {
    const userData = {
      id: `admin-${Date.now()}`,
      name: 'Test Admin',
      email: `admin${Date.now()}@test.com`,
      password: 'AdminPassword123!',
      role: 'admin' as const,
      emailVerified: true,
      ...overrides
    };

    const hashedPassword = userData.password ? await bcrypt.hash(userData.password, 10) : undefined;

    const user = await this.prisma.user.create({
      data: {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        emailVerified: userData.emailVerified,
        role: userData.role,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    if (hashedPassword) {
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

    return user.id;
  }

  // Supervisor Users
  async createSupervisorUser(overrides: Partial<UserFixtureData> = {}): Promise<string> {
    const userData = {
      id: `supervisor-${Date.now()}`,
      name: 'Test Supervisor',
      email: `supervisor${Date.now()}@test.com`,
      password: 'SupervisorPassword123!',
      role: 'supervisor' as const,
      emailVerified: true,
      ...overrides
    };

    const hashedPassword = userData.password ? await bcrypt.hash(userData.password, 10) : undefined;

    const user = await this.prisma.user.create({
      data: {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        emailVerified: userData.emailVerified,
        role: userData.role,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    if (hashedPassword) {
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

    return user.id;
  }

  // Session Management
  async createActiveSession(userId: string): Promise<string> {
    const token = `session-${userId}-${Date.now()}`;
    
    await this.prisma.session.create({
      data: {
        id: `session-${userId}-${Date.now()}`,
        token,
        userId,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        ipAddress: '127.0.0.1',
        userAgent: 'Test User Agent',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return token;
  }

  async createExpiredSession(userId: string): Promise<string> {
    const token = `expired-session-${userId}-${Date.now()}`;
    
    await this.prisma.session.create({
      data: {
        id: `expired-session-${userId}-${Date.now()}`,
        token,
        userId,
        expiresAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        ipAddress: '127.0.0.1',
        userAgent: 'Test User Agent',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return token;
  }

  // Organization and Membership
  async createOrganizationMembership(userId: string, organizationId: string, role: string = 'member'): Promise<string> {
    const membership = await this.prisma.member.create({
      data: {
        id: `member-${userId}-${organizationId}`,
        userId,
        organizationId,
        role,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return membership.id;
  }

  async createInvitation(email: string, organizationId: string, invitedById: string, role: string = 'member'): Promise<string> {
    const invitation = await this.prisma.invitation.create({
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

    return invitation.id;
  }

  // Cleanup
  async cleanupAll(): Promise<void> {
    // Delete in order to respect foreign key constraints
    await this.prisma.invitation.deleteMany();
    await this.prisma.member.deleteMany();
    await this.prisma.session.deleteMany();
    await this.prisma.account.deleteMany();
    await this.prisma.collaborationNeed.deleteMany();
    await this.prisma.childProfile.deleteMany();
    await this.prisma.professional.deleteMany();
    await this.prisma.user.deleteMany();
  }

  async cleanupUser(userId: string): Promise<void> {
    // Delete user-specific data
    await this.prisma.invitation.deleteMany({ where: { invitedById: userId } });
    await this.prisma.member.deleteMany({ where: { userId } });
    await this.prisma.session.deleteMany({ where: { userId } });
    await this.prisma.account.deleteMany({ where: { userId } });
    await this.prisma.collaborationNeed.deleteMany({ where: { userId } });
    await this.prisma.childProfile.deleteMany({ where: { userId } });
    await this.prisma.professional.deleteMany({ where: { userId } });
    await this.prisma.user.delete({ where: { id: userId } });
  }
}

export default UserFixtures;