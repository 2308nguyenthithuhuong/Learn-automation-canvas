import { ENVIRONMENT } from '@env';
import { automatedOn, expect, test } from '@fixtures';
import { openAuthenticatedApp, readAppConfig } from '@utils/app';

automatedOn('practice-test');

test('the app reports the environment the spec is automated for', async ({ page }) => {
  await openAuthenticatedApp(page);

  const config = await readAppConfig(page);
  console.log(`app environment: ${config.environment}`);
  expect(config.environment, 'the app runs in a different environment than the spec targets').toBe(ENVIRONMENT);
});
