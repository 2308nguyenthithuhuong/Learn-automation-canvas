import { test as base, expect } from '@fixtures';

// TODO: override the built-in `context` fixture:
//   context: async ({ context }, use) => {
//     await context.addInitScript(() => localStorage.setItem('mini-ops.tourSeen', '1'));
//     await use(context);
//   },
const test = base.extend({});

test('open an order without the tour in the way', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('#noisy-orders tbody tr', { hasText: 'SO-20003' });
  await row.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText('SO-20003');
});

test('add a note without the tour in the way', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Note').fill('Tour-free note');
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.locator('#notes li', { hasText: 'Tour-free note' })).toBeVisible();
});
