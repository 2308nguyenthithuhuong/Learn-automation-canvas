import { expect, test } from '@fixtures';

/** Run `check` again and again for `ms`; the first failure is thrown at once. */
async function holdsFor(check: () => Promise<void>, ms: number): Promise<void> {
  const end = Date.now() + ms;
  do {
    await check();
    // The sampling rhythm between two checks, not a wait for the app.
    await new Promise((resolve) => setTimeout(resolve, 250));
  } while (Date.now() < end);
}

test('Order Status stays Open', async ({ page }) => {
  const status = page.locator('#order-status');
  const stillOpen = async () => {
    expect(await status.innerText(), 'Order Status changed while it had to stay Open').toBe('Open');
  };

  // Part 1 — a stable order: the status holds for the whole 5 s.
  await page.goto('/');
  await expect(status).toHaveText('Open');
  await holdsFor(stillOpen, 5_000);

  // Part 2 — the status turns Blocked at second 3: holdsFor must catch it.
  await page.goto('/?statusChangeMs=3000');
  await expect(status).toHaveText('Open');
  await expect(holdsFor(stillOpen, 5_000)).rejects.toThrow(/Order Status changed/);
});
