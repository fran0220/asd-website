import { test, expect } from '@playwright/test';
import { TestDataService, AuthService, TestUser, TestOrganization } from '../services';

test.describe('Document Management and Version Control', () => {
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

  test('Document management workflow with folder structure', async ({ page }) => {
    // Create project workspace
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    // Create project folder structure
    await page.click('[data-testid="create-folder-button"]');
    await page.fill('[data-testid="folder-name"]', 'Assessment Reports');
    await page.click('[data-testid="create-folder-confirm"]');
    
    await page.click('[data-testid="create-folder-button"]');
    await page.fill('[data-testid="folder-name"]', 'Intervention Plans');
    await page.click('[data-testid="create-folder-confirm"]');
    
    await page.click('[data-testid="create-folder-button"]');
    await page.fill('[data-testid="folder-name"]', 'Progress Reports');
    await page.click('[data-testid="create-folder-confirm"]');
    
    // Verify folder structure
    await expect(page.locator('[data-testid="folder-Assessment Reports"]')).toBeVisible();
    await expect(page.locator('[data-testid="folder-Intervention Plans"]')).toBeVisible();
    await expect(page.locator('[data-testid="folder-Progress Reports"]')).toBeVisible();
    
    // Upload assessment document
    await page.click('[data-testid="folder-Assessment Reports"]');
    await page.click('[data-testid="upload-document-button"]');
    
    // Simulate file upload
    const fileInput = page.locator('[data-testid="file-input"]');
    await fileInput.setInputFiles([{
      name: 'initial-assessment.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock PDF content for E2E testing')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'Initial ASD Assessment Report');
    await page.fill('[data-testid="document-description"]', 'Comprehensive assessment findings and recommendations');
    await page.selectOption('[data-testid="document-category"]', 'ASSESSMENT_REPORT');
    await page.check('[data-testid="share-with-client"]');
    
    await page.click('[data-testid="upload-document-confirm"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Document uploaded successfully');
    
    // Verify document is accessible
    await expect(page.locator('[data-testid="document-Initial ASD Assessment Report"]')).toBeVisible();
  });

  test('Document version control and collaboration', async ({ page }) => {
    // Create project and upload initial document
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    // Upload initial document version
    await page.click('[data-testid="upload-document-button"]');
    
    const fileInput = page.locator('[data-testid="file-input"]');
    await fileInput.setInputFiles([{
      name: 'intervention-plan-v1.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Version 1 of intervention plan')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'Intervention Plan');
    await page.click('[data-testid="upload-document-confirm"]');
    
    // Upload revised version
    await page.click('[data-testid="document-Intervention Plan"]');
    await page.click('[data-testid="upload-new-version"]');
    
    const versionInput = page.locator('[data-testid="file-input"]');
    await versionInput.setInputFiles([{
      name: 'intervention-plan-v2.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Version 2 of intervention plan with revisions')
    }]);
    
    await page.fill('[data-testid="version-notes"]', 'Updated based on parent feedback and additional observations');
    await page.click('[data-testid="upload-version-confirm"]');
    
    // Verify version history
    await expect(page.locator('[data-testid="version-history"]')).toBeVisible();
    await expect(page.locator('[data-testid="version-count"]')).toContainText('2');
    
    // Parent can access both versions
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="document-Intervention Plan"]');
    
    await page.click('[data-testid="view-version-1"]');
    await expect(page.locator('[data-testid="document-version"]')).toContainText('Version 1');
    
    await page.click('[data-testid="view-version-2"]');
    await expect(page.locator('[data-testid="document-version"]')).toContainText('Version 2');
  });

  test('Parent document upload and collaboration', async ({ page }) => {
    // Create project with parent access
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Parent uploads their own documents
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    await page.click('[data-testid="upload-document-button"]');
    
    const parentFileInput = page.locator('[data-testid="file-input"]');
    await parentFileInput.setInputFiles([{
      name: 'home-observations.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from('Mock Word document with home observations')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'Home Behavior Observations');
    await page.fill('[data-testid="document-description"]', 'Daily observations of behavior patterns at home');
    await page.selectOption('[data-testid="document-category"]', 'PARENT_INPUT');
    
    await page.click('[data-testid="upload-document-confirm"]');
    await expect(page.locator('[data-testid="success-notification"]')).toContainText('Document uploaded successfully');
    
    // Professional should receive notification about new document
    await authService.loginUser(professionalUser);
    await page.goto('/app/notifications');
    
    await expect(page.locator('[data-testid="notification-new-document"]')).toContainText('Home Behavior Observations');
    
    // Professional reviews parent's document
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="document-Home Behavior Observations"]');
    
    await expect(page.locator('[data-testid="document-viewer"]')).toBeVisible();
    await expect(page.locator('[data-testid="document-metadata"]')).toContainText('PARENT_INPUT');
  });

  test('Document commenting and annotation system', async ({ page }) => {
    // Create project with document
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    await testDataService.inviteToProject(projectId, parentUser.email);
    
    // Professional uploads document
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    await page.click('[data-testid="upload-document-button"]');
    const fileInput = page.locator('[data-testid="file-input"]');
    await fileInput.setInputFiles([{
      name: 'therapy-plan.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Therapy plan document content')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'Therapy Plan Draft');
    await page.check('[data-testid="share-with-client"]');
    await page.click('[data-testid="upload-document-confirm"]');
    
    // Parent adds comments
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="document-Therapy Plan Draft"]');
    
    await page.click('[data-testid="add-comment-button"]');
    await page.fill('[data-testid="comment-text"]', 'These observations show consistent patterns during morning routines.');
    await page.click('[data-testid="submit-comment-button"]');
    
    await expect(page.locator('[data-testid="comment-thread"]')).toContainText('morning routines');
    
    // Professional responds to comment
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    await page.click('[data-testid="document-Therapy Plan Draft"]');
    
    await page.click('[data-testid="reply-to-comment-button"]');
    await page.fill('[data-testid="reply-text"]', 'Thank you for these detailed observations. I\'ll incorporate this into the intervention plan.');
    await page.click('[data-testid="submit-reply-button"]');
    
    await expect(page.locator('[data-testid="comment-reply"]')).toContainText('incorporate this into');
  });

  test('Document sharing and access permissions', async ({ page }) => {
    // Create project with restricted access
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    // Upload confidential document
    await page.click('[data-testid="upload-document-button"]');
    
    const fileInput = page.locator('[data-testid="file-input"]');
    await fileInput.setInputFiles([{
      name: 'confidential-notes.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Confidential professional notes')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'Professional Notes');
    await page.uncheck('[data-testid="share-with-client"]'); // Keep private
    await page.click('[data-testid="upload-document-confirm"]');
    
    // Upload shared document
    await page.click('[data-testid="upload-document-button"]');
    
    const sharedFileInput = page.locator('[data-testid="file-input"]');
    await sharedFileInput.setInputFiles([{
      name: 'therapy-guidelines.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Therapy guidelines for parent')
    }]);
    
    await page.fill('[data-testid="document-title"]', 'Therapy Guidelines');
    await page.check('[data-testid="share-with-client"]'); // Share with parent
    await page.click('[data-testid="upload-document-confirm"]');
    
    // Parent with view access
    await authService.loginUser(parentUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    // Should not see confidential document
    await expect(page.locator('[data-testid="document-Professional Notes"]')).not.toBeVisible();
    
    // Should see shared document
    await expect(page.locator('[data-testid="document-Therapy Guidelines"]')).toBeVisible();
    
    // Can view but not edit shared document
    await page.click('[data-testid="document-Therapy Guidelines"]');
    await expect(page.locator('[data-testid="document-viewer"]')).toBeVisible();
    await expect(page.locator('[data-testid="edit-document-button"]')).not.toBeVisible();
  });

  test('Document search and filtering', async ({ page }) => {
    // Create project with multiple documents
    const projectId = await testDataService.createTestProject(professionalUser, parentUser);
    
    await authService.loginUser(professionalUser);
    await page.goto(`/app/projects/${projectId}/documents`);
    
    // Upload multiple documents with different categories
    const documents = [
      { title: 'Initial Assessment', category: 'ASSESSMENT_REPORT', filename: 'assessment.pdf' },
      { title: 'Progress Report 1', category: 'PROGRESS_REPORT', filename: 'progress1.pdf' },
      { title: 'Intervention Plan', category: 'INTERVENTION_PLAN', filename: 'intervention.pdf' },
      { title: 'Progress Report 2', category: 'PROGRESS_REPORT', filename: 'progress2.pdf' }
    ];
    
    for (const doc of documents) {
      await page.click('[data-testid="upload-document-button"]');
      
      const fileInput = page.locator('[data-testid="file-input"]');
      await fileInput.setInputFiles([{
        name: doc.filename,
        mimeType: 'application/pdf',
        buffer: Buffer.from(`Content for ${doc.title}`)
      }]);
      
      await page.fill('[data-testid="document-title"]', doc.title);
      await page.selectOption('[data-testid="document-category"]', doc.category);
      await page.click('[data-testid="upload-document-confirm"]');
    }
    
    // Test document search
    await page.fill('[data-testid="document-search"]', 'Progress');
    await page.click('[data-testid="search-documents-button"]');
    
    await expect(page.locator('[data-testid="document-Progress Report 1"]')).toBeVisible();
    await expect(page.locator('[data-testid="document-Progress Report 2"]')).toBeVisible();
    await expect(page.locator('[data-testid="document-Initial Assessment"]')).not.toBeVisible();
    
    // Test category filtering
    await page.selectOption('[data-testid="category-filter"]', 'ASSESSMENT_REPORT');
    await page.click('[data-testid="apply-filter-button"]');
    
    await expect(page.locator('[data-testid="document-Initial Assessment"]')).toBeVisible();
    await expect(page.locator('[data-testid="document-Progress Report 1"]')).not.toBeVisible();
    
    // Clear filters
    await page.click('[data-testid="clear-filters-button"]');
    await expect(page.locator('[data-testid="document-list"] [data-testid*="document-"]')).toHaveCount(4);
  });


});