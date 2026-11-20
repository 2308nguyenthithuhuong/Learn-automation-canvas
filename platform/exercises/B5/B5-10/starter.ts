import { expect, test } from '@fixtures';

// TODO 1: holdsFor(check, ms) — your helper from B5-09

for (const stageDelayMs of [3_000, 6_000, 9_000]) {
  test(`the order is confirmed after ${stageDelayMs} ms`, async ({ page }) => {
    await page.goto(`/?stageDelayMs=${stageDelayMs}`);
    const link = page.getByRole('link', { name: 'Open order SO-10042' });

    // TODO 2: open the order through the link (the first click is swallowed) with toPass
    await link.click();

    // TODO 3: wait for the skeleton to be detached, then the key is SO-10042

    // TODO 4: Active Stage becomes Order Confirmed (long enough for the 9 s scenario)

    // TODO 5: the flickering ETA shows 2026-12-06 (web-first)

    // TODO 6: Order Status holds "Open" for 3 s
    await expect(page.locator('#order-key')).toHaveText('SO-10042');
  });
}
