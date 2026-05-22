import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Login page.
 * Encapsulates all selectors and actions related to authentication.
 */
export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('input[type="text"], input[name="username"], input[id="username"], input[placeholder*="user" i], input[placeholder*="email" i]').first();
    this.passwordInput = page.locator('input[type="password"]');
    this.submitButton = page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Login"), button:has-text("Log in")').first();
  }

  /**
   * Navigate to the base URL and perform login.
   */
  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill credentials and submit the login form.
   */
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
    // Wait until we've navigated away from the login page
    await this.page.waitForLoadState('networkidle');
  }
}
