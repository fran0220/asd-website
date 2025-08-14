import { PrismaClient } from '@prisma/client';
import UserFixtures from '../fixtures/user-fixtures';
import OrganizationFixtures from '../fixtures/organization-fixtures';
import CollaborationFixtures from '../fixtures/collaboration-fixtures';

export interface TestDataManager {
  users: UserFixtures;
  organizations: OrganizationFixtures;
  collaborations: CollaborationFixtures;
  cleanup: () => Promise<void>;
  reset: () => Promise<void>;
  seed: () => Promise<TestDataSeed>;
}

export interface TestDataSeed {
  users: {
    parent: string;
    professional: string;
    admin: string;
    supervisor: string;
  };
  profiles: {
    child: string;
    professionalProfile: string;
  };
  organizations: {
    testOrg: string;
  };
  collaborations: {
    activeNeed: string;
    matchedNeed: string;
  };
  sessions: {
    parentSession: string;
    professionalSession: string;
    adminSession: string;
  };
}

export class TestDataManagerImpl implements TestDataManager {
  public users: UserFixtures;
  public organizations: OrganizationFixtures;
  public collaborations: CollaborationFixtures;

  constructor(private prisma: PrismaClient) {
    this.users = new UserFixtures(prisma);
    this.organizations = new OrganizationFixtures(prisma);
    this.collaborations = new CollaborationFixtures(prisma);
  }

  async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up test data...');
    
    try {
      // Clean up in proper order to respect foreign key constraints
      await this.collaborations.cleanupAll();
      await this.organizations.cleanupAllOrganizations();
      await this.users.cleanupAll();
      
      console.log('✅ Test data cleanup completed');
    } catch (error) {
      console.error('❌ Test data cleanup failed:', error);
      throw error;
    }
  }

  async reset(): Promise<void> {
    console.log('🔄 Resetting test data...');
    
    await this.cleanup();
    
    // Verify tables are empty
    const userCount = await this.prisma.user.count();
    const needCount = await this.prisma.collaborationNeed.count();
    
    if (userCount > 0 || needCount > 0) {
      throw new Error('Failed to reset test data - tables not empty');
    }
    
    console.log('✅ Test data reset completed');
  }

  async seed(): Promise<TestDataSeed> {
    console.log('🌱 Seeding test data...');
    
    try {
      // Create users
      const parentId = await this.users.createParentUser({
        name: 'Test Parent User',
        email: 'parent@testdata.com'
      });

      const professionalId = await this.users.createProfessionalUser({
        name: 'Test Professional User',
        email: 'professional@testdata.com'
      });

      const adminId = await this.users.createAdminUser({
        name: 'Test Admin User',
        email: 'admin@testdata.com'
      });

      const supervisorId = await this.users.createSupervisorUser({
        name: 'Test Supervisor User',
        email: 'supervisor@testdata.com'
      });

      // Create profiles
      const { childId } = await this.users.createParentWithChild({
        userId: parentId,
        childName: 'Test Seed Child',
        birthDate: new Date('2018-06-15'),
        gender: 'Female'
      });

      const { profileId: professionalProfileId } = await this.users.createProfessionalWithProfile({
        userId: professionalId,
        specialties: ['ASD_ASSESSMENT', 'DEVELOPMENTAL_THERAPY'],
        yearsOfExperience: 8,
        education: 'PhD in Developmental Psychology',
        isVerified: true
      });

      // Create organization
      const testOrgId = await this.organizations.createTestOrganization({
        name: 'Test Seed Organization',
        description: 'Organization for test data seeding'
      });

      // Create organization memberships
      await this.organizations.createOwnerMembership(adminId, testOrgId);
      await this.organizations.createMemberMembership(professionalId, testOrgId);

      // Create collaboration needs
      const activeNeedId = await this.collaborations.createAssessmentNeed(
        parentId,
        'Test Seed Child'
      );

      const matchedNeedId = await this.collaborations.createTherapyNeed(
        parentId,
        'Behavioral Therapy'
      );
      await this.collaborations.markNeedAsMatched(matchedNeedId);

      // Create active sessions
      const parentSession = await this.users.createActiveSession(parentId);
      const professionalSession = await this.users.createActiveSession(professionalId);
      const adminSession = await this.users.createActiveSession(adminId);

      const seedData: TestDataSeed = {
        users: {
          parent: parentId,
          professional: professionalId,
          admin: adminId,
          supervisor: supervisorId
        },
        profiles: {
          child: childId,
          professionalProfile: professionalProfileId
        },
        organizations: {
          testOrg: testOrgId
        },
        collaborations: {
          activeNeed: activeNeedId,
          matchedNeed: matchedNeedId
        },
        sessions: {
          parentSession,
          professionalSession,
          adminSession
        }
      };

      console.log('✅ Test data seeding completed');
      return seedData;
      
    } catch (error) {
      console.error('❌ Test data seeding failed:', error);
      throw error;
    }
  }

  // Quick setup methods for common test scenarios
  async setupBasicUserScenario(): Promise<{
    parentId: string;
    professionalId: string;
    childId: string;
  }> {
    const parentId = await this.users.createParentUser();
    const professionalId = await this.users.createProfessionalUser();
    const { childId } = await this.users.createParentWithChild({ userId: parentId });

    return { parentId, professionalId, childId };
  }

  async setupCollaborationScenario(): Promise<{
    parentId: string;
    professionalId: string;
    needId: string;
    projectId: string;
  }> {
    const { parentId, professionalId } = await this.setupBasicUserScenario();
    const { needId, projectId } = await this.collaborations.createFullCollaborationWorkflow(
      parentId,
      professionalId
    );

    return { parentId, professionalId, needId, projectId };
  }

  async setupOrganizationScenario(): Promise<{
    adminId: string;
    organizationId: string;
    memberIds: string[];
  }> {
    const adminId = await this.users.createAdminUser();
    const member1Id = await this.users.createProfessionalUser();
    const member2Id = await this.users.createProfessionalUser();

    const { organizationId } = await this.organizations.createFullOrganization(
      adminId,
      [member1Id, member2Id]
    );

    return {
      adminId,
      organizationId,
      memberIds: [member1Id, member2Id]
    };
  }

  async setupAuthenticationScenario(): Promise<{
    userIds: string[];
    activeSessions: string[];
    expiredSessions: string[];
  }> {
    const userIds = [
      await this.users.createParentUser(),
      await this.users.createProfessionalUser(),
      await this.users.createAdminUser()
    ];

    const activeSessions = [];
    const expiredSessions = [];

    for (const userId of userIds) {
      const activeSession = await this.users.createActiveSession(userId);
      const expiredSession = await this.users.createExpiredSession(userId);
      
      activeSessions.push(activeSession);
      expiredSessions.push(expiredSession);
    }

    return { userIds, activeSessions, expiredSessions };
  }
}

export function createTestDataManager(prisma: PrismaClient): TestDataManager {
  return new TestDataManagerImpl(prisma);
}

export default TestDataManagerImpl;