import { ENVIRONMENT } from '@env';
import { expect, test } from '@fixtures';

// TODO 1: keep a trace for every test of this file:   test.use({ trace: ... });

test('the daily report finishes', async ({ page }) => {
  // TODO 2: the report takes about 9 seconds, more than this project's per-test limit.
  //         Give THIS test 30 seconds with test.setTimeout(...).
  await page.goto('/');
  await page.getByRole('button', { name: 'Run report' }).click();
  await expect(page.locator('#report-status')).toHaveText('Report ready', { timeout: 20_000 });
});

test('the dev-only order is listed', async ({ page }) => {
  // TODO 3: SO-29999 only exists on 'practice-dev'. Skip this test elsewhere:
  //         test.skip(ENVIRONMENT !== 'practice-dev', 'a reason');
  console.log(`running on ${ENVIRONMENT}`);
  await page.goto('/');
  await expect(page.getByRole('cell', { name: 'SO-29999' })).toBeVisible();
});
