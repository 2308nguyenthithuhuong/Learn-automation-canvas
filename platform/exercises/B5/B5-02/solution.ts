import { expect, test } from '@fixtures';

test('read the order once the skeleton is gone', async ({ page }) => {
  await page.goto('/');

  // The value cells exist (empty) while the skeleton shows: wait for the data first.
  await page.locator('.skeleton').waitFor({ state: 'detached', timeout: 10_000 });

  const key = await page.locator('#order-key').textContent();
  expect(key).toBe('SO-10042');
  const stage = await page.locator('#active-stage').textContent();
  expect(stage).toBe('Pending Confirmation');
});
