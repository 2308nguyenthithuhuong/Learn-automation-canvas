import { expect, test } from '@fixtures';

test('the panel shows the order under test', async ({ page }) => {
  await page.goto('/');
  const key = page.locator('.details-panel__header > span');
  const tabs = page.locator('span.detail-tabs-area__tabs--title');
  const plant = page.locator('tr:has(th:text-is("Plant")) td');

  await expect(key, 'the panel opened on another order than the one under test').toHaveText('SO-10042');
  await expect(tabs, 'the panel did not finish loading, or a tab was added or removed').toHaveCount(7);
  await expect(plant, 'the order is fulfilled from the wrong plant').toHaveText('A310');
});
