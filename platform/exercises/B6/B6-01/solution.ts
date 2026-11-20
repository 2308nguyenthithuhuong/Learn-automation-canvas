import { expect, test } from '@fixtures';

test.describe('noisy page', { tag: '@smoke' }, () => {
  test('shows the orders table', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
    await expect(page.locator('#noisy-orders tbody tr')).toHaveCount(5);
  });

  test('opens the first order', { tag: '@case:9001' }, async ({ page }) => {
    console.log(`tags: ${test.info().tags.join(' ')}`);
    await page.goto('/');
    await page.locator('#noisy-orders tbody tr').first().getByRole('button', { name: 'Open' }).click();
    await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText('SO-20001');
  });
});

// Not part of the smoke set: --grep @smoke leaves it out.
test('runs the full daily report', { tag: '@regression' }, async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run report' }).click();
  await expect(page.locator('#report-status')).toHaveText('Report ready', { timeout: 30_000 });
});
