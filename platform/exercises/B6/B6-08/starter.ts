import { expect, test } from '@fixtures';

const REAL_ERROR = 'Order total could not be computed: price is undefined';
const CRASH = 'Unhandled crash: order cache is corrupted';

/** Known noise on the noisy page. Every entry says what it is and why it is harmless. */
const IGNORED: RegExp[] = [
  // The analytics beacon has no backend in this app: it fails on every page load.
  /^analytics beacon unavailable$/,
  // TODO: run once, read "all console errors" in the output, and add one regex (with a comment
  //       saying why it is harmless) for each OTHER known-noise entry. Keep every regex narrow:
  //       REAL_ERROR and CRASH must survive the filter.
];

// TODO: write significant(entries: string[]): string[] — keep only the entries no IGNORED regex matches.
function significant(entries: string[]): string[] {
  return entries;
}

test('only the real console error is left after filtering the noise', async ({ page, problems }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
  // Wait until the page has finished complaining: the failed request and its console echo.
  await expect.poll(() => problems.failedResponses.length).toBeGreaterThan(0);
  await expect.poll(() => problems.consoleErrors.some((e) => e.startsWith('Failed to load resource'))).toBe(true);

  console.log('all console errors:', problems.consoleErrors);
  console.log('ignore list size:', IGNORED.length);
  expect(significant(problems.consoleErrors)).toEqual([REAL_ERROR]);
  expect(significant(problems.failedResponses)).toEqual([]);
});

test('an uncaught page error is never treated as noise', async ({ page, problems }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Trigger crash' }).click();
  await expect.poll(() => problems.pageErrors.length).toBeGreaterThan(0);
  expect(significant(problems.pageErrors)).toEqual([CRASH]);
});
