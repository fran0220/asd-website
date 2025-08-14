import { Page, expect } from '@playwright/test';
import { TestUser } from './test-data-service';

export class AuthService {
  constructor(private page: Page) {}

  async loginUser(user: TestUser): Promise<void> {
    await this.page.goto('/auth');
    
    // Clear any existing session
    await this.page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await this.page.fill('[data-testid="email-input"]', user.email);
    await this.page.fill('[data-testid="password-input"]', user.password);
    await this.page.click('[data-testid="login-button"]');
    
    // Wait for successful login redirect
    await this.page.waitForURL('/app/**', { timeout: 10000 });
    await expect(this.page.locator('[data-testid="user-menu"]')).toBeVisible({ timeout: 5000 });
  }

  async logoutUser(): Promise<void> {
    await this.page.click('[data-testid="user-menu"]');
    await this.page.click('[data-testid="logout-button"]');
    await this.page.waitForURL('/auth');
  }

  async switchOrganization(organizationId: string): Promise<void> {
    await this.page.click('[data-testid="organization-switcher"]');
    await this.page.click(`[data-testid="switch-to-org-${organizationId}"]`);
    await expect(this.page.locator('[data-testid="organization-switched"]')).toBeVisible();
  }

  async verifyUserSession(expectedUser: TestUser): Promise<void> {
    // Verify user is logged in with correct identity
    await expect(this.page.locator('[data-testid="user-menu"]')).toBeVisible();
    
    const userEmail = await this.page.locator('[data-testid="user-email"]').textContent();
    expect(userEmail).toBe(expectedUser.email);
    
    const userRole = await this.page.locator('[data-testid="user-role"]').textContent();
    expect(userRole?.toLowerCase()).toContain(expectedUser.role);
  }

  async verifySessionExpired(): Promise<void> {
    await expect(this.page.locator('[data-testid="session-expired-message"]')).toBeVisible();
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await this.page.goto('/app/profile/security');
    await this.page.click('[data-testid="change-password-button"]');
    
    await this.page.fill('[data-testid="current-password"]', currentPassword);
    await this.page.fill('[data-testid="new-password"]', newPassword);
    await this.page.fill('[data-testid="confirm-password"]', newPassword);
    
    await this.page.click('[data-testid="save-password-button"]');
    await expect(this.page.locator('[data-testid="password-changed-success"]')).toBeVisible();
  }

  async resetPassword(email: string): Promise<void> {
    await this.page.goto('/auth/forgot-password');
    await this.page.fill('[data-testid="email-input"]', email);
    await this.page.click('[data-testid="send-reset-button"]');
    await expect(this.page.locator('[data-testid="reset-email-sent"]')).toBeVisible();
  }

  async enableTwoFactor(): Promise<string> {
    await this.page.goto('/app/profile/security');
    await this.page.click('[data-testid="enable-2fa-button"]');
    
    // Get QR code or backup codes
    const backupCodes = await this.page.locator('[data-testid="backup-codes"]').textContent();
    
    await this.page.fill('[data-testid="2fa-verification-code"]', '123456'); // Mock code
    await this.page.click('[data-testid="verify-2fa-button"]');
    
    await expect(this.page.locator('[data-testid="2fa-enabled-success"]')).toBeVisible();
    
    return backupCodes || '';
  }

  async verifyAccessControl(allowedPaths: string[], deniedPaths: string[]): Promise<void> {
    // Test allowed paths
    for (const path of allowedPaths) {
      await this.page.goto(path);
      await expect(this.page.locator('[data-testid="access-denied"]')).not.toBeVisible();
    }

    // Test denied paths
    for (const path of deniedPaths) {
      await this.page.goto(path);
      await expect(this.page.locator('[data-testid="access-denied"]')).toBeVisible();
    }
  }
}