import { expect, test } from '@fixtures';

const RS = '\x1e';

test('read the $filter the page subscribes with', async ({ page }) => {
  const filters: string[] = [];

  page.on('websocket', (socket) => {
    socket.on('framesent', (frame) => {
      const text = String(frame.payload);
      // TODO 1: split `text` on RS, JSON.parse every non-empty part, keep target === 'Subscribe'
      // TODO 2: for each of message.arguments, push the $filter of argument.Query to `filters`
    });
  });

  await page.goto('/');
  await expect.poll(() => filters, { timeout: 15_000 }).toEqual(["stage eq 'In Transit'"]);

  await page.getByLabel('Stage').selectOption('Delivered');
  await expect.poll(() => filters.at(-1), { timeout: 15_000 }).toBe("stage eq 'Delivered'");
  expect(filters).toHaveLength(2);
});
