import { expect, test } from '@playwright/test';
import { linesOfMaterial, openQuantity, reportHeader, reportLines, totalOpen, type OrderLine } from '@work';

const lines: OrderLine[] = [
  { id: 'L-1', material: 'MAT-100', quantity: 10, confirmed: 4 },
  { id: 'L-2', material: 'MAT-200', quantity: 5 },
];

test('open quantities', () => {
  expect(openQuantity(lines[0])).toBe(6);
  expect(openQuantity(lines[1])).toBe(5);
  expect(totalOpen(lines)).toBe(11);
});

test('the report', () => {
  expect(reportHeader(lines.length)).toBe('Report for 0002 lines');
  expect(reportLines(lines)).toEqual(['L-1 / MAT-100: 6', 'L-2 / MAT-200: 5']);
  expect(linesOfMaterial(lines, 'MAT-200')).toEqual([lines[1]]);
});
