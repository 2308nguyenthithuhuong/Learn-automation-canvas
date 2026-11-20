import { expect, test } from '@fixtures';

/** The feed's record separator: every message on the wire ends with it. */
const RS = '\x1e';

test('collect the feed rows from the websocket frames', async ({ page }) => {
  const orders: string[] = [];
  let completed = false;
  let keepalives = 0;

  page.on('websocket', (socket) => {
    socket.on('framereceived', (frame) => {
      const text = String(frame.payload);
      for (const part of text.split(RS)) {
        if (!part.trim()) continue;
        const message = JSON.parse(part);
        if (message.type === 1 && message.target === 'Rows') orders.push(message.item.document.Attributes.order.Value);
        else if (message.type === 3) completed = true;
        else if (message.type === 6) keepalives += 1;
      }
    });
  });

  await page.goto('/');
  await expect.poll(() => completed, { timeout: 15_000 }).toBe(true);
  await expect.poll(() => keepalives, { timeout: 15_000 }).toBeGreaterThan(0);

  const status = page.getByRole('table', { name: 'Feed info' }).locator('tr', { has: page.locator('th', { hasText: 'Status' }) }).locator('td');
  await expect(status).toHaveText('Complete');
  const shown = await page.getByRole('table', { name: 'Orders' }).locator('tbody tr td:first-child').allTextContents();
  console.log(`rows from the feed: ${orders.join(', ')}`);
  expect(orders.length).toBeGreaterThan(0);
  expect([...orders].sort()).toEqual([...shown].sort());
});
