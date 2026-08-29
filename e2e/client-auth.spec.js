import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('registration validates fields, creates one QA account, and rejects a duplicate', async ({ page }) => {
  const suffix = Date.now();
  const phone = `069${String(suffix).slice(-7)}`;
  const password = 'QaPreview!123';
  await page.goto('/register', { waitUntil: 'domcontentloaded' });

  await page.locator('#fullName').fill('QA E2E');
  await page.locator('#email').fill(`qa-${suffix}@example.test`);
  await page.locator('#phone').fill('123');
  await page.locator('#password').fill(password);
  await page.locator('#terms').check();
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await expect(page).toHaveURL(/register/);

  await page.locator('#phone').fill(phone);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/menu-du-jour');

  await page.goto('/register', { waitUntil: 'domcontentloaded' });
  await page.locator('#fullName').fill('QA E2E');
  await page.locator('#email').fill(`qa-${suffix}@example.test`);
  await page.locator('#phone').fill(phone);
  await page.locator('#password').fill(password);
  await page.locator('#terms').check();
  const duplicate = page.waitForResponse((response) => response.url().endsWith('/api/auth/register') && response.status() === 409);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await duplicate;
  await expect(page).toHaveURL(/register/);
});
