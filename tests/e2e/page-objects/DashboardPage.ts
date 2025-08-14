import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  private readonly navigationMenu = '[data-testid="navigation-menu"]';
  private readonly profileButton = '[data-testid="profile-button"]';
  private readonly matchingButton = '[data-testid="matching-button"]';
  private readonly collaborationButton = '[data-testid="collaboration-button"]';
  private readonly aiAssistantButton = '[data-testid="ai-assistant-button"]';
  private readonly userAvatar = '[data-testid="user-avatar"]';
  private readonly logoutButton = '[data-testid="logout-button"]';
  private readonly welcomeMessage = '[data-testid="welcome-message"]';

  constructor(page: Page) {
    super(page);
  }

  async navigateToDashboard(): Promise<void> {
    await this.goto('/app');
    await this.waitForPageLoad();
  }

  async navigateToProfile(): Promise<void> {
    await this.clickElement(this.profileButton);
    await this.waitForURL('/app/profile');
  }

  async navigateToMatching(): Promise<void> {
    await this.clickElement(this.matchingButton);
    await this.waitForURL('/app/matching');
  }

  async navigateToCollaboration(): Promise<void> {
    await this.clickElement(this.collaborationButton);
    await this.waitForURL('/app/collaboration');
  }

  async navigateToAIAssistant(): Promise<void> {
    await this.clickElement(this.aiAssistantButton);
    await this.waitForURL('/app/ai-assistant');
  }

  async logout(): Promise<void> {
    await this.clickElement(this.userAvatar);
    await this.clickElement(this.logoutButton);
    await this.waitForURL('/auth');
  }

  async getWelcomeMessage(): Promise<string> {
    return await this.getText(this.welcomeMessage);
  }

  async isNavigationVisible(): Promise<boolean> {
    return await this.isVisible(this.navigationMenu);
  }

  async isUserLoggedIn(): Promise<boolean> {
    return await this.isVisible(this.userAvatar);
  }
}