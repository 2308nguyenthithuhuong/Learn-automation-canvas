import { test, expect } from '@playwright/test';

test('open row 2 of the canvas grid by coordinates', async ({ page }) => {
  await test.step('open the app', async () => {
    await page.goto('/');
    await expect(page.locator('#grid')).toBeVisible();
  });
  await test.step('click the centre of row 2', async () => {
    const box = await page.locator('#grid').boundingBox();
    if (!box) throw new Error('canvas has no bounding box');
    await page.mouse.click(box.x + 60, box.y + 2 * 25 + 12);
  });
  await test.step('the DOM shows the selected bike', async () => {
    await expect(page.getByTestId('selected')).toHaveText('VB-0042');
  });
});
