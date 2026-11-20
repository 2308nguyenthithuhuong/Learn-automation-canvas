import { expect, significant, test } from '@fixtures';
import { openAuthenticatedApp } from '@utils/app';

test('the Ops app boots without console errors', async ({ page, problems }) => {
  await openAuthenticatedApp(page);
  await expect(page.locator('app-main-navigation')).toBeVisible();

  // The analytics beacon error is known noise; significant() drops it and keeps everything else.
  expect(significant(problems.consoleErrors), 'the page logged console errors').toEqual([]);
});
