import { expect, test } from '@fixtures';

test('click waits for the button to become enabled', async ({ page }) => {
  await page.goto('/');
  const load = page.getByRole('button', { name: 'Load details' });

  // The button is disabled for about 4 s. One second is not enough: run it and read the log.
  await load.click({ timeout: 1_000 });

  // TODO 1: turn the line above into an assertion that the 1 s click is rejected with a timeout

  // TODO 2: click again with the default timeout (it waits until the button is enabled)

  // TODO 3: expect #load-result to say "Details loaded"
});
