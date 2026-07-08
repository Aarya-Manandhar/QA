import { test, expect } from '@playwright/test';
import { SuiteCRMLoginPage } from '../page/suitecrmLogin.po.js';

test.describe('SuiteCRM Authentication and Security Tests', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);
    loginPage = new SuiteCRMLoginPage(page);
    await loginPage.navigate();
  });

  // Login / Authentication Testing
  test('TC_Auth_001 - Login with valid credentials', async ({ page }) => {
    await loginPage.login('will', 'will');
    await expect(page.locator('#with-label')).toBeVisible();
  });

  test('TC_Auth_002 - Login with invalid credentials', async ({ page }) => {
    await loginPage.login('invalid_user', 'invalid_pass');
    await loginPage.verifyLoginError();
  });

  test('TC_Auth_003 - Empty field validation', async ({ page }) => {
    await loginPage.login('', '');
    // Wait for native HTML5 validation or application error
    // Some apps disable the button or show tooltip
    const isError = await page.locator('.error, .alert-danger').count();
    // Assuming if it doesn't navigate away, it caught the error
    await expect(page).toHaveURL(/.*action=Login.*/);
  });

  test('TC_Auth_004 - Logout functionality', async ({ page }) => {
    await loginPage.login('will', 'will');
    await loginPage.logout();
    await expect(page).toHaveURL(/.*action=Login.*/);
  });

  // Security / Session Testing
  test('TC_Sec_001 - Password masking', async ({ page }) => {
    const type = await page.locator(loginPage.passwordInput).getAttribute('type');
    expect(type).toBe('password');
  });

  test('TC_Sec_002 - Unauthorized access prevention', async ({ page, context }) => {
    // Open a new page without logging in and try to access a protected module
    const newPage = await context.newPage();
    await newPage.goto('index.php?module=Accounts&action=index');
    // Should redirect to login
    await expect(newPage).toHaveURL(/.*action=Login.*/);
    await newPage.close();
  });
});
