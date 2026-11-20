import { expect, test } from '@fixtures';
import { CANVAS_ROW_HEIGHT } from '@utils/grid';

test('verify through the DOM which row a canvas click opened', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('.canvas-sheet canvas');
  const subject = page.locator('.details-panel .details-panel__header > span');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');

  await page.mouse.dblclick(box.x + 120, box.y + 15 + 1 * CANVAS_ROW_HEIGHT);

  await expect
    .poll(async () => ((await subject.textContent()) ?? '').trim(), {
      message: 'the details panel never named a row',
      timeout: 5_000,
    })
    .toMatch(/^(?!please select|loading)./i);

  const order = ((await subject.textContent()) ?? '').trim();
  console.log(`opened ${order}`);
  expect(order, 'the panel should name an order').toMatch(/^SO-\d{5}$/);
});
