import { test, expect } from './test-fixtures.js';

test('admin completes an isolated pending order through the status UI', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000002');
  await page.locator('#password').fill('Client@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/menu-du-jour');
  await page.goto('/menu', { waitUntil: 'domcontentloaded' });
  const addDish = page.locator('button').filter({ hasText: 'Ajouter' }).first();
  await addDish.click();
  await addDish.click();
  await page.getByText('Voir mon panier', { exact: true }).click();
  await page.waitForURL('**/commander');
  await page.locator('#prenom').fill('QA');
  await page.locator('#nom').fill('Order status');
  await page.locator('#phone').fill('0600000002');
  await page.locator('#adresse').fill('1 rue de test');
  const orderCreated = page.waitForResponse((response) => response.url().endsWith('/api/orders') && response.status() === 201);
  await page.locator('form').evaluate((form) => form.requestSubmit());
  const createdOrder = await (await orderCreated).json();
  await page.waitForURL('**/commande-confirmee');
  await page.getByRole('button', { name: /logout/ }).click();
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#phone').fill('0600000001');
  await page.locator('#password').fill('Admin@123');
  await page.locator('form').evaluate((form) => form.requestSubmit());
  await page.waitForURL('**/admin');
  await page.goto('/admin/commandes', { waitUntil: 'domcontentloaded' });
  await page.getByPlaceholder('Rechercher une commande...').fill(String(createdOrder.data.order_id));
  for (const label of ['Confirmée', 'En préparation', 'Prête', 'Livrée']) {
    const advance = page.getByRole('button', { name: /Passer à/ }).first();
    await expect(advance).toBeVisible();
    const updated = page.waitForResponse((response) => /\/api\/admin\/orders\/\d+\/status$/.test(new URL(response.url()).pathname) && response.request().method() === 'PATCH' && response.status() === 200);
    await advance.click();
    await updated;
    await expect(page.getByText(label).first()).toBeVisible();
  }
});
