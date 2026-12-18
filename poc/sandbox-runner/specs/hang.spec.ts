import { test } from '@playwright/test';

test('waits far longer than the test timeout', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(600_000);
});
