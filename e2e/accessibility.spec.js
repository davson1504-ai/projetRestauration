import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('login and registration forms are keyboard reachable', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).not.toHaveCount(0);
  await page.goto('/register', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).not.toHaveCount(0);
});

test('admin dish modal closes with Escape', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/plats', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nouveau Plat' }).click();
  await expect(page.getByRole('heading', { name: 'Ajouter un Nouveau Plat' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Ajouter un Nouveau Plat' })).toHaveCount(0);
});
