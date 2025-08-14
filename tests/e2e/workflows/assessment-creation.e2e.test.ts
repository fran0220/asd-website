import { test, expect } from '@playwright/test';
import { TestEnvironment, TestUser, TestOrganization } from '../setup/test-environment';

test.describe('Assessment Creation and Processing', () => {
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

  test('Professional creates assessment during consultation', async ({ page }) => {
    const consultationId = await testEnv.createTestConsultation(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/consultation/${consultationId}`);
    
    await page.click('[data-testid="create-assessment-button"]');
    await page.selectOption('[data-testid="assessment-template"]', 'COMPREHENSIVE_ASD');
    await page.fill('[data-testid="assessment-notes"]', 'Initial screening suggests further assessment needed');
    
    // Fill assessment questionnaire
    await page.check('[data-testid="social-interaction-concerns"]');
    await page.check('[data-testid="communication-challenges"]');
    await page.check('[data-testid="repetitive-behaviors"]');
    
    await page.click('[data-testid="save-assessment-button"]');
    await testEnv.expectSuccessNotification('Assessment created successfully');
    
    const assessmentId = await page.locator('[data-testid="assessment-id"]').textContent();
    expect(assessmentId).toBeTruthy();
  });

  test('Assessment generates comprehensive report', async ({ page }) => {
    const assessmentId = await testEnv.createTestAssessment(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/assessments/${assessmentId}`);
    
    await page.click('[data-testid="generate-report-button"]');
    await page.selectOption('[data-testid="report-type"]', 'COMPREHENSIVE');
    await page.check('[data-testid="include-recommendations"]');
    await page.check('[data-testid="include-scoring-details"]');
    
    await page.click('[data-testid="confirm-generation-button"]');
    
    // Wait for report generation
    await expect(page.locator('[data-testid="report-status-COMPLETED"]')).toBeVisible({ timeout: 30000 });
    
    await expect(page.locator('[data-testid="assessment-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="recommended-services"]')).toBeVisible();
    await expect(page.locator('[data-testid="detailed-findings"]')).toBeVisible();
  });

  test('Assessment results suggest service recommendations', async ({ page }) => {
    const assessmentId = await testEnv.createTestAssessment(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/assessments/${assessmentId}/results`);
    
    await expect(page.locator('[data-testid="assessment-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="service-recommendations"]')).toBeVisible();
    
    // Verify specific recommendations appear
    await expect(page.locator('[data-testid="recommendation-speech-therapy"]')).toBeVisible();
    await expect(page.locator('[data-testid="recommendation-behavioral-support"]')).toBeVisible();
    
    // Test recommendation acceptance
    await page.click('[data-testid="accept-recommendation-speech-therapy"]');
    await page.fill('[data-testid="recommendation-notes"]', 'Family agrees to twice weekly sessions');
    await page.click('[data-testid="save-recommendation-decision"]');
    
    await testEnv.expectSuccessNotification('Recommendation decision saved');
  });

  test('Parent reviews assessment results', async ({ page }) => {
    const assessmentId = await testEnv.createTestAssessment(professionalUser, parentUser);
    await testEnv.completeAssessment(assessmentId);
    
    await testEnv.loginUser(parentUser);
    await page.goto('/app/assessments');
    
    await expect(page.locator(`[data-testid="assessment-${assessmentId}"]`)).toBeVisible();
    await page.click(`[data-testid="view-results-${assessmentId}"]`);
    
    await expect(page.locator('[data-testid="assessment-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="next-steps"]')).toBeVisible();
    
    // Parent can download report
    await page.click('[data-testid="download-report-button"]');
    await expect(page.locator('[data-testid="download-confirmation"]')).toBeVisible();
  });

  test('Assessment workflow with follow-up required', async ({ page }) => {
    const assessmentId = await testEnv.createTestAssessment(professionalUser, parentUser, { 
      requiresFollowUp: true 
    });
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/assessments/${assessmentId}/results`);
    
    await expect(page.locator('[data-testid="follow-up-required"]')).toBeVisible();
    await page.click('[data-testid="schedule-follow-up-button"]');
    
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const nextMonthStr = nextMonth.toISOString().split('T')[0];
    
    await page.fill('[data-testid="follow-up-date"]', nextMonthStr);
    await page.selectOption('[data-testid="follow-up-type"]', 'PROGRESS_REVIEW');
    await page.fill('[data-testid="follow-up-notes"]', 'Review progress after initial interventions');
    
    await page.click('[data-testid="schedule-follow-up-confirm"]');
    await testEnv.expectSuccessNotification('Follow-up assessment scheduled');
  });

  test('Assessment data validation and error handling', async ({ page }) => {
    const consultationId = await testEnv.createTestConsultation(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto(`/app/consultation/${consultationId}`);
    
    await page.click('[data-testid="create-assessment-button"]');
    
    // Test incomplete assessment submission
    await page.click('[data-testid="save-assessment-button"]');
    await testEnv.expectErrorNotification('Assessment template is required');
    
    // Test invalid score ranges
    await page.selectOption('[data-testid="assessment-template"]', 'COMPREHENSIVE_ASD');
    await page.fill('[data-testid="custom-score-field"]', '150'); // Out of range
    await page.click('[data-testid="save-assessment-button"]');
    await testEnv.expectErrorNotification('Score must be between 0 and 100');
    
    // Correct the errors and save successfully
    await page.fill('[data-testid="custom-score-field"]', '75');
    await page.check('[data-testid="social-interaction-concerns"]');
    await page.click('[data-testid="save-assessment-button"]');
    await testEnv.expectSuccessNotification('Assessment created successfully');
  });
});