import { expect, test } from '@fixtures';

const RS = '\x1e';

test('read the feed rows from the websocket', async ({ page }) => {
  const orders: string[] = [];
  let completed = false;

  // Listen first: the page opens its socket while page.goto is still running.
  page.on('websocket', (socket) => {
    socket.on('framereceived', (frame) => {
      for (const part of String(frame.payload).split(RS)) {
        if (!part.trim()) continue;
        const message = JSON.parse(part);
        if (message.type === 1 && message.target === 'Rows') orders.push(message.item.document.Attributes.order.Value);
        if (message.type === 3) completed = true;
      }
    });
  });

  await page.goto('/');

  await expect.poll(() => completed, { timeout: 10_000 }).toBe(true);
  const status = page.getByRole('table', { name: 'Feed info' }).locator('tr', { has: page.locator('th', { hasText: 'Status' }) }).locator('td');
  await expect(status).toHaveText('Complete');
  const shown = await page.getByRole('table', { name: 'Orders' }).locator('tbody tr td:first-child').allTextContents();
  expect([...orders].sort()).toEqual([...shown].sort());
});
