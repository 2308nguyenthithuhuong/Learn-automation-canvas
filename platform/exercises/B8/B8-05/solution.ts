import { expect, test } from '@fixtures';

test('log every failed response while the feed page loads', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failed: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      failed.push(`${response.status()} ${response.url()}`);
      console.log(`[http ${response.status()}] ${response.url()}`);
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.locator('.feed-http')).toHaveText(/HTTP snapshot: \d+ orders/, { timeout: 15_000 });

  await expect.poll(() => failed.length, { timeout: 15_000 }).toBe(2);
  for (const entry of failed) expect(entry).toMatch(/^500 \S+\/api\/broken$/);
  expect(consoleErrors).toContain('analytics beacon unavailable');
  await expect.poll(() => pageErrors, { timeout: 15_000 }).toContain('legend widget failed to render');
});
