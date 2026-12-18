import { test } from '@playwright/test';

test('a synchronous infinite loop', async () => {
  // eslint-disable-next-line no-constant-condition
  while (true) { /* never yields to the event loop */ }
});
