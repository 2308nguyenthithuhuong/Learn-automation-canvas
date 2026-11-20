import { ENVIRONMENT } from '@env';
import { expect, test } from '@fixtures';

// Keep a trace for every test of this file, passed or failed.
test.use({ trace: 'on' });

test('the daily report finishes', async ({ page }) => {
  // The report takes about 9 seconds: more than this project's per-test limit.
  test.setTimeout(30_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run report' }).click();
  await expect(page.locator('#report-status')).toHaveText('Report ready', { timeout: 20_000 });
});

test('the dev-only order is listed', async ({ page }) => {
  test.skip(ENVIRONMENT !== 'practice-dev', 'SO-29999 only exists on practice-dev');
  await page.goto('/');
  await expect(page.getByRole('cell', { name: 'SO-29999' })).toBeVisible();
});
