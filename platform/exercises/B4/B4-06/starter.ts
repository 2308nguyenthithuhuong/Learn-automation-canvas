import { expect, test } from '@fixtures';

const EXPECTED_TABS = ['Details', 'Alerts', 'Comments', 'Changelog', 'Timeline', 'Linked Orders', 'Attachments'];

test('the tabs and the order key have the expected values', async ({ page }) => {
  await page.goto('/');
  const tabs = page.locator('span.detail-tabs-area__tabs--title');
  await expect(tabs).toHaveCount(7);
  const names = await tabs.allInnerTexts();

  // TODO 1: this fails even though the arrays look identical — read the log and fix it
  expect(names).toBe(EXPECTED_TABS);

  // TODO 2: names contains 'Linked Orders'

  // TODO 3: there are more than 5 tabs

  // TODO 4: the order key looks like SO- followed by 5 digits
});
