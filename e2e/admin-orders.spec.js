import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('admin advances an eligible order through the status UI', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/commandes', { waitUntil: 'domcontentloaded' });
  const advance = page.getByRole('button', { name: /Passer à/ }).first();
  await expect(advance).toBeVisible();
  const updated = page.waitForResponse((response) => /\/api\/admin\/orders\/\d+\/status$/.test(new URL(response.url()).pathname) && response.request().method() === 'PATCH' && response.status() === 200);
  await advance.click();
  await updated;
});

test('admin completes the pending-to-delivered status chain', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/commandes', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /En attente/ }).click();
  for (const label of ['Confirmée', 'En préparation', 'Prête', 'Livrée']) {
    const advance = page.getByRole('button', { name: /Passer à/ }).first();
    await expect(advance).toBeVisible();
    const updated = page.waitForResponse((response) => /\/api\/admin\/orders\/\d+\/status$/.test(new URL(response.url()).pathname) && response.request().method() === 'PATCH' && response.status() === 200);
    await advance.click();
    await updated;
    await expect(page.getByText(label).first()).toBeVisible();
  }
});
