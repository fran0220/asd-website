import { Page } from '@playwright/test';

export interface TestOrganization {
  id: string;
  name: string;
  subdomain: string;
  type: 'professional' | 'parent';
}

export interface TestUser {
  id?: string;
  email: string;
  password: string;
  organizationId?: string;
  role: 'professional' | 'parent';
}

export class TestDataService {
  constructor(private page: Page) {}

  async createTestOrganizations(): Promise<TestOrganization[]> {
    const organizations = [
      {
        id: 'test-org-professional',
        name: 'Test Professional Clinic',
        subdomain: 'test-clinic-e2e',
        type: 'professional' as const
      },
      {
        id: 'test-org-parent',
        name: 'Test Parent Organization', 
        subdomain: 'test-parents-e2e',
        type: 'parent' as const
      }
    ];

    const response = await this.page.request.post('/api/v1/auth/organizations/test', {
      data: organizations
    });

    if (!response.ok()) {
      throw new Error(`Failed to create test organizations: ${response.status()}`);
    }

    return response.json();
  }

  async createTestUsers(organizations: TestOrganization[]): Promise<TestUser[]> {
    const users: TestUser[] = [
      {
        email: 'professional@test-e2e.com',
        password: 'SecureTest123!',
        organizationId: organizations[0].id,
        role: 'professional'
      },
      {
        email: 'parent@test-e2e.com', 
        password: 'SecureTest123!',
        organizationId: organizations[1].id,
        role: 'parent'
      }
    ];

    for (const user of users) {
      const response = await this.page.request.post('/api/v1/auth/register', {
        data: {
          ...user,
          testUser: true
        }
      });

      if (!response.ok()) {
        throw new Error(`Failed to create test user ${user.email}: ${response.status()}`);
      }

      const userData = await response.json();
      user.id = userData.id;
    }

    return users;
  }

