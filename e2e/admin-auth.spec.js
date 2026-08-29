import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('admin logs in through the browser and reaches the dashboard', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await expect(page.locator('body')).not.toBeEmpty();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/admin/);
});

test('a client is redirected away from the admin route', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000002');
  await page.locator('#password').fill('Client@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/menu-du-jour');
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Accès refusé' })).toBeVisible();
});
