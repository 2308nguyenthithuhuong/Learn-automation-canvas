---
id: conv-spec-header
title: Quy ước — header /** TC-… Rule: … Out of scope: … */ ở đầu mỗi spec
cat: C
summary: Comment đầu file nói spec tự động hoá test case nào, quy tắc nghiệp vụ nào được kiểm tra và những gì cố ý không kiểm tra, để người đọc hiểu spec trong mười giây.
related: conv-case-tags, conv-automated-on, conv-failure-messages, import-export
---

## Là gì

Spec được **đọc** nhiều hơn được viết: bởi người phân loại lỗi buổi sáng, bởi người sửa nó nửa năm sau. Trước khi đọc code, họ cần biết ba điều:

1. **TC-…**: spec tự động hoá test case nào (id + tên).
2. **Rule**: quy tắc nghiệp vụ được kiểm tra, viết bằng lời: "an unconfirmed order older than 10 days carries the overdue alert".
3. **Out of scope**: những gì spec **cố ý không** kiểm tra. Nhờ dòng này, người đọc không tưởng một chỗ thiếu là một lỗ hổng, và không thêm kiểm tra trùng với spec khác.

Quy ước: ba dòng này nằm trong một comment `/** … */` (comment nhiều dòng kiểu tài liệu) ở **đầu file**, trước mọi `import`. Khi một test fail, quy tắc trong header là thứ người đọc so với thông báo lỗi để quyết định: bug của app hay spec đã lỗi thời?

## Cú pháp

```ts
/**
 * TC-<id> — <test case title>
 * Rule: <the business rule under test, in plain words>
 * Out of scope: <what this spec deliberately does not check>
 */
import { automatedOn, expect, test } from '@fixtures';
```

## Ví dụ

```ts
/**
 * TC-9100 — A sales order is linked to its purchase order automatically; alerts and stage follow.
 * Rule: a free sales order and purchase order with the same material and quantity are linked by the
 *       system, which removes NO-SUPPLY; a goods issue on the linked purchase order moves the sales
 *       order to In Transit; a manual unlink brings NO-SUPPLY back and the order is never re-linked.
 * Out of scope: prioritization, the purchase order's own stages, other alert codes.
 */
```

Một công cụ "spec linter" kiểm tra header (chạy được):

```ts try
function checkHeader(source: string): string[] {
  const header = /^\s*\/\*\*([\s\S]*?)\*\//.exec(source)?.[1] ?? '';
  const missing: string[] = [];
  if (!header) return ['no /** … */ header at the top of the file'];
  if (!/TC-\d+\s+—\s+\S/.test(header)) missing.push('TC-<id> — <title>');
  if (!/Rule:\s*\S/.test(header)) missing.push('Rule:');
  if (!/Out of scope:\s*\S/.test(header)) missing.push('Out of scope:');
  return missing;
}
const good = `/**\n * TC-9600 — The Customer column shows the customer.\n * Rule: an added column is drawn.\n * Out of scope: column order.\n */\nimport x from 'y';`;
const bad = `// customer test\nimport x from 'y';`;
console.log(checkHeader(good));   // []
console.log(checkHeader(bad));    // [ 'no /** … */ header at the top of the file' ]
```

## Lỗi hay gặp

- **Chép tiêu đề test case làm Rule** → tiêu đề nói "cái gì", Rule phải nói "quy tắc nào": điều kiện → kết quả.
- **Bỏ "Out of scope"** vì "không có gì" → hầu như luôn có: các role khác, các dashboard khác, các mã cảnh báo khác. Viết ra.
- **Header dùng `//`** hoặc đặt sau import → công cụ và người đọc không tìm thấy ở chỗ quen.
- **Header lỗi thời**: spec được sửa, header thì không. Khi đổi điều spec kiểm tra, sửa Rule cùng lúc.
- **Id trong header khác `@case:` trong tag** → reporter gửi kết quả vào một case, người đọc tìm ở case khác.
