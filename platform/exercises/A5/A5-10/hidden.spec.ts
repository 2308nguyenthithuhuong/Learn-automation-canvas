import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { expectAlert, expectNoAlert, type RowAlert } from '@work';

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
    const text = d.code === 2578 ? 'this line should be refused by TypeScript, but it compiles' : ts.flattenDiagnosticMessageText(d.messageText, ' ');
    problems.set(name, [problems.get(name), text].filter(Boolean).join(' | '));
  }
  return problems;
}

const HEADER = `import { ALERT, expectAlert, expectNoAlert, type AlertCode, type AlertLevel, type RowAlert } from './work';`;
const PROBES: Probe[] = [
  { name: 'all catalogue codes are AlertCodes', code: `const c: AlertCode[] = ['LATE', 'PENDING', 'DUESOON', 'OVERDUE', 'NOSUPPLY'];`, error: false },
  { name: 'expectAlert refuses an unknown code', code: `expectAlert([], 'BOGUS99', 'SO-1');`, error: true },
  { name: 'expectNoAlert refuses an unknown code', code: `expectNoAlert([], 'SOR4', 'SO-1');`, error: true },
  { name: 'AlertLevel is the three levels', code: `const l: AlertLevel[] = ['High', 'Medium', 'Low'];`, error: false },
  { name: "'Critical' is not an AlertLevel", code: `const l: AlertLevel = 'Critical';`, error: true },
  { name: 'ALERT is readonly', code: `ALERT.PENDING.level = 'Low';`, error: true },
  { name: 'a RowAlert takes any UI text', code: `const a: RowAlert = { code: 'X1', level: 'Weird', message: 'anything' };`, error: false },
  { name: 'a RowAlert needs a message', code: `const a: RowAlert = { code: 'LATE', level: 'High' };`, error: true },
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

const blocked: RowAlert = { code: 'LATE', level: 'High', message: 'Order is blocked for delivery' };
const quantity: RowAlert = { code: 'DUESOON', level: 'Medium', message: 'Quantity differs from the confirmation' };
const unlinked: RowAlert = { code: 'NOSUPPLY', level: 'High', message: 'Order is not linked to a purchase order' };

test('case 1: the right alert passes', () => {
  expect(() => expectAlert([unlinked], 'NOSUPPLY', 'PO-4410')).not.toThrow();
});

test('case 2: a missing alert names the order, the code, and what is there', () => {
  expect(() => expectAlert([blocked, quantity], 'PENDING', 'SO-2207')).toThrow(/SO-2207.*PENDING.*missing/);
  expect(() => expectAlert([blocked, quantity], 'PENDING', 'SO-2207')).toThrow(/LATE.*DUESOON|DUESOON.*LATE/);
});

test('case 3: a wrong level names the order, the code and "level"', () => {
  expect(() => expectAlert([{ ...blocked, level: 'Medium' }], 'LATE', 'SO-3150')).toThrow(/SO-3150.*LATE.*level/);
});

test('case 4: a wrong wording names the order, the code and "wording"', () => {
  expect(() => expectAlert([{ ...quantity, message: 'Quantity differs from confirmation' }], 'DUESOON', 'SO-8001')).toThrow(/SO-8001.*DUESOON.*wording/);
});

test('case 5: surrounding spaces in the wording are fine', () => {
  expect(() => expectAlert([{ ...quantity, message: '  Quantity differs from the confirmation ' }], 'DUESOON', 'SO-8002')).not.toThrow();
});

test('case 6: several alerts at once, each one checked', () => {
  const all = [quantity, blocked, unlinked, { code: 'OVERDUE', level: 'Low', message: 'Order has no responsible' }];
  expect(() => {
    expectAlert(all, 'LATE', 'SO-6000');
    expectAlert(all, 'DUESOON', 'SO-6000');
    expectAlert(all, 'OVERDUE', 'SO-6000');
    expectNoAlert(all, 'PENDING', 'SO-6000');
  }).not.toThrow();
});

test('case 7: an empty list', () => {
  expect(() => expectAlert([], 'OVERDUE', 'SO-7007')).toThrow(/SO-7007.*OVERDUE.*missing/);
  expect(() => expectNoAlert([], 'OVERDUE', 'SO-7007')).not.toThrow();
});

test('case 8: expectNoAlert fails when the alert is there', () => {
  expect(() => expectNoAlert([blocked, unlinked], 'NOSUPPLY', 'SO-9090')).toThrow(/SO-9090.*NOSUPPLY.*should not/);
});
