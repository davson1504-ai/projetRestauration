import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('authenticated client creates an order from checkout and sees confirmation', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000002');
  await page.locator('#password').fill('Client@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/menu-du-jour');
  await page.goto('/menu', { waitUntil: 'domcontentloaded' });
  await page.locator('button').filter({ hasText: 'Ajouter' }).first().click();
  await page.locator('button').filter({ hasText: 'Ajouter' }).first().click();
  await page.getByText('Voir mon panier', { exact: true }).click();
  await page.waitForURL('**/commander');
  await page.locator('#prenom').fill('QA');
  await page.locator('#nom').fill('Checkout');
  await page.locator('#phone').fill('0600000002');
  await page.locator('#adresse').fill('1 rue de test');
  const created = page.waitForResponse((response) => response.url().endsWith('/api/orders') && response.status() === 201);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await created;
  await page.waitForURL('**/commande-confirmee');
  await expect(page.getByText('Votre commande est en route !')).toBeVisible();
});
