import { test, expect } from '@playwright/test';
import { SuiteCRMLoginPage } from '../page/suitecrmLogin.po.js';
import { ContactPage } from '../page/contact.po.js';

test.describe('SuiteCRM Contacts Module Tests', () => {
  let loginPage;
  let contactsPage;
  let uniqueLastName;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);
    loginPage = new SuiteCRMLoginPage(page);
    contactsPage = new ContactPage(page);
    
    uniqueLastName = "ContactLast" + Math.floor(Math.random() * 100000);
    
    await loginPage.navigate();
    await loginPage.login('will', 'will');
  });

  test('TC_Contact_001 - Create contact', async ({ page }) => {
    await contactsPage.contactAdd("John", uniqueLastName);
    await expect(page).toHaveURL(/.*action=DetailView.*/);
  });

  test('TC_Contact_002 - View contact', async ({ page }) => {
    await contactsPage.contactAdd("John", uniqueLastName);
    await contactsPage.viewContact(uniqueLastName);
    await expect(page).toHaveURL(/.*action=DetailView.*/);
  });

  test('TC_Contact_003 - Edit contact', async ({ page }) => {
    await contactsPage.contactAdd("John", uniqueLastName);
    const newName = uniqueLastName + "Ed";
    await contactsPage.contactEdit(newName);
    
    const detailTitle = page.locator('h2.module-title-text, #last_name').first();
    await expect(detailTitle).toContainText(newName);
  });

  test('TC_Contact_004 - Delete contact', async ({ page }) => {
    await contactsPage.contactAdd("John", uniqueLastName);
    await contactsPage.contactDelete();
    
    await contactsPage.searchContact(uniqueLastName);
    await expect(page.locator('text=No results found').or(page.locator('td.dataTables_empty'))).toBeVisible();
  });

  test('TC_Contact_005 - Search contact', async ({ page }) => {
    await contactsPage.contactAdd("John", uniqueLastName);
    await contactsPage.searchContact(uniqueLastName);
    await contactsPage.verifyContactInList(uniqueLastName);
  });
});
