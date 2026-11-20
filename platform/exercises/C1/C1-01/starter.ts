import { expect, test } from '@playwright/test';
import { openAuthenticatedApp } from '@utils/app';

// TODO 1: import test / expect (and significant) from '@fixtures' instead of '@playwright/test'

test('the Ops app boots without console errors', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  await expect(page.locator('app-main-navigation')).toBeVisible();

  // TODO 2: the app logs one known noise message on every load — filter it with significant(...)
  expect(problems.consoleErrors, 'the page logged console errors').toEqual([]);
});
