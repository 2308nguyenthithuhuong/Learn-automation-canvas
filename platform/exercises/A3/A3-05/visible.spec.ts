import { expect, test } from '@playwright/test';
import { appendRule, hasCodes, withDefaults, type Alert, type FilterRule } from '@work';

test('withDefaults overrides only what is given', () => {
  expect(withDefaults({ stage: 'In Transit' })).toEqual({ quantity: 10, plant: 'P100', stage: 'In Transit', prioritized: false });
});

test('appendRule returns a new list', () => {
  const base: FilterRule[] = [{ property: 'Stage', operator: 'Is', value: 'Created' }];
  const more = appendRule(base, { property: 'Plant', operator: 'Is', value: 'P100' });
  expect(more.length).toBe(2);
  expect(base.length).toBe(1);
});

test('hasCodes takes any number of codes', () => {
  const alerts: Alert[] = [
    { code: 'LATE', severity: 'High', message: 'Delivery is late' },
    { code: 'DUE-SOON', severity: 'Low', message: 'Due within 7 days' },
  ];
  expect(hasCodes(alerts, 'LATE')).toBe(true);
  expect(hasCodes(alerts, 'LATE', 'DUE-SOON')).toBe(true);
  expect(hasCodes(alerts, 'LATE', 'PEND-CONF')).toBe(false);
});
