import { expect, test } from '@fixtures';

const EXPECTED_TABS = ['Details', 'Alerts', 'Comments', 'Changelog', 'Timeline', 'Linked Orders', 'Attachments'];

test('the tabs and the order key have the expected values', async ({ page }) => {
  await page.goto('/');
  const tabs = page.locator('span.detail-tabs-area__tabs--title');
  await expect(tabs).toHaveCount(7);
  const names = await tabs.allInnerTexts();

  // Two arrays are two objects: compare their content, not their identity.
  expect(names).toEqual(EXPECTED_TABS);
  expect(names).toContain('Linked Orders');
  expect(names.length).toBeGreaterThan(5);

  const key = await page.locator('.details-panel__header > span').innerText();
  expect(key).toMatch(/^SO-\d{5}$/);
});
