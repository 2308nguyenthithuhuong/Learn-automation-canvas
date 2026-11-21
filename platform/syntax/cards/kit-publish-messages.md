---
id: kit-publish-messages
title: publishMessages — gửi dữ liệu test vào hệ thống và chứng minh nó thật sự được ghi
cat: C
summary: Publish từng cặp { topic, messages } qua HTTP theo thứ tự, rồi đọc log của mỗi lần chạy để bắt trường hợp "báo thành công nhưng không ghi gì"; trả về các runId. Đơn chỉ hiện trên màn hình vài giây sau, khi enrichment chạy xong.
related: kit-payloads, kit-run-stamp, kit-find-seeded-order, kit-state-when, pw-hooks, async-await, for-of, throw-error, conv-triage-buckets
---

## Là gì

Publish là cách **duy nhất** để tạo đơn trong app luyện tập. Có hai điều bất ngờ:

1. Publish trả về **ngay** và nói "succeeded" — nghĩa là message **đã được nhận**, không phải đơn **đã tồn tại**. Đơn chỉ hiện trên grid sau khi **enrichment** (bước xử lý nền tính stage, cảnh báo, liên kết) chạy: vài giây sau.
2. Một lần publish có thể **báo thành công mà không ghi gì cả** (trong app: `publishSilentlyFails`). Chỉ **log** của lần chạy nói thật.

**`publishMessages`** xử lý điều thứ hai: nó đọc log và ném lỗi rõ ràng. Điều thứ nhất là việc của bạn: luôn chờ **thứ bạn cần** sau khi publish ([findSeededOrder](#/syntax/kit-find-seeded-order)).

Hàm chạy trong **tiến trình test** (Node), không trong trình duyệt — nó không cần `page`.

## Cú pháp

```ts
import { publishMessages } from '@utils/seed';
import { salesOrder, salesOrders } from '@utils/payloads';

const runIds: string[] = await publishMessages(pairs: SeedPair[]);   // SeedPair = { topic, messages }
```

## Bên trong — từng bước

1. Mảng rỗng → `throw` *publishMessages was given nothing to publish*.
2. Với từng cặp, **theo thứ tự** (PO trước SO nếu kịch bản cần):
   1. `fetch(APP_URL + '/api/ops/publish', { method: 'POST', body: JSON.stringify({ topic, messages }) })` — `fetch` thuần của Node, không phải `page.request`.
   2. HTTP không ok → `throw` *publishing to <topic> failed: HTTP <status>*.
   3. Lấy `runId`, rồi `GET /api/ops/publish/<runId>/log`.
   4. Log có dòng khớp `/error|0 message\(s\) written/i` → `throw` *Publish run <runId> reported success but produced nothing for <topic>* kèm toàn bộ log.
   5. In `[seed] <runId>: <log>` và giữ `runId`.
3. Trả mảng `runIds`.

Phần kiểm tra log — chạy được:

```ts try
const bad = /error|0 message\(s\) written/i;
const okLog = ['accepted 2 message(s)', '2 message(s) written to sales-orders'];
const silentLog = ['accepted 2 message(s)', '0 message(s) written to sales-orders'];
console.log(okLog.some((l) => bad.test(l)));      // false — really produced
console.log(silentLog.some((l) => bad.test(l)));  // true  — "succeeded", but nothing was written
```

## Ví dụ

```ts
const RUN = runStamp('alerts-overdue');
const SO = `${RUN}1SOTST`;

test.beforeAll(async () => {
  if (seededAlready(RUN)) return;
  await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO, confirmedQuantity: 0, createdDaysAgo: 20 }))]);
  markSeeded(RUN);                                   // only after a publish that really produced
});

test('overdue alert', async ({ page }) => {
  await openAuthenticatedApp(page);
  // publish "succeeded" seconds ago — the order exists only once enrichment ran: wait for IT
  const { grid, restore } = await findSeededOrder(page, { dashboard: 'Sales Orders', keyField: 'Sales Order Number', value: SO });
  // ...
});
```

## Bẫy nó chặn giúp bạn

- **Publish "thành công" mà không có dữ liệu** → lỗi ngay ở bước seed, với chữ "produced nothing" — người phân loại lỗi xếp nó vào nhóm `seeding` ([triage](#/syntax/conv-triage-buckets)), không phải "app bug".
- **Thứ tự topic** được giữ (vòng lặp tuần tự, không song song).

## Lỗi hay gặp

- **Kiểm tra đơn ngay sau publish** → chưa có. Chờ đơn bằng `findSeededOrder`/`stateWhen`.
- **Publish trong mỗi `test`** thay vì một lần trong `beforeAll` → chậm và tạo trùng. Xem [runStamp / seededAlready](#/syntax/kit-run-stamp).
- **Quên `await`** → `beforeAll` xong trước khi publish xong; lỗi publish xuất hiện lẫn lộn ở chỗ khác.
- **Bỏ qua `[seed]` log** khi một test fail → nó cho biết runId để tra lại.
