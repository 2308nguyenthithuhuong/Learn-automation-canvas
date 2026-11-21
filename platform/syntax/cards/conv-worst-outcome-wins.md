---
id: conv-worst-outcome-wins
title: Gom kết quả theo test case — kết quả tệ nhất thắng (worst-outcome-wins)
cat: C
summary: Khi một test case được tách thành nhiều test, kết quả của case là kết quả tệ nhất trong số chúng, theo thứ hạng failed > skipped > passed (timedOut, interrupted tính là failed).
related: conv-case-tags, pw-reporter, map, keyof-typeof, as-const, ts-record
---

## Là gì

Một test case lớn thường được tách thành **nhiều** test Playwright (mỗi test một nhóm step), cùng một tag `@case:<id>` ([conv-case-tags](#/syntax/conv-case-tags)). Sau khi chạy, reporter phải báo về công cụ quản lý test case **một** kết quả cho **mỗi case**. Quy tắc gom: **kết quả tệ nhất thắng**.

| Kết quả của các test trong case | Kết quả của case |
|---|---|
| có ít nhất một `failed` (hoặc `timedOut`, `interrupted`) | **failed** |
| không có fail, nhưng có `skipped` | **skipped**: case chưa được chạy trọn |
| tất cả `passed` | **passed** |

Thứ hạng: `failed` (2) > `skipped` (1) > `passed` (0). Lý do: một case chỉ được báo "passed" khi **mọi** phần của nó đã chạy và đạt. Báo "passed" cho một case có một phần bị skip là nói dối về độ phủ.

## Cú pháp

```ts
const RANK = { passed: 0, skipped: 1, failed: 2 } as const;
type Outcome = keyof typeof RANK;                                  // 'passed' | 'skipped' | 'failed'
const worse = (a: Outcome, b: Outcome): Outcome => (RANK[b] > RANK[a] ? b : a);
const outcomeOf = (status: string): Outcome => (status === 'passed' ? 'passed' : status === 'skipped' ? 'skipped' : 'failed');
```

## Ví dụ — gom một lần chạy

```ts try
const RANK = { passed: 0, skipped: 1, failed: 2 } as const;
type Outcome = keyof typeof RANK;
const worse = (a: Outcome, b: Outcome): Outcome => (RANK[b] > RANK[a] ? b : a);
const outcomeOf = (status: string): Outcome => (status === 'passed' ? 'passed' : status === 'skipped' ? 'skipped' : 'failed');

const results = [
  { tags: ['@case:9001', '@steps:1'], status: 'passed' },
  { tags: ['@case:9001', '@steps:2'], status: 'timedOut' },
  { tags: ['@case:9001', '@steps:3'], status: 'passed' },
  { tags: ['@case:9002', '@steps:1'], status: 'passed' },
  { tags: ['@case:9002', '@steps:2'], status: 'skipped' },
  { tags: ['@smoke'], status: 'failed' },                 // no @case: ignored
];

const cases = new Map<string, { outcome: Outcome; tests: number }>();
for (const r of results) {
  const id = r.tags.find((t) => t.startsWith('@case:'))?.slice(6);
  if (!id) continue;
  const prev = cases.get(id);
  const outcome = outcomeOf(r.status);
  cases.set(id, { outcome: prev ? worse(prev.outcome, outcome) : outcome, tests: (prev?.tests ?? 0) + 1 });
}
console.log([...cases].map(([id, c]) => ({ id, ...c })));
// 9001 failed (3 tests), 9002 skipped (2 tests)
```

## Lỗi hay gặp

- **Giữ kết quả của test cuối cùng** (`cases.set(id, status)`) → một fail ở giữa bị ghi đè bởi pass ở cuối.
- **Ghi nguyên `result.status`** → `timedOut`, `interrupted` không phải là kết quả công cụ quản lý case hiểu. Quy về ba giá trị.
- **Coi `skipped` tốt hơn `passed`** hoặc ngang bằng → case có phần chưa chạy vẫn báo xanh.
- **Viết cứng id của case** trong reporter → reporter chỉ đúng cho một bộ test. Đọc từ `test.tags`.
- **Tính lần retry như một test riêng**: với `retries`, Playwright gọi `onTestEnd` cho **mỗi lần thử**; lần sau cùng mới là kết quả của test. Giữ theo `test.id`, lấy lần cuối, rồi mới gom theo case.
