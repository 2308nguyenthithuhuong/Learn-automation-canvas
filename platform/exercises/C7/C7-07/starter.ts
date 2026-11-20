import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const BUCKETS = ['infra-unreachable', 'session-lost', 'seeding', 'app-stall', 'timeout-budget', 'assertion', 'unknown'] as const;
type Bucket = (typeof BUCKETS)[number];
type Failure = { title: string; bucket: Bucket; message: string };

const stripAnsi = (text: string) => text.replace(/\u001b\[[0-9;]*m/g, '');

/** First matching rule wins: the order goes from "the environment" to "the spec". */
function classify(message: string, status: TestResult['status']): Bucket {
  // TODO 1: apply the rules of the lesson, in order (infra → session → seeding → app-stall → timeout → assertion)
  return 'unknown';
}

/** Buckets every failure and writes triage.json (for tools) and triage.md (for people, in Vietnamese). */
export default class TriageReporter implements Reporter {
  private total = 0;
  private failures: Failure[] = [];

  onTestEnd(test: TestCase, result: TestResult): void {
    this.total += 1;
    if (result.status === 'passed' || result.status === 'skipped') return;
    const message = stripAnsi(result.error?.message ?? result.errors[0]?.message ?? '');
    const firstLine = message.split('\n').map((l) => l.trim()).find(Boolean) ?? '(no message)';
    this.failures.push({ title: test.title, bucket: classify(message, result.status), message: firstLine });
  }

  onEnd(): void {
    const out = process.env.RUN_OUTPUT ?? '.';
    fs.writeFileSync(path.join(out, 'triage.json'), JSON.stringify({ total: this.total, failures: this.failures }, null, 2));
    // TODO 2: write triage.md — '# Phân loại lỗi', 'Tổng: <n> lỗi / <total> test', then one
    //         '## <bucket> (<count>)' section per non-empty bucket, in BUCKETS order, with
    //         '- <title> — <first line of the message>' per failure
  }
}
