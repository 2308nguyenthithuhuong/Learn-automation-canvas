import { expect, test } from '@playwright/test';
import { index, run } from '@work';

test('run is the run id RUN7Q', () => {
  expect(run).toBe('RUN7Q');
});

test('index ends at 2', () => {
  expect(index).toBe(2);
});
