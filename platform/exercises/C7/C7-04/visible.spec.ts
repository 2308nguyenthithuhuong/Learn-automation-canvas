// The platform's fixed suite: evidence attached per test-case step as `step-<id> — <name>`.
import { expect, test } from '@playwright/test';

const evidence = (name: string) => test.info().attach(name, { body: `evidence: ${name}`, contentType: 'text/plain' });

test('9400: open the grid and the panel', { tag: ['@case:9400', '@steps:3,5'] }, async () => {
  await evidence('step-3 — grid opened');
  await evidence('step-5 — panel opened');
  await evidence('notes');
  await evidence('step-5 — alerts tab');
});

test('9400: the completion toast (fails on purpose)', { tag: ['@case:9400', '@steps:12'] }, async () => {
  await evidence('step-12 — toast shown');
  expect('The action has been validated', 'completion toast').toContain('has been applied');
});

test('9401: sign in, then read the role', { tag: ['@case:9401', '@steps:1,2'] }, async () => {
  await evidence('step-1 — signed in');
  // step 2 attaches nothing: the report must still list it, with no evidence.
});
