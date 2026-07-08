import { test, expect } from '@playwright/test';
import { SuiteCRMLoginPage } from '../page/suitecrmLogin.po.js';
import { SuiteCRMLeadsPage } from '../page/suitecrmLeads.po.js';

test.describe('SuiteCRM Leads Module Tests', () => {
  let loginPage;
  let leadsPage;
  let uniqueLastName;

  test.beforeEach(async ({ page }) => {
    test.setTimeout(60000);
    loginPage = new SuiteCRMLoginPage(page);
    leadsPage = new SuiteCRMLeadsPage(page);
    
    uniqueLastName = "LeadLast" + Math.floor(Math.random() * 100000);
    
    await loginPage.navigate();
    await loginPage.login('will', 'will');
  });

  test('TC_Lead_001 - Create lead', async ({ page }) => {
    await leadsPage.createLead("Aarya", uniqueLastName);
    await expect(page.locator('a.dropdown-toggle:has-text("ACTIONS")').first()).toBeVisible();
    await expect(page).toHaveURL(/.*action=DetailView.*/);
  });

  test('TC_Lead_002 - View lead', async ({ page }) => {
    await leadsPage.createLead("Aarya", uniqueLastName);
    await leadsPage.searchLead(uniqueLastName);
    await leadsPage.verifyLeadInList(uniqueLastName);
    
    // Click on the lead link to view
    await leadsPage.openLeadFromList(uniqueLastName);
    await expect(page).toHaveURL(/.*action=DetailView.*/);
  });

  test('TC_Lead_003 - Edit lead', async ({ page }) => {
    await leadsPage.createLead("Aarya", uniqueLastName);
    
    const editedLastName = uniqueLastName + "Edited";
    await leadsPage.editLead(editedLastName);
    
    const detailTitle = page.locator('h2.module-title-text, #last_name').first();
    await expect(detailTitle).toContainText(editedLastName);
  });

  test('TC_Lead_004 - Delete lead', async ({ page }) => {
    await leadsPage.createLead("Aarya", uniqueLastName);
    await leadsPage.deleteLead();
    
    await leadsPage.searchLead(uniqueLastName);
    await expect(page.locator('text=No results found').or(page.locator('td.dataTables_empty'))).toBeVisible();
  });

  test('TC_Lead_005 - Search lead', async ({ page }) => {
    await leadsPage.createLead("Aarya", uniqueLastName);
    await leadsPage.searchLead(uniqueLastName);
    await leadsPage.verifyLeadInList(uniqueLastName);
  });
});
