import { expect, test } from '@playwright/test';
import { normalizeLabel, normalizeLabels, orderNumbers } from '@work';

test('normalizeLabel cleans one label', () => {
  expect(normalizeLabel('  Order\n   Number ')).toBe('Order Number');
});

test('normalizeLabels cleans every label', () => {
  expect(normalizeLabels([' Stage ', 'Planned   Delivery Date', 'Plant'])).toEqual(['Stage', 'Planned Delivery Date', 'Plant']);
});

test('orderNumbers takes one column', () => {
  expect(
    orderNumbers([
      { orderNumber: 'RUN7Q1SOTST', stage: 'Created' },
      { orderNumber: 'RUN7Q2SOTST', stage: 'In Transit' },
    ]),
  ).toEqual(['RUN7Q1SOTST', 'RUN7Q2SOTST']);
});
