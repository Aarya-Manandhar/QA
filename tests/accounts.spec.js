import { test, expect } from '@playwright/test';
import { SuiteCRMLoginPage } from '../page/suitecrmLogin.po.js';
import { SuiteCRMAccountsPage } from '../page/suitecrmAccounts.po.js';

test.describe('SuiteCRM Accounts Module Tests', () => {
  let loginPage;
  let accountsPage;
  let uniqueAccountName;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);
    loginPage = new SuiteCRMLoginPage(page);
    accountsPage = new SuiteCRMAccountsPage(page);

    uniqueAccountName = "AccountTest" + Math.floor(Math.random() * 100000);

    await loginPage.navigate();
    await loginPage.login('will', 'will');
  });

  test('TC_Account_001 - Create account', async ({ page }) => {
    await accountsPage.createAccount(uniqueAccountName, "www.test.com", "1234567890");
    await expect(page).toHaveURL(/.*action=DetailView.*/);
  });

  test('TC_Account_002 - View account', async ({ page }) => {
    await accountsPage.createAccount(uniqueAccountName, "www.test.com", "1234567890");
    await accountsPage.viewAccount(uniqueAccountName);
    await expect(page).toHaveURL(/.*action=DetailView.*/);
  });

  test('TC_Account_003 - Edit account', async ({ page }) => {
    await accountsPage.createAccount(uniqueAccountName, "www.test.com", "1234567890");
    const editedName = uniqueAccountName + "Edited";
    await accountsPage.editAccount(editedName);

    const detailTitle = page.locator('h2.module-title-text, #name').first();
    await expect(detailTitle).toContainText(editedName);
  });

  test('TC_Account_004 - Search account', async ({ page }) => {
    await accountsPage.createAccount(uniqueAccountName, "www.test.com", "1234567890");
    await accountsPage.searchAccount(uniqueAccountName);
    await accountsPage.verifyAccountInList(uniqueAccountName);
  });

  test('TC_Account_005 - Delete account', async ({ page }) => {
    await accountsPage.createAccount(uniqueAccountName, "www.test.com", "1234567890");
    await accountsPage.deleteAccount();
    
    // Also verify it's deleted
    await accountsPage.searchAccount(uniqueAccountName);
    await expect(page.locator('text=No results found').or(page.locator('td.dataTables_empty'))).toBeVisible();
  });
});
