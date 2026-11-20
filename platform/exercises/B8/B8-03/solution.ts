import { expect, test } from '@fixtures';

test('read the feed info table in one call', async ({ page }) => {
  await page.goto('/');
  const info = page.getByRole('table', { name: 'Feed info' });
  const status = info.locator('tr', { has: page.locator('th', { hasText: 'Status' }) }).locator('td');
  await expect(status).toHaveText('Complete', { timeout: 15_000 });

  const values: Record<string, string> = await info.locator('tr').evaluateAll((rows) =>
    Object.fromEntries(
      rows.map((row) => [row.querySelector('th')?.textContent?.trim() ?? '', row.querySelector('td')?.textContent?.trim() ?? '']),
    ),
  );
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
