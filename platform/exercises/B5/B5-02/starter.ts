import { expect, test } from '@fixtures';

test('read the order once the skeleton is gone', async ({ page }) => {
  await page.goto('/');

  // TODO: wait until .skeleton is detached BEFORE reading the values

  const key = await page.locator('#order-key').textContent();
  expect(key).toBe('SO-10042');
  const stage = await page.locator('#active-stage').textContent();
  expect(stage).toBe('Pending Confirmation');
});
