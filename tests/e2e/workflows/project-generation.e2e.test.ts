import { test, expect } from '@playwright/test';
import { TestEnvironment, TestUser, TestOrganization } from '../setup/test-environment';

test.describe('Project Generation from Assessment', () => {
  let testEnv: TestEnvironment;
  let professionalUser: TestUser;
  let parentUser: TestUser;
  let organizations: TestOrganization[];

  test.beforeEach(async ({ page, context }) => {
    testEnv = new TestEnvironment(page, context);
    const testData = await testEnv.setupTestData();
    organizations = testData.organizations;
    professionalUser = testData.users.find(u => u.role === 'professional')!;
    parentUser = testData.users.find(u => u.role === 'parent')!;
  });

  test.afterEach(async () => {
    await testEnv.cleanupTestData();
  });

  test('Generate project from assessment recommendations', async ({ page }) => {
    const assessmentId = await testEnv.createTestAssessment(professionalUser, parentUser);
    await testEnv.completeAssessment(assessmentId);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/assessments/${assessmentId}/results`);
    
    await page.click('[data-testid="create-project-from-assessment"]');
    await page.fill('[data-testid="project-title"]', 'ASD Support Services Project');
    await page.fill('[data-testid="project-description"]', 'Comprehensive support services based on assessment results');
    
    // Select recommended services
    await page.check('[data-testid="service-speech-therapy"]');
    await page.check('[data-testid="service-behavioral-support"]');
    await page.check('[data-testid="service-parent-training"]');
    
    await page.click('[data-testid="create-project-button"]');
    await testEnv.expectSuccessNotification('Project created successfully');
    
    const projectId = await page.locator('[data-testid="project-id"]').textContent();
    expect(projectId).toBeTruthy();
  });

  test('Configure project timeline and milestones', async ({ page }) => {
    const projectId = await testEnv.createTestProject(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/setup`);
    
    // Set project timeline
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 6);
    
    await page.fill('[data-testid="project-start-date"]', startDate.toISOString().split('T')[0]);
    await page.fill('[data-testid="project-end-date"]', endDate.toISOString().split('T')[0]);
    
    // Add milestones
    await page.click('[data-testid="add-milestone-button"]');
    await page.fill('[data-testid="milestone-title"]', 'Initial Assessment Review');
    await page.fill('[data-testid="milestone-description"]', 'Review assessment results with family');
    
    const milestone1Date = new Date();
    milestone1Date.setDate(milestone1Date.getDate() + 7);
    await page.fill('[data-testid="milestone-date"]', milestone1Date.toISOString().split('T')[0]);
    await page.click('[data-testid="save-milestone-button"]');
    
    await page.click('[data-testid="add-milestone-button"]');
    await page.fill('[data-testid="milestone-title"]', 'Intervention Plan Development');
    await page.fill('[data-testid="milestone-description"]', 'Create detailed intervention strategies');
    
    const milestone2Date = new Date();
    milestone2Date.setDate(milestone2Date.getDate() + 30);
    await page.fill('[data-testid="milestone-date"]', milestone2Date.toISOString().split('T')[0]);
    await page.click('[data-testid="save-milestone-button"]');
    
    await page.click('[data-testid="finalize-timeline-button"]');
    await testEnv.expectSuccessNotification('Project timeline configured successfully');
  });

  test('Invite parent as project collaborator', async ({ page }) => {
    const projectId = await testEnv.createTestProject(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/collaborators`);
    
    await page.click('[data-testid="invite-collaborator-button"]');
    await page.fill('[data-testid="collaborator-email"]', parentUser.email);
    await page.selectOption('[data-testid="collaborator-role"]', 'client');
    await page.check('[data-testid="can-view-documents"]');
    await page.check('[data-testid="can-upload-documents"]');
    await page.check('[data-testid="can-comment"]');
    
    await page.fill('[data-testid="invitation-message"]', 'You are invited to collaborate on your support project');
    await page.click('[data-testid="send-invitation-button"]');
    
    await testEnv.expectSuccessNotification('Collaboration invitation sent');
    
    // Verify parent receives invitation
    await testEnv.loginUser(parentUser);
    await page.goto('/app/notifications');
    await expect(page.locator('[data-testid="project-invitation"]')).toBeVisible();
  });

  test('Parent accepts project invitation', async ({ page }) => {
    const projectId = await testEnv.createTestProject(professionalUser, parentUser);
    await testEnv.inviteToProject(projectId, parentUser.email);
    
    await testEnv.loginUser(parentUser);
    await page.goto('/app/projects/invitations');
    
    await expect(page.locator(`[data-testid="invitation-${projectId}"]`)).toBeVisible();
    await page.click(`[data-testid="view-invitation-${projectId}"]`);
    
    // Review invitation details
    await expect(page.locator('[data-testid="project-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="professional-info"]')).toBeVisible();
    await expect(page.locator('[data-testid="collaboration-permissions"]')).toBeVisible();
    
    await page.click('[data-testid="accept-invitation-button"]');
    await testEnv.expectSuccessNotification('Project invitation accepted');
    
    // Verify access to project
    await page.goto('/app/projects');
    await expect(page.locator(`[data-testid="project-${projectId}"]`)).toBeVisible();
  });

  test('Project status tracking and progress updates', async ({ page }) => {
    const projectId = await testEnv.createTestProject(professionalUser, parentUser);
    await testEnv.setupProjectMilestones(projectId);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/dashboard`);
    
    // Mark first milestone as complete
    await page.click('[data-testid="milestone-Initial Assessment Review"]');
    await page.click('[data-testid="mark-complete-button"]');
    await page.fill('[data-testid="completion-notes"]', 'Assessment review completed with family');
    await page.click('[data-testid="confirm-completion-button"]');
    
    await testEnv.expectSuccessNotification('Milestone marked as complete');
    
    // Update overall project progress
    await page.click('[data-testid="update-progress-button"]');
    await page.fill('[data-testid="progress-percentage"]', '25');
    await page.fill('[data-testid="progress-notes"]', 'Initial phase completed successfully');
    await page.click('[data-testid="save-progress-button"]');
    
    // Verify progress is reflected in dashboard
    await expect(page.locator('[data-testid="progress-bar"]')).toHaveAttribute('aria-valuenow', '25');
    await expect(page.locator('[data-testid="completed-milestones"]')).toContainText('1');
  });

  test('Project template selection and customization', async ({ page }) => {
    const assessmentId = await testEnv.createTestAssessment(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/assessments/${assessmentId}/results`);
    
    await page.click('[data-testid="create-project-from-assessment"]');
    await page.selectOption('[data-testid="project-template"]', 'ASD_COMPREHENSIVE_SUPPORT');
    
    // Customize template
    await page.check('[data-testid="include-speech-therapy"]');
    await page.check('[data-testid="include-occupational-therapy"]');
    await page.uncheck('[data-testid="include-physical-therapy"]'); // Not needed
    
    // Adjust service frequencies
    await page.selectOption('[data-testid="speech-therapy-frequency"]', 'twice-weekly');
    await page.selectOption('[data-testid="occupational-therapy-frequency"]', 'weekly');
    
    await page.fill('[data-testid="project-title"]', 'Customized ASD Support Project');
    await page.click('[data-testid="create-project-button"]');
    
    await testEnv.expectSuccessNotification('Project created from template');
    
    // Verify customizations are applied
    const projectId = await page.locator('[data-testid="project-id"]').textContent();
    await page.goto(`/app/projects/${projectId}/services`);
    
    await expect(page.locator('[data-testid="service-speech-therapy"]')).toBeVisible();
    await expect(page.locator('[data-testid="service-occupational-therapy"]')).toBeVisible();
    await expect(page.locator('[data-testid="service-physical-therapy"]')).not.toBeVisible();
  });
});