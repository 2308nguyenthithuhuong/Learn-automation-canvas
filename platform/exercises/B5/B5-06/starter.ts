import { expect, test } from '@fixtures';

test('poll with intervals and a message', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('#active-stage');
  const delivery = page.locator('#delivery-status');

  // TODO 1: give this poll a timeout (the stage changes after ~6 s), intervals and a message
  await expect.poll(async () => stage.innerText()).toBe('Order Confirmed');

  // TODO 2: poll #delivery-status for 'Shipped' (it never gets there) with
  //   message 'Delivery Status never became Shipped', intervals [500], timeout 3_000;
  //   catch the error and console.log its message
  let failure = '';

  // TODO 3: expect the failure text to contain your message and the last value 'Awaiting carrier'
  console.log(failure);
});
