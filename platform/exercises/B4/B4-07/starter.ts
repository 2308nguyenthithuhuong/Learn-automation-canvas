import { expect, test } from '@fixtures';

test('the panel shows the order under test', async ({ page }) => {
  await page.goto('/');
  const key = page.locator('.details-panel__header > span');
  const tabs = page.locator('span.detail-tabs-area__tabs--title');
  const plant = page.locator('tr:has(th:text-is("Plant")) td');

  // TODO: give each assertion a message that says what is broken when it fails
  await expect(key).toHaveText('SO-10042');
  await expect(tabs).toHaveCount(7);
  await expect(plant).toHaveText('A310');
});
