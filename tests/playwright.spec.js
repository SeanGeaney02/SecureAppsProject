const { test, expect } = require('@playwright/test');

test('PT-01: Login page loads', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await expect(page.locator('input[name="email"]')).toBeVisible();
});

test('PT-02: Invalid login is rejected', async ({ page }) => {
  await page.goto('http://localhost:3000/login');

  await page.locator('input[name="email"]').fill('userb@gmail.com');
  await page.locator('input[name="password"]').fill('WrongPassword123');

  await page.getByRole('button', { name: /log in|login/i }).click();

  await expect(page.getByText('The email or password was not recognised.')).toBeVisible();
});