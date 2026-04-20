import { expect } from '@playwright/test';

export class ContactPage {
  constructor(page) {
    this.page = page;

    // Contact Table & Rows
    this.contactTable = 'table.contactTable';
    this.contactRow = (name) => this.page.locator('tr.contactTableBodyRow').filter({ hasText: name });

    // Buttons
    this.addContact = '#add-contact';
    this.editContact = '#edit-contact';
    this.deleteContact = '#delete';
    this.returnButton = '#return';
    this.submitButton = '#submit';

    // Form fields
    this.fName = '#firstName';
    this.lName = '#lastName';
    this.dob = '#birthdate';
    this.email = '#email';
    this.phone = '#phone';
    this.street1 = '#street1';
    this.street2 = '#street2';
    this.city = '#city';
    this.state = '#stateProvince';
    this.postal = '#postalCode';
    this.country = '#country';
  }

  async contactAdd(firstName, lastName, dateOfBirth, email, phone, address, city, state, postal, country) {
    await this.page.locator(this.addContact).click();
    await this.page.locator(this.fName).fill(firstName);
    await this.page.locator(this.lName).fill(lastName);
    await this.page.locator(this.dob).fill(dateOfBirth);
    await this.page.locator(this.email).fill(email);
    await this.page.locator(this.phone).fill(phone);
    await this.page.locator(this.street1).fill(address);
    await this.page.locator(this.city).fill(city);
    await this.page.locator(this.state).fill(state);
    await this.page.locator(this.postal).fill(postal);
    await this.page.locator(this.country).fill(country);
    await this.page.locator(this.submitButton).click();
  }

  async viewContact(name) {
    // Wait for the specific row and click its first matching entry
    const row = this.contactRow(name).first();
    await row.waitFor({ state: 'visible' });
    await row.click();
  }

  async contactEdit(firstName, lastName, dob, email, phone, address, city, state, postal, country) {
    await this.page.locator(this.editContact).click();
    if (firstName) await this.page.locator(this.fName).fill(firstName);
    if (lastName) await this.page.locator(this.lName).fill(lastName);
    if (dob) await this.page.locator(this.dob).fill(dob);
    if (email) await this.page.locator(this.email).fill(email);
    if (phone) await this.page.locator(this.phone).fill(phone);
    if (address) await this.page.locator(this.street1).fill(address);
    if (city) await this.page.locator(this.city).fill(city);
    if (state) await this.page.locator(this.state).fill(state);
    if (postal) await this.page.locator(this.postal).fill(postal);
    if (country) await this.page.locator(this.country).fill(country);
    await this.page.locator(this.submitButton).click();
  }

  async contactDelete() {
    this.page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Are you sure you want to delete this contact?');
      await dialog.accept();
    });
    await this.page.locator(this.deleteContact).click();
  }

  async validateContactCreated(fName, lName, dob, email, phone, street, city, state, postal, country) {
    // Wait for elements to be visible before asserting
    const fNameValidation = this.page.locator(this.fName);
    await fNameValidation.waitFor({ state: 'visible' });

    if (fName) await expect(this.page.locator(this.fName)).toHaveText(fName);
    if (lName) await expect(this.page.locator(this.lName)).toHaveText(lName);
    if (dob) await expect(this.page.locator(this.dob)).toHaveText(dob);
    if (email) await expect(this.page.locator(this.email)).toHaveText(email);
    if (phone) await expect(this.page.locator(this.phone)).toHaveText(phone);
    if (street) await expect(this.page.locator(this.street1)).toHaveText(street);
    if (city) await expect(this.page.locator(this.city)).toHaveText(city);
    if (state) await expect(this.page.locator(this.state)).toHaveText(state);
    if (postal) await expect(this.page.locator(this.postal)).toHaveText(postal);
    if (country) await expect(this.page.locator(this.country)).toHaveText(country);
  }
}