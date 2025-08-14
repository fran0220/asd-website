import { PrismaClient } from '@prisma/client';

export interface OrganizationFixtureData {
  id: string;
  name: string;
  description?: string;
  type: string;
  status: string;
  settings?: any;
}

export interface MembershipFixtureData {
  userId: string;
  organizationId: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
}

export class OrganizationFixtures {
  constructor(private prisma: PrismaClient) {}

  async createTestOrganization(data?: Partial<OrganizationFixtureData>): Promise<string> {
    const orgData = {
      id: `org-${Date.now()}`,
      name: 'Test Organization',
      description: 'A test organization for e2e testing',
      type: 'CLINIC',
      status: 'ACTIVE',
      ...data
    };

    // Note: Organization model may not exist in the current schema
    // This is a placeholder for when it's implemented
    const organizationId = orgData.id;
    
    // For now, we'll just return the ID since the organization table might not exist
    return organizationId;
  }

  async createMembership(data: MembershipFixtureData): Promise<string> {
    const membership = await this.prisma.member.create({
      data: {
        id: `member-${data.userId}-${data.organizationId}`,
        userId: data.userId,
        organizationId: data.organizationId,
        role: data.role,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return membership.id;
  }

  async createOwnerMembership(userId: string, organizationId: string): Promise<string> {
    return this.createMembership({
      userId,
      organizationId,
      role: 'owner',
      status: 'active'
    });
  }

  async createAdminMembership(userId: string, organizationId: string): Promise<string> {
    return this.createMembership({
      userId,
      organizationId,
      role: 'admin',
      status: 'active'
    });
  }

  async createMemberMembership(userId: string, organizationId: string): Promise<string> {
    return this.createMembership({
      userId,
      organizationId,
      role: 'member',
      status: 'active'
    });
  }

  async createPendingInvitation(email: string, organizationId: string, invitedById: string, role: string = 'member'): Promise<string> {
    const invitation = await this.prisma.invitation.create({
      data: {
        id: `invite-${email.replace('@', '_at_')}-${organizationId}`,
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

  async acceptInvitation(invitationId: string): Promise<void> {
    await this.prisma.invitation.update({
      where: { id: invitationId },
      data: { status: 'ACCEPTED' }
    });
  }

  async rejectInvitation(invitationId: string): Promise<void> {
    await this.prisma.invitation.update({
      where: { id: invitationId },
      data: { status: 'REJECTED' }
    });
  }

  async createFullOrganization(ownerId: string, memberIds: string[] = []): Promise<{
    organizationId: string;
    ownerMembershipId: string;
    memberMembershipIds: string[];
  }> {
    const organizationId = await this.createTestOrganization();
    const ownerMembershipId = await this.createOwnerMembership(ownerId, organizationId);
    
    const memberMembershipIds = [];
    for (const memberId of memberIds) {
      const membershipId = await this.createMemberMembership(memberId, organizationId);
      memberMembershipIds.push(membershipId);
    }

    return {
      organizationId,
      ownerMembershipId,
      memberMembershipIds
    };
  }

  async cleanupOrganization(organizationId: string): Promise<void> {
    await this.prisma.invitation.deleteMany({ where: { organizationId } });
    await this.prisma.member.deleteMany({ where: { organizationId } });
    // If organization table exists, delete the organization
    // await this.prisma.organization.delete({ where: { id: organizationId } });
  }

  async cleanupAllOrganizations(): Promise<void> {
    await this.prisma.invitation.deleteMany();
    await this.prisma.member.deleteMany();
    // If organization table exists, delete all organizations
    // await this.prisma.organization.deleteMany();
  }
}

export default OrganizationFixtures;