import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const BUCKETS = ['infra-unreachable', 'session-lost', 'seeding', 'app-stall', 'timeout-budget', 'assertion', 'unknown'] as const;
type Bucket = (typeof BUCKETS)[number];
type Failure = { title: string; bucket: Bucket; message: string };

const stripAnsi = (text: string) => text.replace(/\u001b\[[0-9;]*m/g, '');

/** First matching rule wins: the order goes from "the environment" to "the spec". */
function classify(message: string, status: TestResult['status']): Bucket {
  if (/ERR_CONNECTION_REFUSED|ECONNREFUSED|ENOTFOUND|net::ERR_/.test(message)) return 'infra-unreachable';
  if (/\b401\b|session is not valid|expired bearer token/i.test(message)) return 'session-lost';
  if (/produced nothing|0 message\(s\) written|Publish run/i.test(message)) return 'seeding';
  if (/never finished loading|never rendered|never settled/i.test(message)) return 'app-stall';
  if (status === 'timedOut' || /Test timeout of \d+ms exceeded/.test(message)) return 'timeout-budget';
  if (/expect\(|Expected:/.test(message)) return 'assertion';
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

    const lines = ['# Phân loại lỗi', '', `Tổng: ${this.failures.length} lỗi / ${this.total} test`];
    for (const bucket of BUCKETS) {
      const inBucket = this.failures.filter((f) => f.bucket === bucket);
      if (!inBucket.length) continue;
      lines.push('', `## ${bucket} (${inBucket.length})`, ...inBucket.map((f) => `- ${f.title} — ${f.message}`));
    }
    fs.writeFileSync(path.join(out, 'triage.md'), `${lines.join('\n')}\n`);
  }
}
