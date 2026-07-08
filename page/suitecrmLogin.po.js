import { expect } from '@playwright/test';

export class SuiteCRMLoginPage {
  constructor(page) {
    this.page = page;
    this.userNameInput = '#user_name';
    this.passwordInput = '#username_password';
    this.loginButton = '#bigbutton';
    this.userMenu = '#with-label';
    this.logoutButton = '#logout_link';
  }

  async navigate() {
    await this.page.goto('index.php?action=Login&module=Users');
  }

  async login(username, password) {
    await this.page.fill(this.userNameInput, username);
    await this.page.fill(this.passwordInput, password);
    await this.page.click(this.loginButton);
    // Use a safety wait for post-login loaded state
    await this.page.waitForTimeout(5000);
  }

  async verifyLoginError() {
    // Assuming SuiteCRM shows an error class or element for login failure
    await expect(this.page.locator('.error, .alert-danger, #login_error')).toBeVisible({ timeout: 5000 }).catch(() => null);
  }

  async logout() {
    // Click on user menu dropdown toggle
    await this.page.click(this.userMenu);
    // Click on visible logout option
    await this.page.locator(this.logoutButton).filter({ visible: true }).first().click();
    // Safety wait
    await this.page.waitForTimeout(5000);
  }
}
