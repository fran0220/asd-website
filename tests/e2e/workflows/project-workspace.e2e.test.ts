import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Project Workspace Management', () => {
  let testDataService: TestDataService;
  let authService: AuthService;
  let professionalUser: TestUser;
  let parentUser: TestUser;
  let organizations: TestOrganization[];

  test.beforeEach(async ({ page, context }) => {
    testDataService = new TestDataService(page);
    authService = new AuthService(page);
    
    organizations = await testDataService.createTestOrganizations();
    const users = await testDataService.createTestUsers(organizations);
    professionalUser = users.find(u => u.role === 'professional')!;
    parentUser = users.find(u => u.role === 'parent')!;
  });

  test.afterEach(async () => {
    await testDataService.cleanupTestData();
  });

  test('Complete project workspace creation and setup', async ({ page }) => {
    // Step 1: Professional creates project workspace
    await authService.loginUser(professionalUser);
    await page.goto('/app/projects');
    
    await page.click('[data-testid="create-project-button"]');
    
    // Project creation wizard
    await page.fill('[data-testid="project-title"]', 'ASD Support Project - E2E Test');
    await page.fill('[data-testid="project-description"]', 'Comprehensive support project for E2E testing');
    await page.selectOption('[data-testid="project-template"]', 'ASD_COMPREHENSIVE_SUPPORT');
    
    // Add parent as collaborator
    await page.fill('[data-testid="collaborator-email"]', parentUser.email);
    await page.selectOption('[data-testid="collaborator-role"]', 'client');
    await page.click('[data-testid="add-collaborator-button"]');
    
    await expect(page.locator('[data-testid="collaborator-list"]')).toContainText(parentUser.email);
    
    // Set project timeline
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 6);
    
    await page.fill('[data-testid="start-date"]', startDate.toISOString().split('T')[0]);
    await page.fill('[data-testid="end-date"]', endDate.toISOString().split('T')[0]);
    
    await page.click('[data-testid="create-project-next-button"]');
    
    // Configure project milestones
    await page.click('[data-testid="add-milestone-button"]');
    await page.fill('[data-testid="milestone-title"]', 'Initial Assessment Review');
    await page.fill('[data-testid="milestone-description"]', 'Review and discuss assessment results');
    const milestoneDate = new Date();
    milestoneDate.setDate(milestoneDate.getDate() + 7);
    await page.fill('[data-testid="milestone-date"]', milestoneDate.toISOString().split('T')[0]);
    await page.click('[data-testid="save-milestone-button"]');
    
    await page.click('[data-testid="add-milestone-button"]');
    await page.fill('[data-testid="milestone-title"]', 'Intervention Plan Development');
    await page.fill('[data-testid="milestone-description"]', 'Create detailed intervention strategies');
    const milestone2Date = new Date();
    milestone2Date.setDate(milestone2Date.getDate() + 30);
    await page.fill('[data-testid="milestone-date"]', milestone2Date.toISOString().split('T')[0]);
    await page.click('[data-testid="save-milestone-button"]');
    
    await page.click('[data-testid="create-project-finish-button"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Project workspace created successfully');
    
    const projectId = await page.locator('[data-testid="project-id"]').textContent();
    expect(projectId).toBeTruthy();
    
    // Step 2: Verify project workspace structure
    await expect(page.locator('[data-testid="project-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="project-title"]')).toContainText('ASD Support Project - E2E Test');
    await expect(page.locator('[data-testid="project-collaborators"]')).toContainText(parentUser.email);
    await expect(page.locator('[data-testid="project-milestones"]')).toContainText('Initial Assessment Review');
    await expect(page.locator('[data-testid="project-milestones"]')).toContainText('Intervention Plan Development');
  });

  test('Project invitation and acceptance workflow', async ({ page }) => {
    // Create project with pending invitation
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Parent receives and accepts invitation
    await authService.loginUser(parentUser);
    await page.goto('/app/notifications');
    
    await expect(page.locator('[data-testid="notification-project-invitation"]')).toBeVisible();
    
    // Accept project invitation
    await page.click('[data-testid="accept-project-invitation"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Project invitation accepted');
    
    // Verify access to project workspace
    await page.goto('/app/projects');
    await expect(page.locator('[data-testid="project-card"]')).toContainText('Test ASD Support Project');
    
    await page.click(`[data-testid="view-project-${projectId}"]`);
    await expect(page.locator('[data-testid="project-workspace"]')).toBeVisible();
  });

  test('Milestone tracking and progress management', async ({ page }) => {
    // Create project with milestones
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.setupProjectMilestones(projectId);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/milestones`);
    
    // Complete first milestone
    await page.click('[data-testid="milestone-Initial Assessment Review"]');
    await page.click('[data-testid="mark-milestone-complete"]');
    await page.fill('[data-testid="completion-notes"]', 'Assessment review completed with parent. Discussed findings and next steps.');
    await page.click('[data-testid="confirm-milestone-completion"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Milestone marked as complete');
    
    // Update project progress
    await page.click('[data-testid="update-progress-button"]');
    await page.fill('[data-testid="progress-percentage"]', '25');
    await page.fill('[data-testid="progress-notes"]', 'Initial phase completed. Moving to intervention planning.');
    await page.click('[data-testid="save-progress-update"]');
    
    // Verify progress tracking
    await expect(page.locator('[data-testid="project-progress"]')).toContainText('25%');
    await expect(page.locator('[data-testid="milestone-status"]')).toContainText('COMPLETED');
  });

  test('Task assignment and completion workflow', async ({ page }) => {
    // Create project
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Professional creates and assigns task
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/tasks`);
    
    await page.click('[data-testid="create-task-button"]');
    await page.fill('[data-testid="task-title"]', 'Complete Daily Routine Checklist');
    await page.fill('[data-testid="task-description"]', 'Track daily routines for one week using provided checklist');
    await page.selectOption('[data-testid="assign-to"]', parentUser.email);
    
    const taskDueDate = new Date();
    taskDueDate.setDate(taskDueDate.getDate() + 7);
    await page.fill('[data-testid="task-due-date"]', taskDueDate.toISOString().split('T')[0]);
    
    await page.click('[data-testid="create-task-confirm"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Task assigned successfully');
    
    // Parent completes task
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/tasks`);
    
    await expect(page.locator('[data-testid="assigned-task"]')).toContainText('Complete Daily Routine Checklist');
    
    await page.click('[data-testid="mark-task-complete"]');
    await page.fill('[data-testid="completion-notes"]', 'Completed the checklist for 7 days. Noticed improvements in morning routine.');
    await page.click('[data-testid="confirm-task-completion"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Task completed successfully');
    
    // Professional reviews completed task
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/tasks`);
    
    await expect(page.locator('[data-testid="completed-task"]')).toContainText('Complete Daily Routine Checklist');
    await expect(page.locator('[data-testid="task-completion-notes"]')).toContainText('improvements in morning routine');
  });

  test('Project dashboard analytics and overview', async ({ page }) => {
    // Create project with activities
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.setupProjectMilestones(projectId);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/dashboard`);
    
    // Verify dashboard components
    await expect(page.locator('[data-testid="project-overview"]')).toBeVisible();
    await expect(page.locator('[data-testid="milestone-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="recent-activities"]')).toBeVisible();
    await expect(page.locator('[data-testid="team-members"]')).toBeVisible();
    
    // Check analytics data
    await expect(page.locator('[data-testid="total-milestones"]')).toContainText('2');
    await expect(page.locator('[data-testid="team-member-count"]')).toContainText('2');
    
    // Activity timeline should show creation event
    await expect(page.locator('[data-testid="activity-timeline"]')).toBeVisible();
    await expect(page.locator('[data-testid="timeline-item-project-created"]')).toBeVisible();
  });

  test('Project settings and configuration management', async ({ page }) => {
    // Create project
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/settings`);
    
    // Update project information
    await page.click('[data-testid="edit-project-info"]');
    await page.fill('[data-testid="project-description"]', 'Updated project description with more details');
    await page.click('[data-testid="save-project-info"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Project information updated');
    
    // Manage team permissions
    await page.click('[data-testid="manage-permissions-tab"]');
    await page.selectOption('[data-testid="member-permissions"]', 'edit');
    await page.click('[data-testid="update-permissions"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Permissions updated');
    
    // Configure notifications
    await page.click('[data-testid="notification-settings-tab"]');
    await page.check('[data-testid="milestone-notifications"]');
    await page.check('[data-testid="task-notifications"]');
    await page.uncheck('[data-testid="comment-notifications"]');
    await page.click('[data-testid="save-notification-settings"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Notification settings saved');
  });

  test('Project archival and completion workflow', async ({ page }) => {
    // Create and complete project activities
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.setupProjectMilestones(projectId);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/milestones`);
    
    // Complete all milestones
    const milestones = ['Initial Assessment Review', 'Intervention Plan Development'];
    
    for (const milestone of milestones) {
      await page.click(`[data-testid="milestone-${milestone}"]`);
      await page.click('[data-testid="mark-milestone-complete"]');
      await page.fill('[data-testid="completion-notes"]', `${milestone} completed successfully`);
      await page.click('[data-testid="confirm-milestone-completion"]');
    }
    
    // Mark project as complete
    await page.goto(`/app/projects/${projectId}/settings`);
    await page.click('[data-testid="complete-project-button"]');
    
    await page.fill('[data-testid="completion-summary"]', 'All objectives met successfully. Client showed significant improvement.');
    await page.selectOption('[data-testid="completion-status"]', 'SUCCESSFUL');
    await page.click('[data-testid="confirm-project-completion"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Project marked as complete');
    
    // Verify project is moved to completed projects
    await page.goto('/app/projects');
    await page.click('[data-testid="completed-projects-tab"]');
    await expect(page.locator('[data-testid="completed-project"]')).toContainText('Test ASD Support Project');
    
    // Test project archival
    await page.click(`[data-testid="archive-project-${projectId}"]`);
    await page.click('[data-testid="confirm-archive"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Project archived successfully');
  });

  test('Multi-project workspace management', async ({ page }) => {
    // Create multiple projects
    const project1 = await testDataService.createTestProject(professionalUser, parentUser);
    const project2 = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto('/app/projects');
    
    // Verify multiple projects are displayed
    await expect(page.locator('[data-testid="project-card"]')).toHaveCount(2);
    
    // Test bulk operations
    await page.check(`[data-testid="select-project-${project1}"]`);
    await page.check(`[data-testid="select-project-${project2}"]`);
    await page.click('[data-testid="bulk-actions-button"]');
    
    // Test bulk status update
    await page.click('[data-testid="bulk-status-update"]');
    await page.selectOption('[data-testid="bulk-status"]', 'IN_PROGRESS');
    await page.click('[data-testid="apply-bulk-status"]');
    
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Projects updated successfully');
    
    // Test project filtering and search
    await page.fill('[data-testid="project-search"]', 'Test ASD Support');
    await page.click('[data-testid="search-projects-button"]');
    
    await expect(page.locator('[data-testid="project-card"]')).toHaveCount(2);
    
    // Test project sorting
    await page.selectOption('[data-testid="sort-projects"]', 'CREATION_DATE_DESC');
    
    const projectCards = page.locator('[data-testid="project-card"]');
    await expect(projectCards).toHaveCount(2);
  });
});