import { PrismaClient } from '@prisma/client';

export interface CollaborationNeedFixtureData {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: 'ACTIVE' | 'MATCHED' | 'COMPLETED' | 'CANCELLED';
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  specialtyRequired?: string[];
  budget?: number;
  timeline?: string;
}

export interface ProjectFixtureData {
  id: string;
  name: string;
  description: string;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  type: string;
  createdById: string;
  organizationId?: string;
}

export class CollaborationFixtures {
  constructor(private prisma: PrismaClient) {}

  // Collaboration Needs
  async createCollaborationNeed(data?: Partial<CollaborationNeedFixtureData>): Promise<string> {
    const needData = {
      id: `need-${Date.now()}`,
      userId: `user-${Date.now()}`, // Will be overridden
      title: 'Test Collaboration Need',
      description: 'A test collaboration need for e2e testing',
      status: 'ACTIVE' as const,
      urgency: 'MEDIUM' as const,
      ...data
    };

    const need = await this.prisma.collaborationNeed.create({
      data: {
        id: needData.id,
        userId: needData.userId,
        title: needData.title,
        description: needData.description,
        status: needData.status,
        urgency: needData.urgency,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return need.id;
  }

  async createAssessmentNeed(parentUserId: string, childName: string = 'Test Child'): Promise<string> {
    return this.createCollaborationNeed({
      userId: parentUserId,
      title: `ASD Assessment for ${childName}`,
      description: `Seeking professional assessment for ${childName}. Looking for experienced professional with ASD specialization.`,
      status: 'ACTIVE',
      urgency: 'HIGH'
    });
  }

  async createTherapyNeed(parentUserId: string, therapyType: string = 'Behavioral Therapy'): Promise<string> {
    return this.createCollaborationNeed({
      userId: parentUserId,
      title: `${therapyType} Support Needed`,
      description: `Looking for qualified professional to provide ${therapyType} services for my child.`,
      status: 'ACTIVE',
      urgency: 'MEDIUM'
    });
  }

  async createConsultationNeed(parentUserId: string): Promise<string> {
    return this.createCollaborationNeed({
      userId: parentUserId,
      title: 'Professional Consultation Needed',
      description: 'Seeking professional consultation to discuss my child\'s development and potential interventions.',
      status: 'ACTIVE',
      urgency: 'LOW'
    });
  }

  async createUrgentNeed(parentUserId: string): Promise<string> {
    return this.createCollaborationNeed({
      userId: parentUserId,
      title: 'Urgent Professional Support',
      description: 'Immediate professional intervention needed for behavioral crisis management.',
      status: 'ACTIVE',
      urgency: 'URGENT'
    });
  }

  // Collaboration Matching
  async markNeedAsMatched(needId: string): Promise<void> {
    await this.prisma.collaborationNeed.update({
      where: { id: needId },
      data: { status: 'MATCHED' }
    });
  }

  async markNeedAsCompleted(needId: string): Promise<void> {
    await this.prisma.collaborationNeed.update({
      where: { id: needId },
      data: { status: 'COMPLETED' }
    });
  }

  async cancelNeed(needId: string): Promise<void> {
    await this.prisma.collaborationNeed.update({
      where: { id: needId },
      data: { status: 'CANCELLED' }
    });
  }

  // Project Management (placeholder - may not exist in current schema)
  async createTestProject(data?: Partial<ProjectFixtureData>): Promise<string> {
    const projectData = {
      id: `project-${Date.now()}`,
      name: 'Test Project',
      description: 'A test project for e2e testing',
      status: 'PLANNING' as const,
      type: 'ASSESSMENT',
      createdById: `user-${Date.now()}`,
      ...data
    };

    // Note: Project model may not exist in the current schema
    // This is a placeholder for when it's implemented
    return projectData.id;
  }

  async createAssessmentProject(createdById: string, targetChildId: string): Promise<string> {
    return this.createTestProject({
      name: 'Child Assessment Project',
      description: 'Assessment project for comprehensive ASD evaluation',
      type: 'ASSESSMENT',
      createdById,
      status: 'ACTIVE'
    });
  }

  async createTherapyProject(createdById: string, therapyType: string): Promise<string> {
    return this.createTestProject({
      name: `${therapyType} Intervention Project`,
      description: `Therapeutic intervention project focused on ${therapyType}`,
      type: 'THERAPY',
      createdById,
      status: 'ACTIVE'
    });
  }

  // Collaboration Workflow
  async createFullCollaborationWorkflow(
    parentUserId: string,
    professionalUserId: string,
    childName: string = 'Test Child'
  ): Promise<{
    needId: string;
    projectId: string;
  }> {
    // Create the collaboration need
    const needId = await this.createAssessmentNeed(parentUserId, childName);
    
    // Create the project
    const projectId = await this.createAssessmentProject(professionalUserId, 'child-id');
    
    // Mark the need as matched
    await this.markNeedAsMatched(needId);

    return { needId, projectId };
  }

  // Complex scenarios
  async createMultipleNeedsForUser(userId: string, count: number = 3): Promise<string[]> {
    const needIds = [];
    const needTypes = [
      () => this.createAssessmentNeed(userId),
      () => this.createTherapyNeed(userId, 'Occupational Therapy'),
      () => this.createTherapyNeed(userId, 'Speech Therapy'),
      () => this.createConsultationNeed(userId)
    ];

    for (let i = 0; i < count; i++) {
      const needType = needTypes[i % needTypes.length];
      const needId = await needType();
      needIds.push(needId);
    }

    return needIds;
  }

  async createMatchingScenario(): Promise<{
    parentId: string;
    professionalId: string;
    needId: string;
    matchedNeedId: string;
  }> {
    // This would require UserFixtures integration
    const parentId = 'parent-test-user';
    const professionalId = 'professional-test-user';
    
    const needId = await this.createAssessmentNeed(parentId);
    const matchedNeedId = await this.createTherapyNeed(parentId);
    await this.markNeedAsMatched(matchedNeedId);

    return { parentId, professionalId, needId, matchedNeedId };
  }

  // Cleanup
  async cleanupCollaborationNeeds(): Promise<void> {
    await this.prisma.collaborationNeed.deleteMany();
  }

  async cleanupUserNeeds(userId: string): Promise<void> {
    await this.prisma.collaborationNeed.deleteMany({ where: { userId } });
  }

  async cleanupProjectData(): Promise<void> {
    // If project-related tables exist, clean them up
    // await this.prisma.project.deleteMany();
    // await this.prisma.projectMember.deleteMany();
    // await this.prisma.milestone.deleteMany();
  }

  async cleanupAll(): Promise<void> {
    await this.cleanupCollaborationNeeds();
    await this.cleanupProjectData();
  }
}

export default CollaborationFixtures;