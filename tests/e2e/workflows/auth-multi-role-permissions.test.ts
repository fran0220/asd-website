import { test, expect, Page } from '@playwright/test';
import { AuthPage } from '../page-objects/AuthPage';
import BetterAuthFixtures from '../fixtures/better-auth-fixtures';
import { PrismaClient } from '@prisma/client';

test.describe('Multi-Role Permission Testing (Story 1.2 - Task 5)', () => {
  let authPage: AuthPage;
  let prisma: PrismaClient;
  let fixtures: BetterAuthFixtures;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
    prisma = new PrismaClient();
    fixtures = new BetterAuthFixtures(prisma);
    
    // Clean up any existing test data
    await fixtures.cleanupTestUsers();
    
    await authPage.navigateToAuth();
  });

  test.afterEach(async () => {
    await fixtures.cleanupTestUsers();
    await prisma.$disconnect();
  });

  // Task 5.1: Role-Based Route Protection for All User Types
  test('should protect parent-specific routes from other roles', async ({ page }) => {
    // Create users with different roles
    const parentUser = await fixtures.createParentUser({
      id: 'parent-route-test',
      email: 'parent.routes@example.com',
      password: 'ParentRoutePass123!',
      emailVerified: true
    });

    const professionalUser = await fixtures.createProfessionalUser({
      id: 'professional-route-test',
      email: 'professional.routes@example.com',
      password: 'ProfessionalRoutePass123!',
      emailVerified: true
    });

    const adminUser = await fixtures.createAdminUser({
      id: 'admin-route-test',
      email: 'admin.routes@example.com',
      password: 'AdminRoutePass123!',
      emailVerified: true
    });

    // Test parent access to parent routes
    await authPage.login('parent.routes@example.com', 'ParentRoutePass123!');
    
    // Parent should access own routes
    await page.goto('/parent/child-profiles');
    await expect(page).toHaveURL('/parent/child-profiles');
    await expect(page.locator('[data-testid="child-profiles-page"]')).toBeVisible();

    await page.goto('/parent/organization/create');
    await expect(page).toHaveURL('/parent/organization/create');
    await expect(page.locator('[data-testid="create-organization-form"]')).toBeVisible();

    // Logout parent and login professional
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.routes@example.com', 'ProfessionalRoutePass123!');

    // Professional should be blocked from parent routes
    await page.goto('/parent/child-profiles');
    await expect(page).toHaveURL('/access-denied');
    await expect(page.locator('[data-testid="access-denied-message"]'))
      .toContainText('You do not have permission to access this page');

    await page.goto('/parent/organization/create');
    await expect(page).toHaveURL('/access-denied');

    // Professional should access own routes
    await page.goto('/professional/dashboard');
    await expect(page).toHaveURL('/professional/dashboard');
    await expect(page.locator('[data-testid="professional-dashboard"]')).toBeVisible();

    await page.goto('/professional/clients');
    await expect(page).toHaveURL('/professional/clients');
    await expect(page.locator('[data-testid="client-management"]')).toBeVisible();
  });

  test('should protect professional-specific routes from other roles', async ({ page }) => {
    const parentUser = await fixtures.createParentUser({
      id: 'parent-prof-test',
      email: 'parent.prof@example.com',
      password: 'ParentProfPass123!',
      emailVerified: true
    });

    const professionalUser = await fixtures.createProfessionalUser({
      id: 'professional-access-test',
      email: 'professional.access@example.com',
      password: 'ProfessionalAccessPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED'
    });

    // Login as parent and try to access professional routes
    await authPage.login('parent.prof@example.com', 'ParentProfPass123!');

    await page.goto('/professional/clients');
    await expect(page).toHaveURL('/access-denied');

    await page.goto('/professional/assessments');
    await expect(page).toHaveURL('/access-denied');

    await page.goto('/professional/certification-status');
    await expect(page).toHaveURL('/access-denied');

    // Login as professional and verify access
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.access@example.com', 'ProfessionalAccessPass123!');

    await page.goto('/professional/clients');
    await expect(page).toHaveURL('/professional/clients');
    await expect(page.locator('[data-testid="client-management"]')).toBeVisible();

    await page.goto('/professional/assessments');
    await expect(page).toHaveURL('/professional/assessments');
    await expect(page.locator('[data-testid="assessment-tools"]')).toBeVisible();
  });

  test('should protect admin routes from non-admin users', async ({ page }) => {
    const parentUser = await fixtures.createParentUser({
      id: 'parent-admin-test',
      email: 'parent.admin@example.com',
      password: 'ParentAdminPass123!',
      emailVerified: true
    });

    const adminUser = await fixtures.createAdminUser({
      id: 'admin-access-test',
      email: 'admin.access@example.com',
      password: 'AdminAccessPass123!',
      emailVerified: true
    });

    // Login as parent and try to access admin routes
    await authPage.login('parent.admin@example.com', 'ParentAdminPass123!');

    const adminRoutes = [
      '/admin/dashboard',
      '/admin/users',
      '/admin/system-settings',
      '/admin/reports',
      '/admin/organization-management'
    ];

    for (const route of adminRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL('/access-denied');
      await expect(page.locator('[data-testid="insufficient-permissions"]'))
        .toContainText('Administrator access required');
    }

    // Login as admin and verify access
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('admin.access@example.com', 'AdminAccessPass123!');

    for (const route of adminRoutes) {
      await page.goto(route);
      expect(page.url()).toContain(route);
    }

    // Verify admin dashboard loads properly
    await page.goto('/admin/dashboard');
    await expect(page.locator('[data-testid="admin-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="user-management-panel"]')).toBeVisible();
    await expect(page.locator('[data-testid="system-stats-panel"]')).toBeVisible();
  });

  // Task 5.2: API Endpoint Authorization for Different Roles
  test('should authorize API endpoints based on user roles', async ({ page }) => {
    const parentUser = await fixtures.createParentUser({
      id: 'parent-api-auth',
      email: 'parent.api@example.com',
      password: 'ParentApiPass123!',
      emailVerified: true
    });

    const professionalUser = await fixtures.createProfessionalUser({
      id: 'professional-api-auth',
      email: 'professional.api@example.com',
      password: 'ProfessionalApiPass123!',
      emailVerified: true
    });

    // Login as parent and test parent API endpoints
    await authPage.login('parent.api@example.com', 'ParentApiPass123!');

    // Parent should access child profile APIs
    let response = await page.request.get('/api/child-profiles');
    expect(response.status()).toBe(200);

    response = await page.request.post('/api/child-profiles', {
      data: {
        childName: 'Test Child',
        birthDate: '2018-01-01',
        gender: 'male'
      }
    });
    expect(response.status()).toBe(201);

    // Parent should NOT access professional APIs
    response = await page.request.get('/api/professional/clients');
    expect(response.status()).toBe(403);

    response = await page.request.get('/api/professional/certifications');
    expect(response.status()).toBe(403);

    // Login as professional and test professional API endpoints
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.api@example.com', 'ProfessionalApiPass123!');

    // Professional should access professional APIs
    response = await page.request.get('/api/professional/clients');
    expect(response.status()).toBe(200);

    response = await page.request.get('/api/professional/assessment-tools');
    expect(response.status()).toBe(200);

    // Professional should NOT access parent-specific APIs
    response = await page.request.post('/api/child-profiles', {
      data: {
        childName: 'Unauthorized Child',
        birthDate: '2018-01-01'
      }
    });
    expect(response.status()).toBe(403);

    response = await page.request.get('/api/parent/organizations');
    expect(response.status()).toBe(403);
  });

  test('should enforce admin-only API endpoints', async ({ page }) => {
    const regularUser = await fixtures.createParentUser({
      id: 'regular-user-admin-api',
      email: 'regular.admin@example.com',
      password: 'RegularAdminPass123!',
      emailVerified: true
    });

    const adminUser = await fixtures.createAdminUser({
      id: 'admin-user-api',
      email: 'admin.user@example.com',
      password: 'AdminUserPass123!',
      emailVerified: true
    });

    // Login as regular user and test admin API restrictions
    await authPage.login('regular.admin@example.com', 'RegularAdminPass123!');

    const adminEndpoints = [
      { method: 'GET', path: '/api/admin/users' },
      { method: 'GET', path: '/api/admin/system-stats' },
      { method: 'POST', path: '/api/admin/users/ban' },
      { method: 'PUT', path: '/api/admin/system-settings' },
      { method: 'DELETE', path: '/api/admin/organizations/cleanup' }
    ];

    for (const endpoint of adminEndpoints) {
      let response;
      if (endpoint.method === 'GET') {
        response = await page.request.get(endpoint.path);
      } else if (endpoint.method === 'POST') {
        response = await page.request.post(endpoint.path, { data: {} });
      } else if (endpoint.method === 'PUT') {
        response = await page.request.put(endpoint.path, { data: {} });
      } else if (endpoint.method === 'DELETE') {
        response = await page.request.delete(endpoint.path);
      }

      expect(response!.status()).toBe(403);
      const body = await response!.json();
      expect(body.error).toContain('insufficient_permissions');
    }

    // Login as admin and verify access
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('admin.user@example.com', 'AdminUserPass123!');

    // Admin should access admin endpoints
    for (const endpoint of adminEndpoints) {
      let response;
      if (endpoint.method === 'GET') {
        response = await page.request.get(endpoint.path);
      }
      
      if (endpoint.method === 'GET') {
        expect(response!.status()).toBeLessThan(400); // 200, 201, etc.
      }
    }
  });

  // Task 5.3: Organization-Level Permissions and Access Control
  test('should enforce organization-level access control', async ({ page }) => {
    // Create two organizations with different members
    const parentUser1 = await fixtures.createParentUser({
      id: 'parent-org-1',
      email: 'parent.org1@example.com',
      password: 'ParentOrg1Pass123!',
      emailVerified: true
    });

    const parentUser2 = await fixtures.createParentUser({
      id: 'parent-org-2',
      email: 'parent.org2@example.com',
      password: 'ParentOrg2Pass123!',
      emailVerified: true
    });

    const professionalUser = await fixtures.createProfessionalUser({
      id: 'professional-org-access',
      email: 'professional.org@example.com',
      password: 'ProfessionalOrgPass123!',
      emailVerified: true
    });

    // Create organizations
    const org1 = await prisma.organization.create({
      data: {
        id: 'org-access-test-1',
        name: 'Organization 1',
        description: 'First organization',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    const org2 = await prisma.organization.create({
      data: {
        id: 'org-access-test-2',
        name: 'Organization 2',
        description: 'Second organization',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Create memberships
    await prisma.member.createMany({
      data: [
        {
          id: 'member-parent-1-org-1',
          userId: parentUser1.id,
          organizationId: org1.id,
          role: 'owner',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'member-parent-2-org-2',
          userId: parentUser2.id,
          organizationId: org2.id,
          role: 'owner',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'member-professional-org-1',
          userId: professionalUser.id,
          organizationId: org1.id,
          role: 'professional',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]
    });

    // Login as parent 1 and verify organization access
    await authPage.login('parent.org1@example.com', 'ParentOrg1Pass123!');

    // Should access own organization
    await page.goto(`/parent/organization/${org1.id}/dashboard`);
    await expect(page).toHaveURL(`/parent/organization/${org1.id}/dashboard`);
    await expect(page.locator('[data-testid="organization-name"]'))
      .toContainText('Organization 1');

    // Should NOT access other organization
    await page.goto(`/parent/organization/${org2.id}/dashboard`);
    await expect(page).toHaveURL('/access-denied');
    await expect(page.locator('[data-testid="organization-access-denied"]'))
      .toContainText('You are not a member of this organization');

    // Test API-level organization access control
    let response = await page.request.get(`/api/organizations/${org1.id}`);
    expect(response.status()).toBe(200);

    response = await page.request.get(`/api/organizations/${org2.id}`);
    expect(response.status()).toBe(403);

    // Login as professional and test organization access
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.org@example.com', 'ProfessionalOrgPass123!');

    // Professional should access organization 1 (member)
    await page.goto(`/professional/organization/${org1.id}/clients`);
    await expect(page).toHaveURL(`/professional/organization/${org1.id}/clients`);

    // Professional should NOT access organization 2 (not member)
    await page.goto(`/professional/organization/${org2.id}/clients`);
    await expect(page).toHaveURL('/access-denied');
  });

  // Task 5.4: Professional Certification Status Checking
  test('should validate professional certification status requirements', async ({ page }) => {
    // Create professionals with different certification statuses
    const unverifiedProfessional = await fixtures.createProfessionalUser({
      id: 'professional-unverified',
      email: 'professional.unverified@example.com',
      password: 'UnverifiedPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'PENDING'
    });

    const verifiedProfessional = await fixtures.createProfessionalUser({
      id: 'professional-verified',
      email: 'professional.verified@example.com',
      password: 'VerifiedPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED'
    });

    const rejectedProfessional = await fixtures.createProfessionalUser({
      id: 'professional-rejected',
      email: 'professional.rejected@example.com',
      password: 'RejectedPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'REJECTED'
    });

    // Test unverified professional access limitations
    await authPage.login('professional.unverified@example.com', 'UnverifiedPass123!');

    await page.goto('/professional/dashboard');
    await expect(page.locator('[data-testid="certification-pending-banner"]'))
      .toContainText('Your professional certification is pending review');

    // Limited functionality for unverified professionals
    await page.goto('/professional/clients');
    await expect(page.locator('[data-testid="verification-required"]'))
      .toContainText('Professional verification required to access client management');

    await page.goto('/professional/assessments');
    await expect(page.locator('[data-testid="assessment-blocked"]'))
      .toContainText('Assessment tools available after certification approval');

    // API restrictions for unverified professionals
    let response = await page.request.get('/api/professional/clients');
    expect(response.status()).toBe(403);
    const unverifiedBody = await response.json();
    expect(unverifiedBody.error).toContain('certification_required');

    // Test verified professional full access
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.verified@example.com', 'VerifiedPass123!');

    await page.goto('/professional/dashboard');
    await expect(page.locator('[data-testid="verified-professional-badge"]'))
      .toContainText('Verified Professional');

    // Full access for verified professionals
    await page.goto('/professional/clients');
    await expect(page).toHaveURL('/professional/clients');
    await expect(page.locator('[data-testid="client-management"]')).toBeVisible();

    await page.goto('/professional/assessments');
    await expect(page).toHaveURL('/professional/assessments');
    await expect(page.locator('[data-testid="assessment-tools"]')).toBeVisible();

    // API access for verified professionals
    response = await page.request.get('/api/professional/clients');
    expect(response.status()).toBe(200);

    response = await page.request.get('/api/professional/assessment-tools');
    expect(response.status()).toBe(200);

    // Test rejected professional access
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.rejected@example.com', 'RejectedPass123!');

    await page.goto('/professional/dashboard');
    await expect(page.locator('[data-testid="certification-rejected-banner"]'))
      .toContainText('Your professional certification was not approved');
    await expect(page.locator('[data-testid="reapply-certification-link"]')).toBeVisible();

    // No professional features for rejected users
    await page.goto('/professional/clients');
    await expect(page.locator('[data-testid="certification-rejected"]'))
      .toContainText('Professional certification required');
  });

  // Task 5.5: Admin Functions Testing (User Management, System Settings)
  test('should validate admin-only functions work correctly', async ({ page }) => {
    const adminUser = await fixtures.createAdminUser({
      id: 'admin-functions',
      email: 'admin.functions@example.com',
      password: 'AdminFunctionsPass123!',
      emailVerified: true
    });

    // Create test users for admin to manage
    const testParent = await fixtures.createParentUser({
      id: 'test-parent-admin-manage',
      email: 'test.parent@example.com',
      password: 'TestParentPass123!',
      emailVerified: true
    });

    const testProfessional = await fixtures.createProfessionalUser({
      id: 'test-professional-admin-manage',
      email: 'test.professional@example.com',
      password: 'TestProfessionalPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'PENDING'
    });

    await authPage.login('admin.functions@example.com', 'AdminFunctionsPass123!');

    // Test user management functions
    await page.goto('/admin/users');
    await expect(page.locator('[data-testid="user-management-table"]')).toBeVisible();
    
    // Should see test users in the list
    await expect(page.locator(`[data-testid="user-row-${testParent.id}"]`)).toBeVisible();
    await expect(page.locator(`[data-testid="user-row-${testProfessional.id}"]`)).toBeVisible();

    // Test professional certification approval
    await page.click(`[data-testid="review-certification-${testProfessional.id}"]`);
    await expect(page.locator('[data-testid="certification-review-modal"]')).toBeVisible();
    
    await page.selectOption('[data-testid="certification-decision"]', 'APPROVED');
    await page.fill('[data-testid="review-notes"]', 'Credentials verified and approved');
    await page.click('[data-testid="submit-certification-decision"]');

    await expect(page.locator('[data-testid="certification-approved-success"]'))
      .toContainText('Professional certification approved');

    // Verify database update
    const updatedProfessional = await prisma.user.findUnique({
      where: { id: testProfessional.id }
    });
    expect(updatedProfessional?.professionalCertificationStatus).toBe('APPROVED');

    // Test user ban functionality
    await page.click(`[data-testid="user-actions-${testParent.id}"]`);
    await page.click('[data-testid="ban-user-option"]');
    
    await expect(page.locator('[data-testid="ban-user-modal"]')).toBeVisible();
    await page.selectOption('[data-testid="ban-duration"]', '7_days');
    await page.fill('[data-testid="ban-reason"]', 'Terms of service violation');
    await page.click('[data-testid="confirm-ban-user"]');

    await expect(page.locator('[data-testid="user-banned-success"]'))
      .toContainText('User banned successfully');

    // Verify ban in database
    const bannedUser = await prisma.user.findUnique({
      where: { id: testParent.id }
    });
    expect(bannedUser?.banned).toBe(true);
    expect(bannedUser?.banReason).toBe('Terms of service violation');

    // Test system settings management
    await page.goto('/admin/system-settings');
    await expect(page.locator('[data-testid="system-settings-form"]')).toBeVisible();

    // Update registration settings
    await page.uncheck('[data-testid="allow-parent-registration"]');
    await page.check('[data-testid="require-email-verification"]');
    await page.fill('[data-testid="max-organization-members"]', '10');
    
    await page.click('[data-testid="save-system-settings"]');
    await expect(page.locator('[data-testid="settings-saved-success"]'))
      .toContainText('System settings updated');

    // Test organization management
    await page.goto('/admin/organizations');
    await expect(page.locator('[data-testid="organization-management-table"]')).toBeVisible();

    // Should be able to view all organizations
    const organizations = await prisma.organization.findMany();
    for (const org of organizations) {
      await expect(page.locator(`[data-testid="org-row-${org.id}"]`)).toBeVisible();
    }
  });

  // Task 5.6: Supervisor Role Permissions and Workflows
  test('should validate supervisor role permissions and workflows', async ({ page }) => {
    const supervisorUser = await fixtures.createSupervisorUser({
      id: 'supervisor-permissions',
      email: 'supervisor.permissions@example.com',
      password: 'SupervisorPass123!',
      emailVerified: true
    });

    // Create professionals under supervision
    const supervisedProfessional1 = await fixtures.createProfessionalUser({
      id: 'supervised-professional-1',
      email: 'supervised1@example.com',
      password: 'SupervisedPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED'
    });

    const supervisedProfessional2 = await fixtures.createProfessionalUser({
      id: 'supervised-professional-2',
      email: 'supervised2@example.com',
      password: 'SupervisedPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED'
    });

    // Create supervision relationships
    await prisma.supervision.createMany({
      data: [
        {
          id: 'supervision-1',
          supervisorId: supervisorUser.id,
          superviseeId: supervisedProfessional1.id,
          startDate: new Date(),
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'supervision-2',
          supervisorId: supervisorUser.id,
          superviseeId: supervisedProfessional2.id,
          startDate: new Date(),
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]
    });

    await authPage.login('supervisor.permissions@example.com', 'SupervisorPass123!');

    // Test supervisor dashboard access
    await page.goto('/supervisor/dashboard');
    await expect(page).toHaveURL('/supervisor/dashboard');
    await expect(page.locator('[data-testid="supervisor-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="supervised-professionals-count"]'))
      .toContainText('2 supervised professionals');

    // Test supervision management
    await page.goto('/supervisor/team');
    await expect(page.locator('[data-testid="team-overview"]')).toBeVisible();
    
    // Should see supervised professionals
    await expect(page.locator(`[data-testid="professional-${supervisedProfessional1.id}"]`)).toBeVisible();
    await expect(page.locator(`[data-testid="professional-${supervisedProfessional2.id}"]`)).toBeVisible();

    // Test case assignment
    await page.goto('/supervisor/case-assignments');
    await expect(page.locator('[data-testid="case-assignments-panel"]')).toBeVisible();
    
    // Should be able to view all supervised cases
    let response = await page.request.get('/api/supervisor/cases');
    expect(response.status()).toBe(200);

    // Should be able to assign cases to supervised professionals
    response = await page.request.post('/api/supervisor/cases/assign', {
      data: {
        caseId: 'mock-case-id',
        professionalId: supervisedProfessional1.id
      }
    });
    expect(response.status()).toBe(200);

    // Test performance review capabilities
    await page.goto(`/supervisor/reviews/${supervisedProfessional1.id}`);
    await expect(page.locator('[data-testid="performance-review-form"]')).toBeVisible();

    // Should be able to create performance reviews
    await page.fill('[data-testid="review-period-start"]', '2024-01-01');
    await page.fill('[data-testid="review-period-end"]', '2024-06-30');
    await page.selectOption('[data-testid="overall-rating"]', 'excellent');
    await page.fill('[data-testid="review-comments"]', 'Outstanding work with client relationships');
    
    await page.click('[data-testid="submit-review"]');
    await expect(page.locator('[data-testid="review-submitted-success"]'))
      .toContainText('Performance review submitted');

    // Test supervision note access
    await page.goto('/supervisor/supervision-notes');
    await expect(page.locator('[data-testid="supervision-notes-panel"]')).toBeVisible();

    // Should be able to view and create supervision notes
    response = await page.request.get('/api/supervisor/notes');
    expect(response.status()).toBe(200);

    response = await page.request.post('/api/supervisor/notes', {
      data: {
        superviseeId: supervisedProfessional1.id,
        noteType: 'supervision_meeting',
        content: 'Discussed client progress and intervention strategies'
      }
    });
    expect(response.status()).toBe(201);
  });

  // Task 5.7: Unit Test - Permission Checking Functions and Access Control
  test('should validate permission checking functions and access control logic', async ({ page }) => {
    // Create users with different roles for comprehensive permission testing
    const parentUser = await fixtures.createParentUser({
      id: 'parent-permissions-unit',
      email: 'parent.unit@example.com',
      password: 'ParentUnitPass123!',
      emailVerified: true
    });

    const professionalUser = await fixtures.createProfessionalUser({
      id: 'professional-permissions-unit',
      email: 'professional.unit@example.com',
      password: 'ProfessionalUnitPass123!',
      emailVerified: true,
      professionalCertificationStatus: 'VERIFIED'
    });

    const adminUser = await fixtures.createAdminUser({
      id: 'admin-permissions-unit',
      email: 'admin.unit@example.com',
      password: 'AdminUnitPass123!',
      emailVerified: true
    });

    // Test permission checking API endpoints
    await authPage.login('parent.unit@example.com', 'ParentUnitPass123!');

    // Test permission checking for various actions
    let response = await page.request.get('/api/permissions/check', {
      params: {
        resource: 'child_profiles',
        action: 'create'
      }
    });
    expect(response.status()).toBe(200);
    let permissions = await response.json();
    expect(permissions.allowed).toBe(true);
    expect(permissions.role).toBe('parent');

    // Parent should NOT have professional permissions
    response = await page.request.get('/api/permissions/check', {
      params: {
        resource: 'professional_clients',
        action: 'read'
      }
    });
    expect(response.status()).toBe(200);
    permissions = await response.json();
    expect(permissions.allowed).toBe(false);
    expect(permissions.reason).toContain('insufficient_role');

    // Test professional permissions
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('professional.unit@example.com', 'ProfessionalUnitPass123!');

    response = await page.request.get('/api/permissions/check', {
      params: {
        resource: 'professional_clients',
        action: 'read'
      }
    });
    expect(response.status()).toBe(200);
    permissions = await response.json();
    expect(permissions.allowed).toBe(true);
    expect(permissions.role).toBe('professional');

    // Professional should NOT have admin permissions
    response = await page.request.get('/api/permissions/check', {
      params: {
        resource: 'admin_users',
        action: 'manage'
      }
    });
    expect(response.status()).toBe(200);
    permissions = await response.json();
    expect(permissions.allowed).toBe(false);

    // Test admin permissions
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');

    await authPage.login('admin.unit@example.com', 'AdminUnitPass123!');

    // Admin should have all permissions
    const adminResources = [
      { resource: 'admin_users', action: 'manage' },
      { resource: 'system_settings', action: 'update' },
      { resource: 'organizations', action: 'delete' },
      { resource: 'professional_certifications', action: 'approve' }
    ];

    for (const { resource, action } of adminResources) {
      response = await page.request.get('/api/permissions/check', {
        params: { resource, action }
      });
      expect(response.status()).toBe(200);
      permissions = await response.json();
      expect(permissions.allowed).toBe(true);
      expect(permissions.role).toBe('admin');
    }

    // Test bulk permission checking
    response = await page.request.post('/api/permissions/check-bulk', {
      data: {
        checks: [
          { resource: 'users', action: 'ban' },
          { resource: 'organizations', action: 'view_all' },
          { resource: 'system_logs', action: 'read' }
        ]
      }
    });
    expect(response.status()).toBe(200);
    const bulkPermissions = await response.json();
    expect(bulkPermissions.results).toHaveLength(3);
    bulkPermissions.results.forEach((result: any) => {
      expect(result.allowed).toBe(true);
    });

    // Test middleware permission enforcement
    response = await page.request.get('/api/admin/test-endpoint', {
      headers: {
        'X-Test-Permission-Check': 'true'
      }
    });
    expect(response.status()).toBe(200);
    const middlewareTest = await response.json();
    expect(middlewareTest.user.role).toBe('admin');
    expect(middlewareTest.permissions_validated).toBe(true);
  });
});