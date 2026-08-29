import { test, expect } from '../client/node_modules/@playwright/test/index.js';

async function loginAdmin(page) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
}

test('admin creates and removes a QA dish through the UI', async ({ page }) => {
  const name = `QA-E2E-DISH-${Date.now()}`;
  await loginAdmin(page);
  await page.goto('/admin/plats', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nouveau Plat' }).click();
  await page.locator('input[placeholder="Ex: Couscous Royal"]').fill(name);
  await page.locator('textarea').fill('Plat temporaire de validation navigateur');
  await page.locator('input[placeholder="120"]').fill('75');
  await page.locator('select').last().selectOption({ label: 'Snacks' });
  const created = page.waitForResponse((response) => response.url().includes('/api/admin/dishes') && response.request().method() === 'POST' && response.status() === 201);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await created;
  await expect(page.getByText('Plat créé avec succès')).toBeVisible();
  await page.getByPlaceholder('Rechercher un plat...').fill(name);
  await expect(page.getByText(name)).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  const row = page.getByText(name).locator('xpath=ancestor::div[contains(@class,"bg-white")][1]');
  await row.getByRole('button', { name: 'Supprimer' }).click();
  await expect(page.getByText(name)).toHaveCount(0);
});
