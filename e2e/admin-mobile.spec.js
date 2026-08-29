import { test, expect } from '../client/node_modules/@playwright/test/index.js';

for (const width of [390, 768]) {
  test(`admin drawer works at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await page.locator('#phone').fill('0600000001');
    await page.locator('#password').fill('Admin@123');
    await page.locator('form').evaluate((form) => form.requestSubmit());
    await page.waitForURL('**/admin');
    const open = page.getByRole('button', { name: 'Ouvrir le menu' });
    await open.click();
    await expect(page.getByRole('link', { name: /Plats/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Fermer le menu' })).toHaveCount(0);
    await open.click();
    await page.getByRole('link', { name: /Plats/ }).click();
    await page.waitForURL('**/admin/plats');
    await expect(page.getByRole('button', { name: 'Fermer le menu' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
  });
}
