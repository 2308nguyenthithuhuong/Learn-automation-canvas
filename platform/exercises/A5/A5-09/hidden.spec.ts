import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import ts from 'typescript';
import { isFailure, quickApi, statusOf } from '@work';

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

const HEADER = [
  `import type { OrderStatus } from './work';`,
  `import type { OrderStatus as KitOrderStatus } from '@utils/sandbox';`,
  `declare const mine: OrderStatus;`,
  `declare const kit: KitOrderStatus;`,
].join('\n');
const PROBES: Probe[] = [
  { name: "work's OrderStatus fits the original", code: `const k: KitOrderStatus = mine;`, error: false },
  { name: "the original fits work's OrderStatus", code: `const m: OrderStatus = kit;`, error: false },
  { name: "'Closed' is no status any more", code: `const m: OrderStatus = 'Closed';`, error: true },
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

test('isFailure: API errors yes, other errors no', async () => {
  const api = quickApi({ failTimes: 1, failWith: 503 });
  const apiError = await api.fetchOrder('SO-1002').catch((e: unknown) => e);
  expect(isFailure(apiError)).toBe(true);
  const notFound = await api.fetchOrder('SO-0000').catch((e: unknown) => e);
  expect(isFailure(notFound)).toBe(true);
  expect(isFailure(new Error('HTTP 500 Internal Server Error'))).toBe(false);
  expect(isFailure(new TypeError('x is undefined'))).toBe(false);
  expect(isFailure('HTTP 500')).toBe(false);
});

test('quickApi is fast but keeps the options it is given', async () => {
  const started = Date.now();
  expect(await statusOf(quickApi(), 'SO-1005')).toBe('Blocked');
  expect(Date.now() - started).toBeLessThan(1_500);
  const custom = quickApi({ orders: [{ id: 'SO-9', material: 'M', quantity: 1, status: 'Confirmed' }] });
  expect(await statusOf(custom, 'SO-9')).toBe('Confirmed');
});
