import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('admin upload rejects a non-image with a client error, never a 500', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/plats', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nouveau Plat' }).click();
  await page.locator('input[placeholder="Ex: Couscous Royal"]').fill(`QA-E2E-UPLOAD-${Date.now()}`);
  await page.locator('textarea').fill('Validation upload');
  await page.locator('input[placeholder="120"]').fill('75');
  await page.locator('select').last().selectOption({ label: 'Snacks' });
  await page.locator('input[type="file"]').setInputFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
  const rejected = page.waitForResponse((response) => response.url().includes('/api/admin/dishes') && response.request().method() === 'POST' && response.status() === 400);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await rejected;
  await expect(page.getByText('Unsupported file type. Use JPG, PNG, GIF or WebP.').first()).toBeVisible();
});
