import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { matches, nextRules, type FilterRule } from '@work';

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

const HEADER = `import { nextRules, matches, type FilterRule, type Operator, type RuleChange } from './work';`;
const PROBES: Probe[] = [
  { name: 'the three operators are allowed', code: `const ops: Operator[] = ['equals', 'contains', 'starts with'];`, error: false },
  { name: "'equal' is not an operator", code: `const op: Operator = 'equal';`, error: true },
  { name: 'any string is not an operator', code: `const s: string = 'x'; const op: Operator = s;`, error: true },
  { name: "'keep' and 'clear' are changes", code: `const a: RuleChange = 'keep'; const b: RuleChange = 'clear';`, error: false },
  { name: 'a list of rules is a change', code: `const c: RuleChange = [{ column: 'A', operator: 'equals', value: 'b' }];`, error: false },
  { name: "'kep' is not a change", code: `nextRules([], 'kep');`, error: true },
  { name: 'a rule with a wrong operator is refused', code: `matches({ column: 'A', operator: 'is', value: 'b' }, 'b');`, error: true },
  { name: 'nextRules always gives a list', code: `const r: FilterRule[] = nextRules([], 'keep');`, error: false },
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

const plant: FilterRule = { column: 'Plant', operator: 'starts with', value: '01' };
const country: FilterRule = { column: 'Country', operator: 'contains', value: 'land' };

test('nextRules on other data', () => {
  expect(nextRules([plant, country], 'keep')).toEqual([plant, country]);
  expect(nextRules([], 'keep')).toEqual([]);
  expect(nextRules([plant], 'clear')).toEqual([]);
  expect(nextRules([plant], [country, plant])).toEqual([country, plant]);
  expect(nextRules([plant], [])).toEqual([]);
});

test('matches on other data, case-sensitive', () => {
  expect(matches(plant, '0100')).toBe(true);
  expect(matches(plant, '1001')).toBe(false);
  expect(matches(country, 'Netherlands')).toBe(true);
  expect(matches(country, 'LAND')).toBe(false);
  expect(matches({ column: 'Status', operator: 'equals', value: 'Open' }, 'Open ')).toBe(false);
  expect(matches({ column: 'Status', operator: 'equals', value: 'Open' }, 'open')).toBe(false);
});
