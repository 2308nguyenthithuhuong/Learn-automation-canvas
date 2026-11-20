import { type Page, test as base, expect } from '@playwright/test';

// ---------- what a fixtures.ts would export ----------

type Problems = { consoleErrors: string[]; pageErrors: string[]; failedResponses: string[] };

/** Known noise. Every entry says what it is and why it is harmless. */
const IGNORED: RegExp[] = [
  // The analytics beacon has no backend in this app: it fails on every page load.
  /^analytics beacon unavailable$/,
  // A benign browser layout warning, not an application error.
  /^ResizeObserver loop completed with undelivered notifications\.?$/,
  // The browser's URL-less echo of a failed request; requests are checked by URL in failedResponses.
  /^Failed to load resource: the server responded with a status of 500/,
  // GET /api/broken always answers 500 here (a known endpoint). Only that URL is ignored.
  /^500 \S+\/api\/broken$/,
];

function significant(entries: string[]): string[] {
  return entries.filter((entry) => !IGNORED.some((pattern) => pattern.test(entry)));
}

const test = base.extend<{ problems: Problems }>({
  problems: async ({ page }, use) => {
    const problems: Problems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    page.on('console', (message) => {
      if (message.type() === 'error') problems.consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => problems.pageErrors.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) problems.failedResponses.push(`${response.status()} ${response.url()}`);
    });
    await use(problems);
  },
});

/** Screenshot evidence for one test-case step, named `step-<n> — <name>`. */
async function attachStepShot(page: Page, step: number, name: string): Promise<void> {
  const file = test.info().outputPath(`step-${step}-${name.replace(/\W+/g, '-')}.png`);
  await page.screenshot({ path: file });
  await test.info().attach(`step-${step} — ${name}`, { path: file, contentType: 'image/png' });
}

/** Wait until the page has finished its usual complaints (the failed request and its echo). */
async function settled(problems: Problems): Promise<void> {
  await expect.poll(() => problems.failedResponses.length).toBeGreaterThan(0);
  await expect.poll(() => problems.consoleErrors.some((e) => e.startsWith('Failed to load resource'))).toBe(true);
}

// ---------- the spec ----------

test.describe('noisy page health', { tag: '@smoke' }, () => {
  test('a normal visit has no significant problems', async ({ page, problems }) => {
    await test.step('Step 1 — open the noisy page', async () => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
    });

    const order = await test.step('Step 2 — open the first order', async () => {
      const firstRow = page.locator('#noisy-orders tbody tr').first();
      const number = (await firstRow.locator('td').first().innerText()).trim();
      await firstRow.getByRole('button', { name: 'Open' }).click();
      await expect(page.locator('#order-panel .details-panel__header > span')).toHaveText(number);
      await attachStepShot(page, 2, 'order opened');
      return number;
    });

    await test.step('Step 3 — no significant problems', async () => {
      await settled(problems);
      console.log(`opened ${order}; all console errors:`, problems.consoleErrors);
      expect(significant(problems.consoleErrors)).toEqual([]);
      expect(significant(problems.pageErrors)).toEqual([]);
      expect(significant(problems.failedResponses)).toEqual([]);
    });
  });

  test('a real error is not hidden by the noise list', async ({ page, problems }) => {
    await test.step('Step 1 — open the page with a real error and a crash', async () => {
      await page.goto('/?consoleError=true&pageError=true');
      await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
    });

    await test.step('Step 2 — only the real problems are left', async () => {
      await settled(problems);
      await expect.poll(() => problems.pageErrors.length).toBeGreaterThan(0);
      expect(significant(problems.consoleErrors)).toEqual(['Order total could not be computed: price is undefined']);
      expect(significant(problems.pageErrors)).toEqual(['Unhandled crash: order cache is corrupted']);
    });
  });
});
