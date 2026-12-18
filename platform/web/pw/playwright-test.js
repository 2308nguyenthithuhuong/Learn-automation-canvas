// What `import { test, expect } from '@playwright/test'` resolves to in the in-browser runner.
// This is the runner's own re-implementation of the Playwright Test API, not Playwright itself.
import { baseTest, currentRun } from './runtime.js';
import { APIRequestContext, TimeoutError } from './page.js';

const run = () => {
  const r = currentRun();
  if (!r) throw new Error('expect() can only be used while a test file runs');
  return r;
};

export const test = baseTest;
export const expect = new Proxy(function expect() {}, {
  apply: (_t, _this, args) => run().expect(...args),
  get: (_t, prop) => run().expect[prop],
});
export const defineConfig = (config, ...more) => Object.assign({}, config, ...more);
export const devices = {
  'Desktop Chrome': { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, userAgent: navigator.userAgent, browserName: 'chromium' },
  'Desktop Edge': { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, browserName: 'chromium' },
};
export const request = { newContext: async (options = {}) => new APIRequestContext(run(), options) };
export const errors = { TimeoutError };
export const chromium = { name: () => 'chromium', launch: async () => run().browser };
export default test;
