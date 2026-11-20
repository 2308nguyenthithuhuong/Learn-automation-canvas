import { expect, test } from '@fixtures';

/** Run `check` again and again for `ms`; the first failure is thrown at once. */
async function holdsFor(check: () => Promise<void>, ms: number): Promise<void> {
  const end = Date.now() + ms;
  do {
    await check();
    await new Promise((resolve) => setTimeout(resolve, 250));
  } while (Date.now() < end);
}

for (const stageDelayMs of [3_000, 6_000, 9_000]) {
  test(`the order is confirmed after ${stageDelayMs} ms`, async ({ page }) => {
    await page.goto(`/?stageDelayMs=${stageDelayMs}`);
    const link = page.getByRole('link', { name: 'Open order SO-10042' });
    const status = page.locator('#order-status');

    // The link swallows the first click: retry "click + URL changed".
    await expect(async () => {
      await link.click();
      await expect(page).toHaveURL(/view=order/, { timeout: 3_000 });
    }).toPass({ timeout: 20_000 });

    await page.locator('.skeleton').waitFor({ state: 'detached', timeout: 10_000 });
    await expect(page.locator('#order-key')).toHaveText('SO-10042');

    // Long enough for the slowest scenario, done as soon as it is true.
    await expect(page.locator('#active-stage')).toHaveText('Order Confirmed', { timeout: 15_000 });

    // The ETA cell is rebuilt now and then: a web-first assertion retries past "Recalculating…".
    await expect(page.locator('#eta')).toHaveText('2026-12-06');

    await holdsFor(async () => {
      expect(await status.innerText(), 'Order Status changed while it had to stay Open').toBe('Open');
    }, 3_000);
  });
}
