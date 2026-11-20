import { expect, test } from '@fixtures';

test('open the only row of a filtered grid', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  const subject = page.locator('.details-panel .details-panel__header > span');
  await expect(canvas).toBeVisible();

  // This aims at the CENTRE of the canvas.
  await canvas.dblclick();

  await expect(subject, 'the details panel should name the order that was opened').toHaveText('SO-10001');
});
