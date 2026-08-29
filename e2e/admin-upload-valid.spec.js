import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('admin creates and removes a dish with a valid PNG upload', async ({ page }) => {
  const name = `QA-E2E-IMAGE-${Date.now()}`;
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/plats', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nouveau Plat' }).click();
  await page.locator('input[placeholder="Ex: Couscous Royal"]').fill(name);
  await page.locator('textarea').fill('Plat QA avec image');
  await page.locator('input[placeholder="120"]').fill('75');
  await page.locator('select').last().selectOption({ label: 'Snacks' });
  await page.locator('input[type="file"]').setInputFiles({
    name: 'valid.png',
    mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLJ9wAAAABJRU5ErkJggg==', 'base64')
  });
  const created = page.waitForResponse((response) => response.url().includes('/api/admin/dishes') && response.request().method() === 'POST' && response.status() === 201);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await created;
  await page.getByPlaceholder('Rechercher un plat...').fill(name);
  await expect(page.getByText(name)).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  const card = page.getByText(name).locator('xpath=ancestor::div[contains(@class,"bg-white")][1]');
  await card.getByRole('button', { name: 'Supprimer' }).click();
});
