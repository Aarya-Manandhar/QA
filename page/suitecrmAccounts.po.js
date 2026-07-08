import { expect } from '@playwright/test';

export class SuiteCRMAccountsPage {
  constructor(page) {
    this.page = page;
    
    // Form fields
    this.nameInput = 'input[name="name"]';
    this.websiteInput = 'input[name="website"]';
    this.phoneOfficeInput = 'input[name="phone_office"]';
    
    this.saveBtn = '#SAVE';
    this.editBtn = '#edit_button';
    this.deleteBtn = '#delete_button';
    
    this.searchNameBasic = 'input[name="name_basic"], input[id="name_basic"], input[name="search_name_basic"]';
    this.searchSubmit = '#search_form_submit';
  }

  async navigateToAccounts() {
    await this.page.goto('index.php?module=Accounts&action=index');
  }

  async createAccount(name, website, phone) {
    await this.page.goto('index.php?module=Accounts&action=EditView&return_module=Accounts&return_action=DetailView');
    await this.page.fill(this.nameInput, name);
    if (website) await this.page.fill(this.websiteInput, website);
    if (phone) await this.page.fill(this.phoneOfficeInput, phone);
    
    await this.page.click(this.saveBtn);
  }

  async searchAccount(name) {
    await this.navigateToAccounts();
    
    const dialogLocator = this.page.locator('dialog, [role="dialog"], .modal-content').first();
    const isDialogOpen = await dialogLocator.isVisible().catch(() => false);
    if (!isDialogOpen) {
      const filterIcon = this.page.locator('.glyphicon-filter').first();
      if (await filterIcon.isVisible()) {
         await filterIcon.click();
         await this.page.waitForTimeout(1000);
      }
    }

    const basicInput = this.page.locator(this.searchNameBasic).first();
    const isBasicVisible = await basicInput.isVisible().catch(() => false);
    
    if (!isBasicVisible) {
      const quickFilterTab = this.page.locator('li.searchTabHandler.basic a');
      if (await quickFilterTab.isVisible()) {
        await quickFilterTab.click();
        await expect(basicInput).toBeVisible({ timeout: 5000 });
      }
    }

    if (await basicInput.isVisible()) {
        await basicInput.fill(name);
        await this.page.click(this.searchSubmit);
        await this.page.waitForTimeout(2000);
    } else {
        // Fallback for older themes
        await this.page.fill('input[id="name_basic"]', name);
        await this.page.click(this.searchSubmit);
        await this.page.waitForTimeout(2000);
    }
  }

  async verifyAccountInList(name) {
    const rowLink = this.page.locator(`td:has-text("${name}") a`).first();
    await expect(rowLink).toBeVisible();
  }

  async viewAccount(name) {
    await this.searchAccount(name);
    const rowLink = this.page.locator(`td:has-text("${name}") a`).first();
    await expect(rowLink).toBeVisible();
    await rowLink.click();
  }

  async editAccount(newName) {
    const actionsDropdown = this.page.locator('a:has-text("ACTIONS"), button:has-text("ACTIONS")').first();
    await actionsDropdown.click();
    
    await expect(this.page.locator(this.editBtn)).toBeVisible({ timeout: 5000 });
    await this.page.click(this.editBtn);
    await expect(this.page.locator(this.nameInput)).toBeVisible();
    await this.page.fill(this.nameInput, newName);
    await this.page.click(this.saveBtn);
  }

  async deleteAccount() {
    this.page.once('dialog', async dialog => {
      await dialog.accept();
    });
    
    const actionsDropdown = this.page.locator('a:has-text("ACTIONS"), button:has-text("ACTIONS")').first();
    await actionsDropdown.click();

    await expect(this.page.locator(this.deleteBtn)).toBeVisible({ timeout: 5000 });
    await this.page.click(this.deleteBtn);
    await this.page.locator('.glyphicon-filter').first().waitFor({ state: 'visible', timeout: 15000 });
  }
}
