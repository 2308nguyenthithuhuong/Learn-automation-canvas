---
id: kit-run-stamp
title: runStamp / seededAlready / markSeeded / E2E_REUSE_RUN — dữ liệu riêng cho mỗi lần chạy, seed đúng một lần
cat: C
summary: runStamp(key) cho một tiền tố số đơn ổn định trong một lần chạy và khác giữa các lần chạy; seededAlready/markSeeded nhớ "tiền tố này đã seed" bằng file dấu trong thư mục tạm; E2E_REUSE_RUN dùng lại đơn của một lần chạy trước khi đang phát triển spec.
related: kit-publish-messages, kit-payloads, pw-hooks, node-fs, node-path-os, template-literal, kit-env-patience
---

## Là gì

Mỗi lần chạy test cần **đơn hàng của riêng nó**: nếu hai lần chạy (hoặc hai spec) dùng cùng số đơn, chúng ghi đè và đọc nhầm dữ liệu của nhau. Giải pháp: mọi số đơn bắt đầu bằng một **tiền tố của lần chạy** (run stamp), ví dụ `K3F9QA1B1SOTST`.

Nhưng tiền tố phải **ổn định trong một lần chạy**: khi một test fail, Playwright mở **worker mới** (tiến trình mới) và chạy lại `beforeAll`. Nếu tiền tố đổi, worker mới seed một bộ đơn khác và test tìm đơn sai.

- **`runStamp(key)`** — tiền tố: phần theo **lần gọi `playwright test`** + phần băm (hash) của `key` (tên spec), để hai spec khác nhau không trùng.
- **`seededAlready(stamp)` / `markSeeded(stamp)`** — một file dấu trong thư mục tạm của hệ điều hành; còn nguyên khi worker khởi động lại.
- **`E2E_REUSE_RUN=<stamp>`** — khi đang sửa bước cuối của một spec dài: dùng lại đơn đã seed của lần chạy trước, bỏ qua seed.

## Cú pháp

```ts
import { runStamp, seededAlready, markSeeded, REUSED_RUN } from '@utils/seed';

const RUN = runStamp('my-spec');        // e.g. 'K3F9QA1B' — one per invocation + key
const SO = `${RUN}1SOTST`;              // order numbers: `${RUN}<index><SO|PO>TST`

test.beforeAll(async () => {
  if (seededAlready(RUN)) return;
  await publishMessages([...]);
  markSeeded(RUN);                      // only after a successful publish
});
```

## Bên trong — từng bước

**`runStamp(key = '')`**:
1. `REUSED_RUN` (đọc từ `E2E_REUSE_RUN`, cắt khoảng trắng, viết hoa) có → trả nó luôn.
2. `invocation = process.env.E2E_RUN_STAMP`; chưa có → tạo từ `Date.now().toString(36).toUpperCase()` **và ghi vào** `process.env.E2E_RUN_STAMP`. Biến môi trường được truyền cho các worker con → mọi worker của cùng lần chạy dùng chung giá trị.
3. Băm `key`: `hash = (hash * 31 + mã ký tự) % 1296` (1296 = 36², vừa 2 ký tự cơ số 36).
4. Trả `(6 ký tự cuối của invocation + hash cơ số 36, đệm 2 ký tự).toUpperCase()`.

**`seededAlready(stamp)`** = `Boolean(REUSED_RUN) || fs.existsSync(<tmpdir>/mini-ops-seeded-<stamp>)`.
**`markSeeded(stamp)`** = ghi file đó (nội dung: thời điểm ISO).

Thuật toán tiền tố — chạy được:

```ts try
function runStamp(invocation: string, key = ''): string {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) % 1296;
  return (invocation.slice(-6) + hash.toString(36).padStart(2, '0')).toUpperCase();
}
const thisRun = (1_790_000_000_000).toString(36).toUpperCase();
const nextRun = (1_790_000_093_000).toString(36).toUpperCase();
console.log(runStamp(thisRun, 'alerts-overdue'), runStamp(thisRun, 'alerts-overdue'));  // same twice
console.log(runStamp(thisRun, 'linking'));          // another spec, same run: different suffix
console.log(runStamp(nextRun, 'alerts-overdue'));   // the next run: different prefix
console.log(`${runStamp(thisRun, 'linking')}1SOTST`);
```

## Ví dụ

```ts
automatedOn('practice-test');
const RUN = runStamp('c6-10');
const SO = `${RUN}1SOTST`;

test.beforeAll(async () => {
  if (seededAlready(RUN)) return;      // a restarted worker, or E2E_REUSE_RUN
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO, confirmedQuantity: 0 }))]);
  markSeeded(RUN);
});
```

Đang phát triển: chạy một lần bình thường, đọc tiền tố trong log `[seed]`, rồi `E2E_REUSE_RUN=K3F9QA1B npx playwright test my.spec.ts` để đi thẳng tới phần đang sửa.

## Bẫy nó chặn giúp bạn

- **Dữ liệu va chạm** giữa các lần chạy / các spec.
- **Seed lại khi worker khởi động lại** → đơn bị gửi lại, cảnh báo tính lại, trùng lặp.
- **Chờ seed mỗi lần sửa một dòng** khi phát triển → `E2E_REUSE_RUN`.

## Lỗi hay gặp

- **`markSeeded` TRƯỚC `publishMessages`** → publish hỏng nhưng dấu đã có; lần sau bỏ qua seed và test tìm một đơn không tồn tại.
- **Dùng `Date.now()` trực tiếp** làm tiền tố → mỗi worker một giá trị khác.
- **Cùng `key` cho hai spec** → hai spec có cùng tiền tố, đơn `${RUN}1SOTST` trùng nhau.
- **Để quên `E2E_REUSE_RUN`** trong môi trường → mọi lần chạy dùng lại đơn cũ (đã bị test trước làm thay đổi). Chỉ đặt nó khi phát triển.
