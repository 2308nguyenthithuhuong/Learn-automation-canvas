import { expect, test } from '@fixtures';

test('the order carries alert LATE01', async ({ page }) => {
  await page.goto('/');
  await page.locator('span.detail-tabs-area__tabs--title', { hasText: /^Alerts$/ }).click();
  const cards = page.locator('.alert-card');
  const late = cards.filter({ hasText: 'LATE01' });

  // Web-first: ask the page again and again until the alerts have loaded.
  await expect(late).toBeVisible();
  await expect(cards).toHaveCount(2);
});
