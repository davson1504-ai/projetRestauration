import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('admin adds and removes a dish from a future menu plan', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/menu-planning', { waitUntil: 'domcontentloaded' });
  const date = new Date(Date.now() + (21 + new Date().getSeconds() % 7) * 86400000).toISOString().slice(0, 10);
  await page.locator('input[type="date"]').fill(date);
  const add = page.getByTitle('Ajouter au menu').first();
  await expect(add).toBeVisible();
  await add.click();
  const remove = page.getByTitle('Retirer du menu');
  await expect(remove).toBeVisible();
  await remove.click();
  await expect(remove).toHaveCount(0);
});
