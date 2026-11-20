import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { codesWithLevel, describeAlert, WATCHED_ALERTS } from '@work';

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

const HEADER = `import { ALERT, codesWithLevel, describeAlert, type AlertCode, type AlertLevel } from './work';`;
const PROBES: Probe[] = [
  { name: 'every catalogue code is an AlertCode', code: `const all: AlertCode[] = ['LATE', 'PENDING', 'DUESOON', 'OVERDUE', 'NOSUPPLY'];`, error: false },
  { name: "'BOGUS99' is not an AlertCode", code: `describeAlert('BOGUS99');`, error: true },
  { name: 'a lower-case code is not an AlertCode', code: `const c: AlertCode = 'late';`, error: true },
  { name: 'the three levels are AlertLevels', code: `const all: AlertLevel[] = ['High', 'Medium', 'Low'];`, error: false },
  { name: "'Urgent' is not an AlertLevel", code: `codesWithLevel('Urgent');`, error: true },
  { name: 'ALERT keeps the literal level', code: `const l: 'High' = ALERT.LATE.level;`, error: false },
  { name: 'ALERT is readonly', code: `ALERT.LATE.text = 'changed';`, error: true },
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

test('describeAlert for every other code', () => {
  expect(describeAlert('LATE')).toBe('LATE (High): Order is blocked for delivery');
  expect(describeAlert('OVERDUE')).toBe('OVERDUE (Low): Order has no responsible');
  expect(describeAlert('NOSUPPLY')).toBe('NOSUPPLY (High): Order is not linked to a purchase order');
});

test('codesWithLevel for Medium and Low', () => {
  expect(codesWithLevel('Medium')).toEqual(['PENDING', 'DUESOON']);
  expect(codesWithLevel('Low')).toEqual(['OVERDUE']);
});

test('the watch list is the blocked-delivery and quantity alerts', () => {
  expect([...WATCHED_ALERTS].sort()).toEqual(['DUESOON', 'LATE']);
});
