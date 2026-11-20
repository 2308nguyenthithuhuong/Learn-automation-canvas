import { expect, test } from '@fixtures';

const RS = '\x1e';

test('read the $filter the page subscribes with', async ({ page }) => {
  const filters: string[] = [];

  page.on('websocket', (socket) => {
    socket.on('framesent', (frame) => {
      const text = String(frame.payload);
      for (const part of text.split(RS)) {
        if (!part.trim()) continue;
        const message = JSON.parse(part);
        if (message.target !== 'Subscribe') continue;
        for (const argument of message.arguments ?? []) {
          const query = String(argument.Query ?? '');
          const params = new URLSearchParams(query.split('?')[1] ?? '');
          filters.push(params.get('$filter') ?? '');
        }
      }
    });
  });

  await page.goto('/');
  await expect.poll(() => filters, { timeout: 15_000 }).toEqual(["stage eq 'In Transit'"]);

  await page.getByLabel('Stage').selectOption('Delivered');
  await expect.poll(() => filters.at(-1), { timeout: 15_000 }).toBe("stage eq 'Delivered'");
  expect(filters).toHaveLength(2);
});
