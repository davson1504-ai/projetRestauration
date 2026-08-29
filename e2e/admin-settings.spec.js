import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('admin settings persist through refresh and are restored', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/parametres', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Services de livraison/ }).click();
  const fee = page.locator('input[name="delivery_fee"]');
  const original = await fee.inputValue();
  const updated = original === '17' ? '18' : '17';
  await fee.fill(updated);
  const saved = page.waitForResponse((response) => response.url().endsWith('/api/admin/settings') && response.request().method() === 'PATCH' && response.status() === 200);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await saved;
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Services de livraison/ }).click();
  await expect(fee).toHaveValue(updated);
  await fee.fill(original);
  const restored = page.waitForResponse((response) => response.url().endsWith('/api/admin/settings') && response.request().method() === 'PATCH' && response.status() === 200);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await restored;
});
