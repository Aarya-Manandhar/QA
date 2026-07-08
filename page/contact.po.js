import { expect } from '@playwright/test';

export class ContactPage {
  constructor(page) {
    this.page = page;

    // Form fields
    this.fName = 'input[name="first_name"]';
    this.lName = 'input[name="last_name"]';
    
    this.saveBtn = '#SAVE';
    this.editBtn = '#edit_button';
    this.deleteBtn = '#delete_button';
    
    this.searchNameBasic = 'input[name="search_name_basic"], input[id="search_name_basic"]';
    this.searchSubmit = '#search_form_submit';
  }

  async navigateToContacts() {
    await this.page.goto('index.php?module=Contacts&action=index');
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToCreateContact() {
    await this.page.goto('index.php?module=Contacts&action=EditView&return_module=Contacts&return_action=DetailView');
    await this.page.waitForLoadState('networkidle');
  }

  async contactAdd(firstName, lastName) {
    await this.navigateToCreateContact();
    await this.page.fill(this.fName, firstName);
    await this.page.fill(this.lName, lastName);
    await this.page.click(this.saveBtn);
  }

  async searchContact(lastName) {
    await this.navigateToContacts();
    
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
        await basicInput.fill(lastName);
        await this.page.click(this.searchSubmit);
        await this.page.waitForTimeout(2000);
    } else {
        await this.page.fill('input[id="search_name_basic"]', lastName);
        await this.page.click(this.searchSubmit);
        await this.page.waitForTimeout(2000);
    }
  }

  async verifyContactInList(lastName) {
    const contactLink = this.page.locator(`td:has-text("${lastName}") a`).first();
    await expect(contactLink).toBeVisible();
  }

  async viewContact(lastName) {
    await this.searchContact(lastName);
    const contactLink = this.page.locator(`td:has-text("${lastName}") a`).first();
    await expect(contactLink).toBeVisible();
    await contactLink.click();
  }

  async contactEdit(newLastName) {
    const actionsDropdown = this.page.locator('a:has-text("ACTIONS"), button:has-text("ACTIONS")').first();
    await actionsDropdown.click();
    
    await expect(this.page.locator(this.editBtn)).toBeVisible({ timeout: 5000 });
    await this.page.click(this.editBtn);
    await expect(this.page.locator(this.lName)).toBeVisible();
    await this.page.fill(this.lName, newLastName);
    await this.page.click(this.saveBtn);
  }

  async contactDelete() {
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