import { Page, BrowserContext, expect } from '@playwright/test';

export interface TestUser {
  email: string;
  password: string;
  organizationId?: string;
  role: 'professional' | 'parent';
}

export interface TestOrganization {
  id: string;
  name: string;
  subdomain: string;
}

export class TestEnvironment {
  constructor(private page: Page, private context: BrowserContext) {}

  async setupTestData() {
    // Create test organizations and users
    const organizations = await this.createTestOrganizations();
    const users = await this.createTestUsers(organizations);
    return { organizations, users };
  }

  async createTestOrganizations(): Promise<TestOrganization[]> {
    const response = await this.page.request.post('/api/v1/auth/organizations/test', {
      data: [
        {
          name: 'Test Professional Clinic',
          subdomain: 'test-clinic-e2e',
          type: 'professional'
        },
        {
          name: 'Test Parent Organization',
          subdomain: 'test-parents-e2e',
          type: 'parent'
        }
      ]
    });
    
    expect(response.ok()).toBeTruthy();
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
          email: user.email,
          password: user.password,
          organizationId: user.organizationId,
          role: user.role,
          testUser: true
        }
      });
      expect(response.ok()).toBeTruthy();
    }

    return users;
  }

  async loginUser(user: TestUser): Promise<void> {
    await this.page.goto('/auth');
    await this.page.fill('[data-testid="email-input"]', user.email);
    await this.page.fill('[data-testid="password-input"]', user.password);
    await this.page.click('[data-testid="login-button"]');
    
    // Wait for successful login redirect
    await this.page.waitForURL('/app/**');
    await expect(this.page.locator('[data-testid="user-menu"]')).toBeVisible();
  }

  async cleanupTestData(): Promise<void> {
    // Clean up test data after tests
    await this.page.request.delete('/api/v1/auth/test-data');
  }

  async waitForAPIResponse(urlPattern: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET'): Promise<any> {
    const response = await this.page.waitForResponse(
      resp => resp.url().includes(urlPattern) && resp.request().method() === method
    );
    expect(response.ok()).toBeTruthy();
    return response.json();
  }

  async expectSuccessNotification(message?: string): Promise<void> {
    const notification = this.page.locator('[data-testid="success-notification"]');
    await expect(notification).toBeVisible();
    if (message) {
      await expect(notification).toContainText(message);
    }
    // Wait for notification to disappear
    await expect(notification).not.toBeVisible({ timeout: 10000 });
  }

  async expectErrorNotification(message?: string): Promise<void> {
    const notification = this.page.locator('[data-testid="error-notification"]');
    await expect(notification).toBeVisible();
    if (message) {
      await expect(notification).toContainText(message);
    }
  }
}