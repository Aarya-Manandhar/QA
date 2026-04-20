import { test } from '@playwright/test';
import { LoginPage } from '../page/login.po.js';
import { ContactPage } from '../page/contact.po.js';
import { authenticateUser, createEntity, getEntity, validateEntity, registerUser } from '../Util/helper.spec.js';
import testData from '../fixtures/loginFixture.json';
import contactTestData from '../fixtures/contactFixture.json';

test.beforeEach(async ({ page, request }) => {
    // Ensure the test user exists (ignores 400 if already exists)
    await registerUser("Iron", "Man", "ironman787854@gmail.com", "thaxaina1234567890", { request });

    const login = new LoginPage(page);
    await page.goto('/');
    await login.login("ironman787854@gmail.com", "thaxaina1234567890");
    await login.verifyValidLogin();
});

test.describe('Contact testcases', () => {
    // Increase timeout for slow Heroku responses
    test.setTimeout(90000);

    test('Contact Add test', async ({ page, request }) => {
        const contact = new ContactPage(page);
        
        // Ensure name is under 20 chars: "Raj" + 4 random digits = 7 chars total.
        const uniqueName = "Raj" + Math.floor(Math.random() * 10000);
        const uniqueEmail = "hamal" + Date.now() + "@gmail.com";

        await contact.contactAdd(uniqueName, "hamal", "1919-12-12", uniqueEmail, "980000000", "Thamel", "Kathmandu", "Bagmati", "44600", "Nepal");
        await contact.viewContact(uniqueName);

        await contact.validateContactCreated(uniqueName, "hamal", "1919-12-12", uniqueEmail, "980000000", "Thamel", "Kathmandu", "Bagmati", "44600", "Nepal");
    });

    test('Contact Edit test', async ({ page, request }) => {
        const contact = new ContactPage(page);
        
        const uniqueName = "Edit" + Math.floor(Math.random() * 10000);
        const uniqueEmail = "edit" + Date.now() + "@gmail.com";
        const Data = {
            "firstName": uniqueName,
            "lastName": "nabin",
            "birthdate": "1990-06-30",
            "email": uniqueEmail,
            "phone": "9898989898",
            "street1": "Add1",
            "city": "City1",
            "stateProvince": "State1",
            "postalCode": "12345",
            "country": "Nepal"
        };

        const accessToken = await authenticateUser("ironman787854@gmail.com", "thaxaina1234567890", { request });
        await createEntity(Data, accessToken, '/contacts', { request });

        await page.reload();
        await contact.viewContact(Data.firstName);
        
        const editUniqueEmail = "updated" + Date.now() + "@gmail.com";
        await contact.contactEdit(
            contactTestData.firstName,
            contactTestData.lastName,
            contactTestData.birthdate,
            editUniqueEmail,
            contactTestData.phone,
            contactTestData.street1,
            contactTestData.city,
            contactTestData.stateProvince,
            contactTestData.postalCode,
            contactTestData.country
        );
        
        await contact.validateContactCreated(
            contactTestData.firstName,
            contactTestData.lastName,
            contactTestData.birthdate,
            editUniqueEmail,
            contactTestData.phone,
            contactTestData.street1,
            contactTestData.city,
            contactTestData.stateProvince,
            contactTestData.postalCode,
            contactTestData.country
        );
    });

    test('Contact Delete test', async ({ page, request }) => {
        const contact = new ContactPage(page);

        const uniqueName = "Del" + Math.floor(Math.random() * 10000);
        const uniqueEmail = "delete" + Date.now() + "@example.com";
        const deleteData = {
            "firstName": uniqueName,
            "lastName": "Me",
            "birthdate": "1990-01-01",
            "email": uniqueEmail,
            "phone": "1234567890",
            "street1": "123 Delete St",
            "city": "DeleteCity",
            "stateProvince": "DS",
            "postalCode": "00000",
            "country": "USA"
        };
        
        const accessToken = await authenticateUser("ironman787854@gmail.com", "thaxaina1234567890", { request });
        const id = await createEntity(deleteData, accessToken, '/contacts', { request });

        await page.reload();
        await contact.viewContact(deleteData.firstName);

        await contact.contactDelete();
        await page.waitForURL(/.*contactList/);
        await validateEntity(accessToken, '/contacts/' + id, '404', { request });
    });
});