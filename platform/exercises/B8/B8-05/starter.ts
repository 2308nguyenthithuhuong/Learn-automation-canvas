import { expect, test } from '@fixtures';

test('log every failed response while the feed page loads', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failed: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  // TODO 1: page.on('response', ...) — for status() >= 400, push `${status} ${url}` to `failed`
  //         and console.log(`[http ${status}] ${url}`)
  // TODO 2: page.on('pageerror', ...) — push error.message to `pageErrors`

  await page.goto('/');
  await expect(page.locator('.feed-http')).toHaveText(/HTTP snapshot: \d+ orders/, { timeout: 15_000 });

  await expect.poll(() => failed.length, { timeout: 15_000 }).toBe(2);
  for (const entry of failed) expect(entry).toMatch(/^500 \S+\/api\/broken$/);
  expect(consoleErrors).toContain('analytics beacon unavailable');
  await expect.poll(() => pageErrors, { timeout: 15_000 }).toContain('legend widget failed to render');
});
