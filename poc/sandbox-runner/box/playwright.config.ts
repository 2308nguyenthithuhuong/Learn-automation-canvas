import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  outputDir: './out/artifacts',
  workers: 1,
  retries: 0,
  timeout: Number(process.env.TEST_TIMEOUT ?? 20_000),
  expect: { timeout: 5_000 },
  reporter: [['./stream-reporter.mjs'], ['json', { outputFile: './out/report.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1280, height: 720 },
    screenshot: 'on',
    video: (process.env.VIDEO as 'on' | 'off') ?? 'off',
    trace: 'off',
  },
});
