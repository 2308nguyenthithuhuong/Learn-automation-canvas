import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

/** Counts outcomes and writes one summary line. A timed-out or interrupted test is a failure too. */
export default class SummaryReporter implements Reporter {
  private counts = { passed: 0, failed: 0, skipped: 0 };

  onTestEnd(test: TestCase, result: TestResult): void {
    // TODO 1: count result.status — 'passed', 'skipped', everything else is a failure
  }

  onEnd(): void {
    const line = `passed ${this.counts.passed}, failed ${this.counts.failed}, skipped ${this.counts.skipped}`;
    // TODO 2: print the line and write it (plus a newline) to summary.txt in process.env.RUN_OUTPUT
    console.log(line);
  }
}
