import { expect, test } from '@fixtures';

test('poll with intervals and a message', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#active-stage');
  const delivery = page.locator('#delivery-status');

  await expect
    .poll(async () => stage.innerText(), {
      message: 'Active Stage never reached Order Confirmed',
      intervals: [500, 1_000],
      timeout: 15_000,
    })
    .toBe('Order Confirmed');

  // An experiment: let a poll that can never succeed fail, and look at what it reports.
  let failure = '';
  try {
    await expect
      .poll(async () => delivery.innerText(), {
        message: 'Delivery Status never became Shipped',
        intervals: [500],
        timeout: 3_000,
      })
      .toBe('Shipped');
  } catch (error) {
    failure = (error as Error).message;
  }
  console.log(failure);
  expect(failure).toContain('Delivery Status never became Shipped');
  expect(failure).toContain('Awaiting carrier');
});
