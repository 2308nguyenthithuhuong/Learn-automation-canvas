import { test as base, expect } from '@playwright/test';

type Problems = { consoleErrors: string[]; pageErrors: string[]; failedResponses: string[] };

const test = base.extend<{ problems: Problems }>({
  problems: async ({ page }, use) => {
    const problems: Problems = { consoleErrors: [], pageErrors: [], failedResponses: [] };
    // Registered before use(): the test body has not started, so not one message is missed.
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

test('the problems fixture hears everything the page complains about', async ({ page, problems }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Noisy page' })).toBeVisible();
  await page.getByRole('button', { name: 'Trigger crash' }).click();

  await expect.poll(() => problems.consoleErrors).toContain('Order total could not be computed: price is undefined');
  await expect.poll(() => problems.pageErrors).toContain('Unhandled crash: order cache is corrupted');
  await expect.poll(() => problems.failedResponses.some((r) => r.startsWith('500 ') && r.endsWith('/api/broken'))).toBe(true);
  console.log(JSON.stringify(problems, null, 2));
});
