import { expect } from '@playwright/test';

export class SuiteCRMLeadsPage {
  constructor(page) {
    this.page = page;
    this.firstNameInput = 'input[name="first_name"]';
    this.lastNameInput = 'input[name="last_name"]';
    this.saveButton = '#SAVE';
    this.editButton = '#edit_button';
    this.deleteButton = '#delete_button';
    this.searchNameBasic = 'input[id="search_name_basic"]';
    this.searchSubmit = '#search_form_submit';
  }

  async navigateToLeads() {
    await this.page.goto('index.php?module=Leads&action=index');
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToCreateLead() {
    await this.page.goto('index.php?module=Leads&action=EditView&return_module=Leads&return_action=DetailView');
    await this.page.waitForLoadState('networkidle');
  }

  async createLead(firstName, lastName) {
    await this.navigateToCreateLead();
    await this.page.fill(this.firstNameInput, firstName);
    await this.page.fill(this.lastNameInput, lastName);
    await this.page.click(this.saveButton);
  }

  async searchLead(lastName) {
    await this.navigateToLeads();
    
    // Ensure the filter dialog is open.
    const dialogLocator = this.page.locator('dialog, [role="dialog"], .modal-content').first();
    const isDialogOpen = await dialogLocator.isVisible();
    if (!isDialogOpen) {
      await this.page.locator('.glyphicon-filter').first().click();
      await this.page.waitForTimeout(1000);
    }

    const basicInput = this.page.locator(this.searchNameBasic);
    const isBasicVisible = await basicInput.isVisible();
    
    if (!isBasicVisible) {
      // If the Quick Filter (basic search) input is not visible, click the Quick Filter tab
      const quickFilterTab = this.page.locator('li.searchTabHandler.basic a');
      if (await quickFilterTab.isVisible()) {
        await quickFilterTab.click();
        await expect(basicInput).toBeVisible({ timeout: 5000 });
      }
    }

    // Fill the search name basic input
    await basicInput.fill(lastName);
    await this.page.click(this.searchSubmit);
    await this.page.waitForTimeout(2000);
  }

  async verifyLeadInList(lastName) {
    // Check for lead name link in list view
    const leadLink = this.page.locator(`a:has-text("${lastName}")`).first();
    await expect(leadLink).toBeVisible();
  }

  async openLeadFromList(lastName) {
    const leadLink = this.page.locator(`a:has-text("${lastName}")`).first();
    await leadLink.click();
  }

  async editLead(newLastName) {
    // Open the ACTIONS dropdown first to reveal the edit button
    await this.page.locator('a.dropdown-toggle:has-text("ACTIONS")').first().click();
    await expect(this.page.locator(this.editButton)).toBeVisible({ timeout: 5000 });
    
    await this.page.click(this.editButton);
    await expect(this.page.locator(this.lastNameInput)).toBeVisible();
    await this.page.fill(this.lastNameInput, newLastName);
    await this.page.click(this.saveButton);
  }

  async deleteLead() {
    // Set up alert dialog acceptance before clicking Delete
    this.page.once('dialog', async dialog => {
      console.log(`Accepted dialog: ${dialog.message()}`);
      await dialog.accept();
    });
    
    // Open the ACTIONS dropdown first to reveal the delete button
    await this.page.locator('a.dropdown-toggle:has-text("ACTIONS")').first().click();
    await expect(this.page.locator(this.deleteButton)).toBeVisible({ timeout: 5000 });

    await this.page.click(this.deleteButton);
    // Wait for the ListView filter icon to be visible, signaling the ListView is loaded
    await this.page.locator('.glyphicon-filter').first().waitFor({ state: 'visible', timeout: 15000 });
  }
}
