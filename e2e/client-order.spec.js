import { test, expect } from '../client/node_modules/@playwright/test/index.js';

test('cart persists across reload and supports quantity changes and deletion', async ({ page }) => {
  await page.goto('/menu', { waitUntil: 'domcontentloaded' });
  await page.locator('button').filter({ hasText: 'Ajouter' }).first().click();
  await page.getByText('Voir mon panier', { exact: true }).click();
  await page.waitForURL('**/commander');
  await expect(page.locator('text=Cornes de Gazelle')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('text=Cornes de Gazelle')).toBeVisible();
  await page.getByRole('button', { name: 'Augmenter la quantité de Cornes de Gazelle' }).click();
  await expect(page.getByText(/x2/)).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('darna-delices.cart.v1')).items[0].quantity)).toBe(2);
  await page.getByRole('button', { name: 'Retirer Cornes de Gazelle du panier' }).click();
  await expect(page.getByRole('heading', { name: 'Votre panier est vide' })).toBeVisible();
});

test('client checkout failure preserves the cart and shows an error', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000002');
  await page.locator('#password').fill('Client@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/menu-du-jour');
  await page.goto('/menu', { waitUntil: 'domcontentloaded' });
  await page.locator('button').filter({ hasText: 'Ajouter' }).first().click();
  await page.getByText('Voir mon panier', { exact: true }).click();
  await page.waitForURL('**/commander');
  await expect(page.locator('text=Cornes de Gazelle')).toBeVisible();

  await page.route('**/api/orders', async (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Indisponible' }) }));
  await page.locator('#prenom').fill('QA');
  await page.locator('#nom').fill('E2E');
  await page.locator('#phone').fill('0612345678');
  await page.locator('#adresse').fill('1 rue de test');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await expect(page).toHaveURL(/commander/);
  await expect(page.getByText('Indisponible')).toBeVisible();
  await expect(page.locator('text=Cornes de Gazelle')).toBeVisible();
});
