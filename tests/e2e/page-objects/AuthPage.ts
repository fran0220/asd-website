import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class AuthPage extends BasePage {
  private readonly loginTab = '[data-testid="login-tab"]';
  private readonly registerTab = '[data-testid="register-tab"]';
  private readonly emailInput = '[data-testid="email-input"]';
  private readonly passwordInput = '[data-testid="password-input"]';
  private readonly confirmPasswordInput = '[data-testid="confirm-password-input"]';
  private readonly loginButton = '[data-testid="login-button"]';
  private readonly registerButton = '[data-testid="register-button"]';
  private readonly roleSelector = '[data-testid="role-selector"]';
  private readonly errorMessage = '[data-testid="error-message"]';

  constructor(page: Page) {
    super(page);
  }

  async navigateToAuth(): Promise<void> {
    await this.goto('/auth');
    await this.waitForPageLoad();
  }

  async switchToLogin(): Promise<void> {
    await this.clickElement(this.loginTab);
  }

  async switchToRegister(): Promise<void> {
    await this.clickElement(this.registerTab);
  }

  async login(email: string, password: string): Promise<void> {
    await this.switchToLogin();
    await this.fillInput(this.emailInput, email);
    await this.fillInput(this.passwordInput, password);
    await this.clickElement(this.loginButton);
  }

  async register(email: string, password: string, role: string): Promise<void> {
    await this.switchToRegister();
    await this.fillInput(this.emailInput, email);
    await this.fillInput(this.passwordInput, password);
    await this.fillInput(this.confirmPasswordInput, password);
    await this.page.selectOption(this.roleSelector, role);
    await this.clickElement(this.registerButton);
  }

  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  async isLoginFormVisible(): Promise<boolean> {
    return await this.isVisible(this.emailInput) && await this.isVisible(this.passwordInput);
  }

  async isRegisterFormVisible(): Promise<boolean> {
    return await this.isVisible(this.confirmPasswordInput) && await this.isVisible(this.roleSelector);
  }
}