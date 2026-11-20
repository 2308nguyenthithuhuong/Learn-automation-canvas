import { ENVIRONMENT } from '@env';
import { automatedOn, expect, test } from '@fixtures';
import { openAuthenticatedApp, readAppConfig } from '@utils/app';

// Copied from another suite. TODO 1: declare the one environment of this platform instead.
automatedOn('staging', 'production');

test('the app reports the environment the spec is automated for', async ({ page }) => {
  await openAuthenticatedApp(page);

  // TODO 2: read the app config, log `app environment: <environment>`,
  //         and expect the environment to equal ENVIRONMENT
  console.log(`spec environment: ${ENVIRONMENT}`);
  expect(readAppConfig).toBeDefined();
});
