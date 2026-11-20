import { type Page, test as base, expect } from '@playwright/test';

// ---------- what a fixtures.ts would export ----------

type Problems = { consoleErrors: string[]; pageErrors: string[]; failedResponses: string[] };

/** Known noise. Every entry says what it is and why it is harmless. */
const IGNORED: RegExp[] = [
  // The analytics beacon has no backend in this app: it fails on every page load.
  /^analytics beacon unavailable$/,
  // TODO 1: the other known noise of the noisy page (see B6-08), one narrow regex + comment each.
];

// TODO 2: significant(entries) keeps only the entries no IGNORED regex matches.
function significant(entries: string[]): string[] {
  return entries;
}

// TODO 3: a fixture `problems` that listens to console errors, page errors and responses >= 400.
const test = base.extend<{ problems: Problems }>({
  problems: async ({ page }, use) => {
    const problems: Problems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    console.log(`listening on ${page.url()}`);
    await use(problems);
  },
});

// TODO 4: screenshot into test.info().outputPath(...) and attach it as `step-<step> — <name>`.
async function attachStepShot(page: Page, step: number, name: string): Promise<void> {
  console.log(`no evidence yet for step ${step} (${name}) on ${page.url()}`);
}

/** Wait until the page has finished its usual complaints (the failed request and its echo). */
async function settled(problems: Problems): Promise<void> {
  await expect.poll(() => problems.failedResponses.length).toBeGreaterThan(0);
  await expect.poll(() => problems.consoleErrors.some((e) => e.startsWith('Failed to load resource'))).toBe(true);
}

// ---------- the spec ----------

// TODO 5: both tests inside   test.describe('noisy page health', { tag: '@smoke' }, () => { ... });

test('a normal visit has no significant problems', async ({ page, problems }) => {
  // TODO 6: three steps:
  //   'Step 1 — open the noisy page'      goto('/') and wait for the heading 'Noisy page'
  //   'Step 2 — open the first order'     read the first row's order number, open it, check the panel,
  //                                       attachStepShot(page, 2, 'order opened'), RETURN the number
  //   'Step 3 — no significant problems'  await settled(problems), then significant(...) of all three
  //                                       lists must be empty
  await page.goto('/');
  await settled(problems);
});

test('a real error is not hidden by the noise list', async ({ page, problems }) => {
  // TODO 7: open '/?consoleError=true&pageError=true', wait for settled(problems) and for one page error,
  //   then significant(problems.consoleErrors) must equal ['Order total could not be computed: price is undefined']
  //   and significant(problems.pageErrors) must equal ['Unhandled crash: order cache is corrupted'].
  await page.goto('/');
});
