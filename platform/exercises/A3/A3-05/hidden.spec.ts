import { expect, test } from '@playwright/test';
import { appendRule, DEFAULTS, hasCodes, withDefaults, type Alert, type FilterRule } from '@work';

const PRISTINE = { quantity: 10, plant: 'P100', stage: 'Created', prioritized: false };

test('withDefaults with empty, several and falsy overrides', () => {
  expect(withDefaults({})).toEqual(PRISTINE);
  expect(withDefaults({})).not.toBe(DEFAULTS);
  expect(withDefaults({ quantity: 0, prioritized: true })).toEqual({ ...PRISTINE, quantity: 0, prioritized: true });
  expect(withDefaults({ plant: 'P300', stage: 'On Stock', quantity: 75 })).toEqual({ quantity: 75, plant: 'P300', stage: 'On Stock', prioritized: false });
  expect(DEFAULTS).toEqual(PRISTINE);
});

test('appendRule never touches the original list', () => {
  const base: FilterRule[] = [];
  const one = appendRule(base, { property: 'Country', operator: 'Is', value: 'NL' });
  const two = appendRule(one, { property: 'Owner', operator: 'Is', value: 'qa' });
  expect(base).toEqual([]);
  expect(one.map((r) => r.value)).toEqual(['NL']);
  expect(two.map((r) => r.value)).toEqual(['NL', 'qa']);
  expect(two).not.toBe(one);
});

test('hasCodes with zero, one and three codes', () => {
  const alerts: Alert[] = [
    { code: 'PEND-CONF', severity: 'Medium', message: 'Not confirmed' },
    { code: 'NO-ETA', severity: 'Medium', message: 'No arrival date' },
    { code: 'QTY-SHORT', severity: 'High', message: 'Short' },
  ];
  expect(hasCodes(alerts)).toBe(true);
  expect(hasCodes(alerts, 'NO-ETA')).toBe(true);
  expect(hasCodes(alerts, 'QTY-SHORT', 'PEND-CONF', 'NO-ETA')).toBe(true);
  expect(hasCodes(alerts, 'QTY-SHORT', 'PEND-OVERDUE', 'NO-ETA')).toBe(false);
  expect(hasCodes([], 'LATE')).toBe(false);
});
