import { expect, test } from '@fixtures';

// TODO 1: write holdsFor(check, ms): run `check` again and again until `ms` have passed

test('Order Status stays Open', async ({ page }) => {
  const status = page.locator('#order-status');

  // Part 1 — a stable order.
  await page.goto('/');
  await expect(status).toHaveText('Open');
  // TODO 2: hold "status is Open" for 5 s with holdsFor
  await expect(status).not.toHaveText('Blocked');

  // Part 2 — this order turns Blocked at second 3. The check below passes anyway: why?
  await page.goto('/?statusChangeMs=3000');
  await expect(status).toHaveText('Open');
  // TODO 3: expect holdsFor(..., 5_000) to be REJECTED here
  await expect(status).not.toHaveText('Blocked');
});
