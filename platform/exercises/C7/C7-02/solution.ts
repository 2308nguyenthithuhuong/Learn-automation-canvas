import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const RANK = { passed: 0, skipped: 1, failed: 2 } as const;
type Outcome = keyof typeof RANK;

const outcomeOf = (result: TestResult): Outcome => (result.status === 'passed' ? 'passed' : result.status === 'skipped' ? 'skipped' : 'failed');
const worse = (a: Outcome, b: Outcome): Outcome => (RANK[b] > RANK[a] ? b : a);

/** One result per test case (`@case:<id>`): the worst outcome of its tests wins. */
export default class CaseReporter implements Reporter {
  private cases = new Map<string, { outcome: Outcome; tests: number }>();

  onTestEnd(test: TestCase, result: TestResult): void {
    const id = test.tags.find((tag) => tag.startsWith('@case:'))?.slice('@case:'.length);
    if (!id) return;
    const outcome = outcomeOf(result);
    const known = this.cases.get(id);
    this.cases.set(id, known ? { outcome: worse(known.outcome, outcome), tests: known.tests + 1 } : { outcome, tests: 1 });
  }

  onEnd(): void {
    const cases = [...this.cases].map(([id, c]) => ({ id, outcome: c.outcome, tests: c.tests }));
    fs.writeFileSync(path.join(process.env.RUN_OUTPUT ?? '.', 'results.json'), JSON.stringify({ cases }, null, 2));
  }
}
