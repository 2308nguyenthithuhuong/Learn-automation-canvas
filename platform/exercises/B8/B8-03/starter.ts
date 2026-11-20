import { expect, test } from '@fixtures';

test('read the feed info table in one call', async ({ page }) => {
  await page.goto('/');
  const info = page.getByRole('table', { name: 'Feed info' });
  const status = info.locator('tr', { has: page.locator('th', { hasText: 'Status' }) }).locator('td');
  await expect(status).toHaveText('Complete', { timeout: 15_000 });

  // TODO: read every <tr> of `info` with ONE evaluateAll call into { [th text]: td text }
  const values: Record<string, string> = {};
  console.log(values);

  const shownRows = page.getByRole('table', { name: 'Orders' }).locator('tbody tr');
  expect(values).toEqual({
    Feed: 'orders',
    Filter: "stage eq 'In Transit'",
    Select: 'order,stage,plant',
    Status: 'Complete',
    Rows: String(await shownRows.count()),
  });
});
