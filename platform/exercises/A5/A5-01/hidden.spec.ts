import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { exactTitle, openOrders, orderSuffix, salesOrderNumber, totalQuantity } from '@work';

type Probe = { name: string; code: string; error: boolean };

/**
 * Type-check snippets against work.ts with the TypeScript compiler. A snippet with `error: true`
 * must NOT compile. Returns what went wrong per snippet name ('imports' = the import line itself).
 */
function typeProbes(header: string, probes: Probe[]): Map<string, string> {
  const lines = header.split('\n');
  const owner: (string | undefined)[] = lines.map(() => undefined);
  for (const p of probes) {
    if (p.error) { lines.push('// @ts-expect-error'); owner.push(p.name); }
    lines.push(`{ ${p.code} }`);
    owner.push(p.name);
  }
  const file = path.join(__dirname, 'types.probe.ts');
  fs.writeFileSync(file, lines.join('\n'));
  const { config } = ts.readConfigFile(path.join(__dirname, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, __dirname);
  const program = ts.createProgram([file], { ...options, noEmit: true, types: [] });
  const problems = new Map<string, string>();
  for (const d of ts.getPreEmitDiagnostics(program)) {
    if (!d.file || path.resolve(d.file.fileName) !== path.resolve(file) || d.start === undefined) continue;
    const name = owner[d.file.getLineAndCharacterOfPosition(d.start).line] ?? 'imports';
    const text = d.code === 2578 ? 'this call should be refused by TypeScript, but it compiles' : ts.flattenDiagnosticMessageText(d.messageText, ' ');
    problems.set(name, [problems.get(name), text].filter(Boolean).join(' | '));
  }
  return problems;
}

const HEADER = `import { exactTitle, openOrders, orderSuffix, salesOrderNumber, totalQuantity, type Order } from './work';`;
const PROBES: Probe[] = [
  { name: 'salesOrderNumber returns a string', code: `const s: string = salesOrderNumber('RUN', 1);`, error: false },
  { name: 'salesOrderNumber refuses a string index', code: `salesOrderNumber('RUN', '1');`, error: true },
  { name: 'salesOrderNumber refuses a number run', code: `salesOrderNumber(7, 1);`, error: true },
  { name: 'orderSuffix result is not a number', code: `const n: number = orderSuffix('sales');`, error: true },
  { name: 'totalQuantity returns a number', code: `const n: number = totalQuantity([{ quantity: 1 }]);`, error: false },
  { name: 'totalQuantity refuses text quantities', code: `totalQuantity([{ quantity: '2' }]);`, error: true },
  { name: 'totalQuantity refuses a single item', code: `totalQuantity({ quantity: 2 });`, error: true },
  { name: 'openOrders keeps the Order type', code: `const o: Order[] = openOrders([{ id: 'SO-1', status: 'Open', quantity: 1 }]); const id: string = o[0].id;`, error: false },
  { name: 'openOrders refuses a list of ids', code: `openOrders(['SO-1']);`, error: true },
  { name: 'exactTitle returns a RegExp', code: `const r: RegExp = exactTitle('Sales Orders');`, error: false },
  { name: 'exactTitle refuses a number', code: `exactTitle(42);`, error: true },
];

let problems = new Map<string, string>();
test.beforeAll(() => {
  problems = typeProbes(HEADER, PROBES);
});

for (const probe of PROBES) {
  test(`types: ${probe.name}`, () => {
    expect(problems.get('imports'), 'importing from work.ts failed').toBeUndefined();
    expect(problems.get(probe.name), probe.code).toBeUndefined();
  });
}

test('values on other data', () => {
  expect(salesOrderNumber('QA2026', 30)).toBe('QA202630SOTST');
  expect(orderSuffix('sales')).toBe('SO');
  expect(orderSuffix('transfer')).toBe('XX');
  expect(totalQuantity([])).toBe(0);
  expect(totalQuantity([{ quantity: 10 }, { quantity: 0 }, { quantity: 32 }])).toBe(42);
  expect(openOrders([{ id: 'A', status: 'Open', quantity: 1 }, { id: 'B', status: 'Open', quantity: 2 }]).map((o) => o.id)).toEqual(['A', 'B']);
  expect(exactTitle('Sales Orders').test('Sales Orders Archive')).toBe(false);
  expect(exactTitle('Qty (pcs)').test('Qty (pcs)')).toBe(true);
});
