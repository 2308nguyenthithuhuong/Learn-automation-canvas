import { test, expect } from '@playwright/test';

test('a learner mistake: wrong row', async ({ page }) => {
  await page.goto('/');
  const box = (await page.locator('#grid').boundingBox())!;
  await page.mouse.click(box.x + 60, box.y + 12); // row 0, but the test expects row 2
  await expect(page.getByTestId('selected')).toHaveText('VB-0042');
});
