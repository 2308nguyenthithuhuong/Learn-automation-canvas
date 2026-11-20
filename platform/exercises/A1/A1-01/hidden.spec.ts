import { expect, test } from '@playwright/test';
import { index, run } from '@work';

test('index is a number, not a string', () => {
  expect(typeof index).toBe('number');
  expect(index).toBe(2);
});

test('run is a string', () => {
  expect(typeof run).toBe('string');
  expect(run).toBe('RUN7Q');
});
