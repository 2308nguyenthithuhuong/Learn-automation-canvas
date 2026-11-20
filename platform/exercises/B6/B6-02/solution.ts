import { expect, test } from '@fixtures';

test('open the order at the top of the table', async ({ page }) => {
  await page.goto('/');
  const firstRow = page.locator('#noisy-orders tbody tr').first();

  const order = await test.step('Step 1 — read the first order', async () => {
    await expect(firstRow).toBeVisible();
    return (await firstRow.locator('td').first().innerText()).trim();
  });

  await test.step('Step 2 — open the order', async () => {
    await firstRow.getByRole('button', { name: 'Open' }).click();
    await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText(order);
  });
});
