import { expect, test } from '@fixtures';

const REAL_ERROR = 'Order total could not be computed: price is undefined';
const CRASH = 'Unhandled crash: order cache is corrupted';

/** Known noise on the noisy page. Every entry says what it is and why it is harmless. */
const IGNORED: RegExp[] = [
  // The analytics beacon has no backend in this app: it fails on every page load.
  /^analytics beacon unavailable$/,
  // A benign layout warning the browser raises when a resize settles late; not an app error.
  /^ResizeObserver loop completed with undelivered notifications\.?$/,
  // The browser's own echo of a failed request. It carries no URL; failed requests are checked
  // (with their URL) in failedResponses instead.
  /^Failed to load resource: the server responded with a status of 500/,
  // GET /api/broken is a known endpoint that always answers 500 here. Only that URL is ignored.
  /^500 \S+\/api\/broken$/,
];

function significant(entries: string[]): string[] {
  return entries.filter((entry) => !IGNORED.some((pattern) => pattern.test(entry)));
}

test('only the real console error is left after filtering the noise', async ({ page, problems }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
  // Wait until the page has finished complaining: the failed request and its console echo.
  await expect.poll(() => problems.failedResponses.length).toBeGreaterThan(0);
  await expect.poll(() => problems.consoleErrors.some((e) => e.startsWith('Failed to load resource'))).toBe(true);

  console.log('all console errors:', problems.consoleErrors);
  expect(significant(problems.consoleErrors)).toEqual([REAL_ERROR]);
  expect(significant(problems.failedResponses)).toEqual([]);
});

test('an uncaught page error is never treated as noise', async ({ page, problems }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Trigger crash' }).click();
  await expect.poll(() => problems.pageErrors.length).toBeGreaterThan(0);
  expect(significant(problems.pageErrors)).toEqual([CRASH]);
});
