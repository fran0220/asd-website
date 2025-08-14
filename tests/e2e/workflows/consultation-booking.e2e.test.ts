import { test, expect } from '@playwright/test';
import { TestEnvironment, TestUser, TestOrganization } from '../setup/test-environment';

test.describe('Consultation Booking Workflow', () => {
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

  test('Professional creates service offering and sets availability', async ({ page }) => {
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/consultation/services');
    
    await page.click('[data-testid="create-service-button"]');
    await page.fill('[data-testid="service-title"]', 'ASD Assessment Consultation');
    await page.fill('[data-testid="service-description"]', 'Comprehensive autism spectrum disorder assessment');
    await page.fill('[data-testid="service-duration"]', '60');
    await page.fill('[data-testid="service-price"]', '150');
    await page.selectOption('[data-testid="service-type"]', 'INITIAL_ASSESSMENT');
    await page.click('[data-testid="save-service-button"]');
    
    await testEnv.expectSuccessNotification('Service offering created successfully');

    // Set availability for tomorrow
    await page.goto('/app/consultation/availability');
    await page.click('[data-testid="add-availability-button"]');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    await page.fill('[data-testid="availability-date"]', tomorrowStr);
    await page.fill('[data-testid="start-time"]', '09:00');
    await page.fill('[data-testid="end-time"]', '17:00');
    await page.click('[data-testid="save-availability-button"]');
    
    await testEnv.expectSuccessNotification('Availability updated successfully');
  });

  test('Parent searches for and books consultation', async ({ page }) => {
    // Prerequisites: service exists
    await testEnv.loginUser(professionalUser);
    await testEnv.createTestService('ASD Assessment Search Test');

    await testEnv.loginUser(parentUser);
    await page.goto('/app/consultation/search');
    
    await page.fill('[data-testid="search-input"]', 'ASD Assessment');
    await page.click('[data-testid="search-button"]');
    
    await expect(page.locator('[data-testid="professional-card"]')).toBeVisible();
    await page.click('[data-testid="book-consultation-button"]');
    
    await expect(page.locator('[data-testid="service-selection"]')).toBeVisible();
    await page.click('[data-testid="select-service-ASD Assessment Search Test"]');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    await page.click(`[data-testid="time-slot-${tomorrowStr}-09:00"]`);
    await page.fill('[data-testid="consultation-notes"]', 'Looking for comprehensive ASD assessment for my 5-year-old child.');
    await page.click('[data-testid="confirm-booking-button"]');
    
    await testEnv.expectSuccessNotification('Consultation booked successfully');
    
    const consultationId = await page.locator('[data-testid="consultation-id"]').textContent();
    expect(consultationId).toBeTruthy();
  });

  test('Professional manages scheduled consultations', async ({ page }) => {
    // Prerequisites: consultation exists
    const consultationId = await testEnv.createTestConsultation(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/consultation/scheduled');
    
    await expect(page.locator(`[data-testid="consultation-${consultationId}"]`)).toBeVisible();
    await page.click(`[data-testid="start-consultation-${consultationId}"]`);
    
    await page.click('[data-testid="mark-in-progress-button"]');
    await testEnv.expectSuccessNotification('Consultation marked as in progress');
    
    await page.click('[data-testid="complete-consultation-button"]');
    await page.fill('[data-testid="consultation-summary"]', 'Initial consultation completed successfully.');
    await page.click('[data-testid="confirm-completion-button"]');
    
    await testEnv.expectSuccessNotification('Consultation completed successfully');
  });

  test('Consultation booking with invalid data shows appropriate errors', async ({ page }) => {
    await testEnv.loginUser(parentUser);
    await page.goto('/app/consultation/search');
    
    // Test search with no results
    await page.fill('[data-testid="search-input"]', 'NonexistentService');
    await page.click('[data-testid="search-button"]');
    await expect(page.locator('[data-testid="no-results-message"]')).toBeVisible();
    
    // Test booking with past date
    await testEnv.loginUser(professionalUser);
    await testEnv.createTestService('Error Test Service');
    
    await testEnv.loginUser(parentUser);
    await page.goto('/app/consultation/search');
    await page.fill('[data-testid="search-input"]', 'Error Test Service');
    await page.click('[data-testid="search-button"]');
    
    if (await page.locator('[data-testid="professional-card"]').isVisible()) {
      await page.click('[data-testid="book-consultation-button"]');
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      await page.fill('[data-testid="consultation-date"]', yesterdayStr);
      await page.click('[data-testid="confirm-booking-button"]');
      
      await testEnv.expectErrorNotification('Cannot book consultation in the past');
    }
  });

  test('Professional reschedules consultation', async ({ page }) => {
    const consultationId = await testEnv.createTestConsultation(professionalUser, parentUser);
    
    await testEnv.loginUser(professionalUser);
    await page.goto('/app/consultation/scheduled');
    
    await page.click(`[data-testid="reschedule-${consultationId}"]`);
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStr = nextWeek.toISOString().split('T')[0];
    
    await page.fill('[data-testid="new-consultation-date"]', nextWeekStr);
    await page.selectOption('[data-testid="new-time-slot"]', '14:00');
    await page.fill('[data-testid="reschedule-reason"]', 'Scheduling conflict resolved');
    await page.click('[data-testid="confirm-reschedule"]');
    
    await testEnv.expectSuccessNotification('Consultation rescheduled successfully');
    
    // Verify parent receives notification
    await testEnv.loginUser(parentUser);
    await page.goto('/app/notifications');
    await expect(page.locator('[data-testid="reschedule-notification"]')).toBeVisible();
  });
});