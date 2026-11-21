---
id: kit-panel-when
title: panelWhen — mở lại hàng cho tới khi details panel đạt trạng thái mong đợi
cat: C
summary: Helper mở lại hàng đầu của grid, đọc toàn bộ details panel, và thử lại cho tới khi một hàm điều kiện (predicate) trả true; trả về chính lần đọc đã đạt.
related: kit-state-when, kit-row-detail-value, kit-open-grid-row, canvas-details-panel-only-dom, pw-to-pass, kit-env-patience, conv-failure-messages
---

## Là gì

Details panel của Ops app **không bao giờ tự làm mới**: nó chụp lại dữ liệu của hàng lúc bạn double-click, rồi đứng yên. Nếu backend thay đổi đơn hàng sau đó (một action chạy xong, enrichment cập nhật Active Stage…), panel vẫn hiện giá trị **cũ**. Cách duy nhất để thấy giá trị mới là **mở lại hàng**.

**`panelWhen`** gói đúng vòng lặp đó: "mở hàng đầu → đọc mọi trường → chưa đúng thì đợi một chút và làm lại". Bạn chỉ cần nói **khi nào là đủ** bằng một **predicate** (hàm điều kiện: nhận dữ liệu, trả `true`/`false`).

## Cú pháp

```ts
import { panelWhen } from '@utils/grid';

panelWhen(
  page: Page,
  grid: Locator,                                        // the grid widget (scope)
  ready: (values: Record<string, string>) => boolean,   // "is the panel what I wait for?"
  what: string,                                         // what is NOT true yet — becomes the error
  timeout = 60_000,                                     // total budget, passed through patience()
): Promise<Record<string, string>>                      // the read that satisfied ready
```

## Bên trong — từng bước

1. Mở một khối [`expect(async () => {…}).toPass()`](#/syntax/pw-to-pass) với `timeout: patience(timeout)` ([patience](#/syntax/kit-env-patience)) và `intervals: [2_000]` (nghỉ 2 s giữa hai lần thử).
2. Trong mỗi lần thử: [`openFirstRow(page, grid)`](#/syntax/kit-open-grid-row) — double-click hàng 0 theo toạ độ, chờ header panel nêu tên một hàng.
3. Chờ panel có ít nhất một dòng `tr` (`toBeAttached`, 5 s) — thân panel tải sau header khoảng 500 ms.
4. [`rowDetailValues(page)`](#/syntax/kit-row-detail-value) đọc **toàn bộ** panel trong một lượt thành object `nhãn → giá trị`.
5. Gọi `ready(values)`. Nếu `false` → `throw new Error(\`${what} — the panel shows {...}\`)`; `toPass` bắt lỗi và thử lại.
6. Hết ngân sách → lỗi cuối cùng (có `what` và nội dung panel, cắt 400 ký tự) thành lỗi của test.
7. Đạt → trả về `values` của **chính lần đọc đó**.

## Ví dụ

```ts
// After change_delivery_date ran, the panel must show the new date — it will not refresh by itself.
const values = await panelWhen(
  page,
  grid,
  (v) => v['Requested Date'] === '2031-03-15',
  'SO-10004 does not show the new requested date yet',
  30_000,
);
expect(values['Active Stage'], 'the date change moved the stage').toBe('Order Confirmed');
```

Predicate là JavaScript thuần — thử ngay:

```ts try
const ready = (v: Record<string, string>) => v['Active Stage'] === 'In Transit' && v['Linked Purchase Order'] !== '';
console.log(ready({ 'Active Stage': 'Order Confirmed', 'Linked Purchase Order': '' }));        // false
console.log(ready({ 'Active Stage': 'In Transit', 'Linked Purchase Order': 'PO-20003' }));     // true
```

## Bẫy nó chặn giúp bạn

- **Panel đứng yên**: đọc một lần rồi `expect(...).toBe(...)` sẽ fail dù backend đã đúng — `panelWhen` mở lại hàng ở mỗi lần thử.
- **Đọc từng trường riêng lẻ**: hai lần đọc có thể thuộc hai lần mở khác nhau. `panelWhen` trả về một lần đọc nhất quán.
- **Lỗi không nói gì** ("timeout exceeded"): `what` + nội dung panel cho người phân loại lỗi biết panel đang ở trạng thái nào khi hết giờ.

## Lỗi hay gặp

- **Grid chưa được thu hẹp**: `panelWhen` luôn mở **hàng đầu**. Nếu filter chưa thu về đúng một đơn, bạn đọc nhầm đơn. Dùng [narrowToRow](#/syntax/kit-narrow-to-row) hoặc [findSeededOrder](#/syntax/kit-find-seeded-order) trước.
- **`what` viết như điều mong muốn** (`'date is updated'`) — khi fail, nó đọc ngược nghĩa. Viết điều **chưa đúng**: `'... does not show the new date yet'`.
- **Predicate ném lỗi vì trường không tồn tại**: `v['Customer'].startsWith(...)` khi trường thiếu → `TypeError` lặp mãi tới hết giờ. Dùng `v['Customer']?.startsWith(...)` hoặc so sánh `===`.
- **Đọc tab Alerts**: `panelWhen` chỉ đọc tab đang mở. Cần cả Details lẫn Alerts → dùng [stateWhen](#/syntax/kit-state-when).
- **Quên tính `timeout` vào `test.setTimeout`** — xem [ngân sách thời gian](#/syntax/conv-timeout-budget).
