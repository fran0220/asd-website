import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Real-time Collaboration Features', () => {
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

  test('Real-time communication and messaging within project', async ({ page }) => {
    // Create project with collaboration enabled
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Professional sends message
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/communication`);
    
    await page.click('[data-testid="send-message-button"]');
    await page.fill('[data-testid="message-text"]', 'Hi! I wanted to discuss the next steps based on your home observations.');
    await page.click('[data-testid="send-message-confirm"]');
    
    await expect(page.locator('[data-testid="message-sent"]')).toBeVisible();
    
    // Parent should receive real-time message notification
    await authService.loginUser(parentUser);
    
    // Check for real-time notification (this would test WebSocket/SSE functionality)
    await expect(page.locator('[data-testid="message-notification-badge"]')).toBeVisible({ timeout: 10000 });
    
    await page.goto(`/app/projects/${projectId}/communication`);
    await expect(page.locator('[data-testid="message-thread"]')).toContainText('discuss the next steps');
    
    // Parent responds
    await page.click('[data-testid="reply-button"]');
    await page.fill('[data-testid="reply-text"]', 'Yes, I\'d like to schedule a call to discuss the intervention strategies.');
    await page.click('[data-testid="send-reply-button"]');
    
    await expect(page.locator('[data-testid="reply-sent"]')).toBeVisible();
    
    // Professional receives reply notification
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/communication`);
    
    await expect(page.locator('[data-testid="message-thread"]')).toContainText('schedule a call');
  });

  test('Collaborative document editing and review', async ({ page }) => {
    // Create project with shared document
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Professional creates collaborative document
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    await page.click('[data-testid="create-collaborative-doc-button"]');
    await page.fill('[data-testid="doc-title"]', 'Shared Intervention Goals');
    await page.fill('[data-testid="doc-content"]', 'Initial goals for intervention planning:');
    await page.check('[data-testid="enable-parent-editing"]');
    await page.click('[data-testid="create-doc-button"]');
    
    // Parent collaborates on document
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="document-Shared Intervention Goals"]');
    
    // Add content to collaborative document
    await page.click('[data-testid="edit-document-button"]');
    await page.fill('[data-testid="doc-editor"]', 'Initial goals for intervention planning:\n\n1. Improve communication skills\n2. Develop social interaction abilities\n3. Reduce repetitive behaviors');
    await page.click('[data-testid="save-changes-button"]');
    
    await expect(page.locator('[data-testid="changes-saved"]')).toBeVisible();
    
    // Professional reviews changes
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="document-Shared Intervention Goals"]');
    
    await expect(page.locator('[data-testid="doc-content"]')).toContainText('Improve communication skills');
    await expect(page.locator('[data-testid="last-edited-by"]')).toContainText(parentUser.email);
    
    // Add professional feedback
    await page.click('[data-testid="add-suggestion-button"]');
    await page.fill('[data-testid="suggestion-text"]', 'Excellent goals! Let\'s also add sensory integration objectives.');
    await page.click('[data-testid="submit-suggestion-button"]');
    
    await expect(page.locator('[data-testid="suggestion-added"]')).toBeVisible();
  });

  test('Real-time notification system and alerts', async ({ page }) => {
    // Create project with notification triggers
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Configure notification preferences
    await authService.loginUser(parentUser);
    await page.goto('/app/settings/notifications');
    
    await page.check('[data-testid="project-notifications"]');
    await page.check('[data-testid="milestone-notifications"]');
    await page.check('[data-testid="document-notifications"]');
    await page.check('[data-testid="message-notifications"]');
    await page.click('[data-testid="save-notification-settings"]');
    
    // Professional triggers notifications through activities
    await authService.loginUser(professionalUser);
    
    // Upload new document
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="upload-document-button"]');
    
    const fileInput = page.locator('[data-testid="file-input"]');
    await fileInput.setInputFiles([{
      name: 'notification-test.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Document for notification testing')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'New Assessment Results');
    await page.check('[data-testid="share-with-client"]');
    await page.click('[data-testid="upload-document-confirm"]');
    
    // Complete milestone
    await page.goto(`/app/projects/${projectId}/milestones`);
    await page.click('[data-testid="milestone-Initial Assessment Review"]');
    await page.click('[data-testid="mark-milestone-complete"]');
    await page.fill('[data-testid="completion-notes"]', 'Assessment review completed successfully');
    await page.click('[data-testid="confirm-milestone-completion"]');
    
    // Parent receives multiple notifications
    await authService.loginUser(parentUser);
    await page.goto('/app/notifications');
    
    await expect(page.locator('[data-testid="notification-new-document"]')).toContainText('New Assessment Results');
    await expect(page.locator('[data-testid="notification-milestone-completed"]')).toContainText('Initial Assessment Review');
    
    // Test notification actions
    await page.click('[data-testid="notification-new-document"]');
    await expect(page).toHaveURL(new RegExp(`/app/projects/${projectId}/documents`));
    
    // Mark notifications as read
    await page.goto('/app/notifications');
    await page.click('[data-testid="mark-all-read-button"]');
    
    await expect(page.locator('[data-testid="unread-count"]')).toContainText('0');
  });

  test('Video consultation integration and scheduling', async ({ page }) => {
    // Create project with consultation capability
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    const consultationId = await testDataService.createTestConsultation(professionalUser, parentUser);
    
    // Professional schedules video consultation within project
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/consultations`);
    
    await page.click('[data-testid="schedule-consultation-button"]');
    await page.fill('[data-testid="consultation-title"]', 'Project Progress Review');
    await page.fill('[data-testid="consultation-agenda"]', 'Review milestones and discuss next steps');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await page.fill('[data-testid="consultation-date"]', tomorrow.toISOString().split('T')[0]);
    await page.selectOption('[data-testid="consultation-time"]', '14:00');
    
    await page.click('[data-testid="send-consultation-invite"]');
    
    await expect(page.locator('[data-testid="consultation-scheduled"]')).toBeVisible();
    
    // Parent receives and accepts consultation invite
    await authService.loginUser(parentUser);
    await page.goto('/app/notifications');
    
    await expect(page.locator('[data-testid="consultation-invite"]')).toBeVisible();
    await page.click('[data-testid="accept-consultation-button"]');
    
    await expect(page.locator('[data-testid="consultation-accepted"]')).toBeVisible();
    
    // Test consultation preparation
    await page.goto(`/app/consultation/${consultationId}/prepare`);
    
    await page.fill('[data-testid="preparation-notes"]', 'Questions about sensory strategies and daily routine adjustments');
    await page.click('[data-testid="save-preparation-notes"]');
    
    await expect(page.locator('[data-testid="preparation-saved"]')).toBeVisible();
  });

  test('Shared calendar and scheduling coordination', async ({ page }) => {
    // Create project with shared calendar
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Professional adds events to shared calendar
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/calendar`);
    
    await page.click('[data-testid="add-event-button"]');
    await page.fill('[data-testid="event-title"]', 'ABA Therapy Session');
    await page.fill('[data-testid="event-description"]', 'Weekly ABA therapy session');
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    await page.fill('[data-testid="event-date"]', nextWeek.toISOString().split('T')[0]);
    await page.fill('[data-testid="event-time"]', '10:00');
    await page.fill('[data-testid="event-duration"]', '60');
    
    await page.check('[data-testid="notify-participants"]');
    await page.click('[data-testid="create-event-button"]');
    
    // Add recurring therapy sessions
    await page.click('[data-testid="add-recurring-event-button"]');
    await page.fill('[data-testid="recurring-title"]', 'Speech Therapy');
    await page.selectOption('[data-testid="recurrence-pattern"]', 'WEEKLY');
    await page.selectOption('[data-testid="recurrence-day"]', 'WEDNESDAY');
    await page.fill('[data-testid="recurrence-time"]', '15:00');
    await page.click('[data-testid="create-recurring-event"]');
    
    // Parent views shared calendar
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/calendar`);
    
    await expect(page.locator('[data-testid="calendar-view"]')).toBeVisible();
    await expect(page.locator('[data-testid="event-ABA Therapy Session"]')).toBeVisible();
    await expect(page.locator('[data-testid="recurring-Speech Therapy"]')).toBeVisible();
    
    // Parent requests schedule change
    await page.click('[data-testid="event-ABA Therapy Session"]');
    await page.click('[data-testid="request-reschedule-button"]');
    
    const rescheduleDate = new Date();
    rescheduleDate.setDate(rescheduleDate.getDate() + 8);
    await page.fill('[data-testid="new-event-date"]', rescheduleDate.toISOString().split('T')[0]);
    await page.fill('[data-testid="reschedule-reason"]', 'Family appointment conflict');
    await page.click('[data-testid="submit-reschedule-request"]');
    
    // Professional receives and approves reschedule request
    await authService.loginUser(professionalUser);
    await page.goto('/app/notifications');
    
    await expect(page.locator('[data-testid="reschedule-request"]')).toBeVisible();
    await page.click('[data-testid="approve-reschedule-button"]');
    
    await expect(page.locator('[data-testid="reschedule-approved"]')).toBeVisible();
  });


  test('Project collaboration permissions and access control', async ({ page }) => {
    // Create project with restricted access
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    
    // Set up granular permissions
    await page.goto(`/app/projects/${projectId}/settings`);
    await page.click('[data-testid="manage-permissions-tab"]');
    
    // Add parent with limited permissions
    await page.fill('[data-testid="collaborator-email"]', parentUser.email);
    await page.selectOption('[data-testid="collaborator-role"]', 'view_only');
    
    // Configure specific permissions
    await page.check('[data-testid="permission-view-documents"]');
    await page.check('[data-testid="permission-add-comments"]');
    await page.uncheck('[data-testid="permission-upload-documents"]');
    await page.uncheck('[data-testid="permission-edit-milestones"]');
    
    await page.click('[data-testid="save-permissions"]');
    
    // Parent tests restricted access
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    // Should not be able to upload documents
    await expect(page.locator('[data-testid="upload-document-button"]')).not.toBeVisible();
    
    // Should not be able to create tasks
    await page.goto(`/app/projects/${projectId}/tasks`);
    await expect(page.locator('[data-testid="create-task-button"]')).not.toBeVisible();
    
    // Should be able to view documents and add comments
    await page.goto(`/app/projects/${projectId}/documents`);
    if (await page.locator('[data-testid*="document-"]').first().isVisible()) {
      await page.locator('[data-testid*="document-"]').first().click();
      await expect(page.locator('[data-testid="add-comment-button"]')).toBeVisible();
    }
  });

});