  async createTestService(title: string, professionalUser: TestUser): Promise<string> {
    const response = await this.page.request.post('/api/v1/collaboration/consultations/services', {
      data: {
        title,
        description: `Test service: ${title}`,
        duration: 60,
        price: 150,
        type: 'INITIAL_ASSESSMENT',
        professionalId: professionalUser.id
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to create test service: ${response.status()}`);
    }

    const serviceData = await response.json();
    return serviceData.id;
  }

  async createTestConsultation(professional: TestUser, parent: TestUser): Promise<string> {
    const response = await this.page.request.post('/api/v1/collaboration/consultations', {
      data: {
        title: 'Test Consultation',
        type: 'INITIAL_ASSESSMENT',
        professionalId: professional.id,
        clientId: parent.id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        duration: 60,
        status: 'SCHEDULED',
        notes: 'E2E test consultation'
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to create test consultation: ${response.status()}`);
    }

    const consultationData = await response.json();
    return consultationData.id;
  }

  async createTestAssessment(professional: TestUser, parent: TestUser, options: any = {}): Promise<string> {
    const consultationId = await this.createTestConsultation(professional, parent);

    const response = await this.page.request.post('/api/v1/collaboration/assessments', {
      data: {
        consultationId,
        type: 'COMPREHENSIVE_ASD',
        templateId: 'ados-template',
        assessorId: professional.id,
        responses: {
          socialInteraction: { score: 2, notes: 'Some social interaction challenges' },
          communication: { score: 1, notes: 'Limited verbal communication' },
          restrictedBehaviors: { score: 3, notes: 'Significant repetitive behaviors' }
        },
        requiresFollowUp: options.requiresFollowUp || false,
        metadata: {
          duration: 90,
          environment: 'clinic'
        }
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to create test assessment: ${response.status()}`);
    }

    const assessmentData = await response.json();
    return assessmentData.id;
  }

  async createTestProject(professional: TestUser, parent: TestUser): Promise<string> {
    const response = await this.page.request.post('/api/v1/collaboration/projects', {
      data: {
        title: 'Test ASD Support Project',
        description: 'Test project for E2E testing',
        professionalId: professional.id,
        clientId: parent.id,
        template: 'ASD_COMPREHENSIVE_SUPPORT',
        services: [
          { name: 'Speech Therapy', frequency: 'weekly' },
          { name: 'Behavioral Support', frequency: 'twice-weekly' }
        ],
        status: 'PLANNING'
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to create test project: ${response.status()}`);
    }

    const projectData = await response.json();
    return projectData.id;
  }

  async createTestContract(professional: TestUser, parent: TestUser): Promise<string> {
    const projectId = await this.createTestProject(professional, parent);

    const response = await this.page.request.post('/api/v1/collaboration/contracts', {
      data: {
        projectId,
        title: 'Test Service Agreement',
        professionalId: professional.id,
        clientId: parent.id,
        services: [
          { name: 'Speech Therapy', quantity: 12, rate: 80, unit: 'sessions' },
          { name: 'Behavioral Support', quantity: 20, rate: 120, unit: 'hours' }
        ],
        terms: {
          duration: 6,
          durationUnit: 'MONTHS',
          paymentSchedule: 'MONTHLY',
          cancellationNotice: 30
        },
        totalAmount: 3360,
        status: 'PENDING_SIGNATURE'
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to create test contract: ${response.status()}`);
    }

    const contractData = await response.json();
    return contractData.id;
  }

  async completeAssessment(assessmentId: string): Promise<void> {
    const response = await this.page.request.patch(`/api/v1/collaboration/assessments/${assessmentId}`, {
      data: {
        status: 'COMPLETED',
        results: {
          overallScore: 75,
          riskLevel: 'MODERATE',
          recommendations: [
            'Speech therapy recommended',
            'Behavioral intervention suggested',
            'Parent training beneficial'
          ]
        }
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to complete assessment: ${response.status()}`);
    }
  }

  async setupProjectMilestones(projectId: string): Promise<void> {
    const milestones = [
      {
        title: 'Initial Assessment Review',
        description: 'Review assessment results with family',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'PENDING'
      },
      {
        title: 'Intervention Plan Development',
        description: 'Create detailed intervention strategies',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'PENDING'
      }
    ];

    for (const milestone of milestones) {
      const response = await this.page.request.post(`/api/v1/collaboration/projects/${projectId}/milestones`, {
        data: milestone
      });

      if (!response.ok()) {
        throw new Error(`Failed to create milestone: ${response.status()}`);
      }
    }
  }

  async inviteToProject(projectId: string, email: string): Promise<void> {
    const response = await this.page.request.post(`/api/v1/collaboration/projects/${projectId}/invitations`, {
      data: {
        email,
        role: 'client',
        permissions: ['view_documents', 'upload_documents', 'comment'],
        message: 'You are invited to collaborate on this project'
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to send project invitation: ${response.status()}`);
    }
  }

  async signContract(contractId: string, user: TestUser): Promise<void> {
    const response = await this.page.request.post(`/api/v1/collaboration/contracts/${contractId}/sign`, {
      data: {
        signatureData: 'base64_signature_data',
        signatoryName: user.role === 'professional' ? 'Test Professional' : 'Test Parent',
        signatoryTitle: user.role === 'professional' ? 'Licensed Professional' : 'Legal Guardian',
        signatureDate: new Date().toISOString()
      }
    });

    if (!response.ok()) {
      throw new Error(`Failed to sign contract: ${response.status()}`);
    }
  }

  async setupPayment(contractId: string, user: TestUser): Promise<void> {
    // Setup payment method
    const paymentResponse = await this.page.request.post(`/api/v1/collaboration/contracts/${contractId}/payment-method`, {
      data: {
        type: 'CREDIT_CARD',
        cardNumber: '4111111111111111', // Test card
        expiryMonth: '12',
        expiryYear: '25',
        cvc: '123',
        cardholderName: 'Test Parent',
        billingAddress: {
          street: '123 Test Street',
          city: 'Test City',
          state: 'CA',
          zipCode: '12345'
        }
      }
    });

    if (!paymentResponse.ok()) {
      throw new Error(`Failed to setup payment method: ${paymentResponse.status()}`);
    }

    // Process first payment
    const firstPaymentResponse = await this.page.request.post(`/api/v1/collaboration/contracts/${contractId}/payments`, {
      data: {
        amount: 560, // Monthly amount
        description: 'Month 1 - Test Service Agreement',
        dueDate: new Date().toISOString()
      }
    });

    if (!firstPaymentResponse.ok()) {
      throw new Error(`Failed to process first payment: ${firstPaymentResponse.status()}`);
    }
  }

  async cleanupTestData(): Promise<void> {
    try {
      const response = await this.page.request.delete('/api/v1/auth/test-data');
      if (!response.ok()) {
        console.warn(`Failed to cleanup test data: ${response.status()}`);
      }
    } catch (error) {
      console.warn('Error during test data cleanup:', error);
    }
  }
}