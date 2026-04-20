import { test, expect } from '@playwright/test';

test('Login with valid credentials', async ({ page }) => {
  await page.goto('https://practicetestautomation.com/practice-test-login/');
    
    await page.locator('input[name="username"]').fill('student');
    await page.locator('input[name="password"]').fill('Password123');
    await page.locator('#submit').click();
    await expect(page.locator('text=Logged in successfully')).toBeVisible();
  });

test('Login with invalid credentials', async ({ page }) => {
  await page.goto('https://practicetestautomation.com/practice-test-login/');
    await page.locator('input[name="username"]').fill('invalidUser@example.com');
    await page.locator('input[name="password"]').fill('invalidPassword');
    await page.locator('#submit').click();
    await expect(page.locator('#error')).toBeVisible();
  }); 


