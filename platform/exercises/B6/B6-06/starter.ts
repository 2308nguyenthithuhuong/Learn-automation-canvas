import { test as base, expect } from '@playwright/test';

type Problems = { consoleErrors: string[]; pageErrors: string[]; failedResponses: string[] };

const test = base.extend<{ problems: Problems }>({
  problems: async ({ page }, use) => {
    const problems: Problems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    // TODO 1: page.on('console', ...)   push message.text() when message.type() === 'error'
    // TODO 2: page.on('pageerror', ...) push error.message
    // TODO 3: page.on('response', ...)  push `${status} ${url}` when response.status() >= 400
    console.log(`listening on ${page.url()}`);
    await use(problems);
  },
});

test('the problems fixture hears everything the page complains about', async ({ page, problems }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
  await page.getByRole('button', { name: 'Trigger crash' }).click();

  await expect.poll(() => problems.consoleErrors).toContain('Order total could not be computed: price is undefined');
  await expect.poll(() => problems.pageErrors).toContain('Unhandled crash: order cache is corrupted');
  await expect.poll(() => problems.failedResponses.some((r) => r.startsWith('500 ') && r.endsWith('/api/broken'))).toBe(true);
  console.log(JSON.stringify(problems, null, 2));
});
