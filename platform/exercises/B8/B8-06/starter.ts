import { expect, test } from '@fixtures';

test('call the summary API with the page session token', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.feed-session')).toHaveText('Signed in as learner', { timeout: 15_000 });
  const status = page.getByRole('table', { name: 'Feed info' }).locator('tr', { has: page.locator('th', { hasText: 'Status' }) }).locator('td');
  await expect(status).toHaveText('Complete', { timeout: 15_000 });

  // TODO 1: read the token the page stored under 'mini-ops.token' in sessionStorage
  // TODO 2: send it as an `Authorization: Bearer <token>` header
  const response = await page.request.get('/api/feed/summary');
  expect(response.status()).toBe(200);
  const summary = await response.json();
  console.log(summary);

  await expect(page.locator('.feed-http')).toHaveText(/HTTP snapshot: \d+ orders/, { timeout: 15_000 });
  const snapshot = (await page.locator('.feed-http').textContent()) ?? '';
  const total = Number(/(\d+) orders/.exec(snapshot)?.[1]);
  expect(summary.total).toBe(total);
  const shownRows = page.getByRole('table', { name: 'Orders' }).locator('tbody tr');
  expect(summary.byStage['In Transit']).toBe(await shownRows.count());
});
