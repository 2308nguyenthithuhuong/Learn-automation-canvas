import path from 'node:path';
import { defineConfig } from '@playwright/test';

/**
 * The practice project. The platform's runner sets the RUN_* variables; run by hand it falls back
 * to sensible defaults, so `npx playwright test` from this folder also works.
 *
 * Deliberately close to a real enterprise suite: one worker, fixed viewport, a 1x scale factor
 * (canvas grids are clicked by coordinates), screenshots and traces kept on failure.
 */
const RUN_DIR = process.env.RUN_DIR ?? path.join(__dirname, 'runs', 'current');
const OUTPUT = process.env.RUN_OUTPUT ?? path.join(__dirname, 'test-results');
const overrides = JSON.parse(process.env.RUN_USE ?? '{}') as Record<string, unknown>;
// One stamp per `playwright test`, inherited by every worker: seeded order numbers stay stable across worker restarts.
process.env.E2E_RUN_STAMP ??= Date.now().toString(36).toUpperCase();

export default defineConfig({
  testDir: RUN_DIR,
  outputDir: path.join(OUTPUT, 'artifacts'),
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: Number(process.env.RUN_TIMEOUT ?? 30_000),
  // Shorter than a real suite on purpose: a beginner's wrong locator should fail in seconds, not minutes.
  expect: { timeout: 5_000 },
  reporter: [['list'], ['json', { outputFile: path.join(OUTPUT, 'report.json') }]],
  use: {
    baseURL: process.env.APP_URL ?? 'http://localhost:4401',
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    actionTimeout: 5_000,
    navigationTimeout: 15_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    headless: process.env.RUN_HEADED !== '1',
    launchOptions: process.env.RUN_SLOWMO ? { slowMo: Number(process.env.RUN_SLOWMO) } : {},
    ...overrides,
  },
});
