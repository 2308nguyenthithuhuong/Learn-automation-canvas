import { expect, test } from '@fixtures';

test('open the order at the top of the table', async ({ page }) => {
  await page.goto('/');
  const firstRow = page.locator('#noisy-orders tbody tr').first();

  // TODO 1: turn this into   const order = await test.step('Step 1 — read the first order', async () => { ... });
  //         read the text of the first cell of firstRow and RETURN it (the table order changes on every load).
  const order = '';

  // TODO 2: wrap the next two lines in   await test.step('Step 2 — open the order', async () => { ... });
  await firstRow.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText(order);
});
