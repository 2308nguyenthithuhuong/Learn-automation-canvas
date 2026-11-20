import { expect, test } from '@fixtures';

test('the order carries alert LATE01', async ({ page }) => {
  await page.goto('/');
  await page.locator('span.detail-tabs-area__tabs--title', { hasText: /^Alerts$/ }).click();
  const cards = page.locator('.alert-card');
  const late = cards.filter({ hasText: 'LATE01' });

  // "Fails randomly" on a colleague's machine. Here it fails every time: read the log.
  expect(await late.isVisible()).toBe(true);
  expect(await cards.count()).toBe(2);
});
