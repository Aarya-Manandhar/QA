import { test } from '@playwright/test';
import { LoginPage } from '../page/login.po.js';
import { registerUser } from '../Util/helper.spec.js';
import testData from '../fixtures/loginFixture.json';

test.describe('Login Tests - Contact List App', () => {

  test.describe('Valid Login Scenarios', () => {

    test.beforeEach(async ({ page, request }) => {
      // Ensure test user exists
      await registerUser("Valid", "User", "ironman787854@gmail.com", "thaxaina1234567890", { request });
      
      const login = new LoginPage(page);
      await login.navigate();
    });

    test('Valid Login', async ({ page }) => {
      const login = new LoginPage(page);

      await login.login("ironman787854@gmail.com", "thaxaina1234567890");
      await login.verifyValidLogin();
    });

  });

  test.describe('Invalid Login Scenarios', () => {

    test.beforeEach(async ({ page }) => {
      const login = new LoginPage(page);
      await login.navigate();
    });

    test('Valid username and invalid password', async ({ page }) => {
      const login = new LoginPage(page);

      await login.login('ironman787854@gmail.com', 'wrongpass');
      await login.verifyInvalidLogin();
    });

    test('Invalid Login (wrong email & password)', async ({ page }) => {
      const login = new LoginPage(page);

      await login.login('wrong@email.com', 'wrongpass');
      await login.verifyInvalidLogin();
    });

    test('Empty Login Fields', async ({ page }) => {
      const login = new LoginPage(page);

      await login.login('', '');
      await login.verifyEmptyLogin(); // Use verifyEmptyLogin for clarity
    });

  });

});