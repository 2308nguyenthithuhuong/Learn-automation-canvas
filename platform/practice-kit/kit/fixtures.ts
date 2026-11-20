import { type Page, test as base, expect } from '@playwright/test';
import { ENVIRONMENT } from './env';

/** Everything the page complained about while the test ran. */
export type PageProblems = {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
};

/**
 * Known noise: messages the app logs that say nothing about what a spec tests.
 * Every entry needs a comment saying what the noise is — an undocumented entry hides real bugs.
 */
const IGNORED_PROBLEMS: RegExp[] = [
  // The mock app's analytics beacon has no backend; it fails on every page load by design.
  /analytics beacon unavailable/,
];

/**
 * The `test` every practice spec imports (`import { test, expect } from '@fixtures'`).
 * It adds one fixture, `problems`, which listens to the page from the first moment.
 */
export const test = base.extend<{ problems: PageProblems }>({
  problems: async ({ page }, use) => {
    const problems: PageProblems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => problems.pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400) problems.failedResponses.push(`${res.status()} ${res.url()}`);
    });
    await use(problems);
  },
});

/** Drop the known noise, keep what matters. */
export function significant(entries: string[]): string[] {
  return entries.filter((entry) => !IGNORED_PROBLEMS.some((pattern) => pattern.test(entry)));
}

/** Declare which environments a spec is automated for; anywhere else the file fails up front. */
export function automatedOn(...environments: string[]): void {
  test.beforeAll(() => {
    if (!environments.includes(ENVIRONMENT)) {
      throw new Error(
        `This spec is automated for ${environments.join(' and ')} only, but E2E_ENV=${ENVIRONMENT}.`,
      );
    }
  });
}

/** Screenshot the page as evidence for one test-case step, named `step-<id> — <name>`. */
export async function attachStepShot(page: Page, step: number, name: string): Promise<void> {
  const info = test.info();
  const slug = name.toLowerCase().replace(/\W+/g, '-');
  const file = info.outputPath(`step-${step}-${slug}-${info.attachments.length + 1}.png`);
  await page.screenshot({ path: file });
  await info.attach(`step-${step} — ${name}`, { path: file, contentType: 'image/png' });
}

/** Run a cleanup without letting it hide the error that sent the test into `finally`. */
export async function restoreQuietly(restore: () => Promise<void>, what: string): Promise<void> {
  try {
    await restore();
  } catch (error) {
    console.warn(`[cleanup] ${what} was not restored — put it back by hand: ${String(error)}`);
  }
}

export { expect };
