---
id: kit-state-when
title: stateWhen / openOrderWhen — đọc Details + Alerts trong cùng một lượt, lặp tới khi đơn đạt trạng thái
cat: C
summary: stateWhen mở lại hàng đầu, đọc tab Details rồi tab Alerts trong cùng một lần thử, và lặp cho tới khi predicate ready({ values, alerts }) đúng; openOrderWhen = findSeededOrder + stateWhen, tự gỡ filter nếu chờ thất bại. Đây cũng là "neo dương" trước một kiểm tra phủ định.
related: kit-find-seeded-order, kit-panel-when, kit-expect-alert, kit-read-row-alerts, kit-open-details-tab, kit-holds-for, pw-to-pass, higher-order-function
---

## Là gì

Một quy tắc nghiệp vụ thường nói về **cả** trường dữ liệu **và** cảnh báo: "đơn chưa xác nhận ở stage *Pending Confirmation* **và** có cảnh báo `PEND-CONF`". Đọc hai thứ đó ở **hai lần mở khác nhau** có thể cho một bức tranh không nhất quán (stage của lần mở này, cảnh báo của lần mở trước).

**`stateWhen`** đọc cả hai trong **cùng một lần thử** và trả về một `OrderState = { values, alerts }`. **`openOrderWhen`** thêm bước tìm đơn đã seed phía trước.

**Neo dương** (positive anchor): trước khi khẳng định một điều *không* xảy ra, dùng `stateWhen` để chứng minh bạn đang nhìn đúng đơn ở đúng trạng thái. Sau đó mới [holdsFor](#/syntax/kit-holds-for).

## Cú pháp

```ts
import { stateWhen, openOrderWhen, has, type OrderState } from '@utils/orders';

const state: OrderState = await stateWhen(page, grid, ready: (s: OrderState) => boolean, what: string, timeout = 60_000);

const { grid, restore, values, alerts } = await openOrderWhen(
  page,
  { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: SO },
  ready, what,
);   // caller owns restore()
```

## Bên trong — từng bước

**`stateWhen(page, grid, ready, what, timeout)`** — trong [`toPass`](#/syntax/pw-to-pass) (`patience(timeout)`, nghỉ 2 s):
1. [`openFirstRow(page, grid)`](#/syntax/kit-open-grid-row) — mở lại: panel không tự làm mới.
2. [`openDetailsTab(page, 'Details')`](#/syntax/kit-open-details-tab) → `rowDetailValues(page)`.
3. `openDetailsTab(page, 'Alerts')` → [`readRowAlerts(page)`](#/syntax/kit-read-row-alerts).
4. `ready(state)` sai → ném `<what> — Active Stage <...>, alerts <code (severity), ...>`; thử lại.
5. Đúng → trả `state`. **Panel lúc này đang ở tab Alerts.**

**`openOrderWhen(page, target, ready, what)`**:
1. [`findSeededOrder`](#/syntax/kit-find-seeded-order) → `{ grid, restore }`.
2. `try { return { ...found, ...(await stateWhen(...)) } }`.
3. `catch` → `restoreQuietly(found.restore, ...)` rồi ném lại lỗi — filter không bị bỏ lại khi chờ thất bại. Khi thành công, **bạn** giữ `restore`.

Predicate ghép từ `has(...)` — chạy được:

```ts try
type RowAlert = { code: string; description: string; severity: string };
type OrderState = { values: Record<string, string>; alerts: RowAlert[] };
const has = (...codes: string[]) => (alerts: RowAlert[]) => codes.every((c) => alerts.some((a) => a.code === c));

const ready = (s: OrderState) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF')(s.alerts);
console.log(ready({ values: { 'Active Stage': 'Pending Confirmation' }, alerts: [] }));   // false — alerts not computed yet
console.log(ready({ values: { 'Active Stage': 'Pending Confirmation' }, alerts: [{ code: 'PEND-CONF', description: '', severity: 'Info' }] }));   // true
```

## Ví dụ

```ts
const { grid, restore, alerts } = await openOrderWhen(
  page,
  { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: SO },
  (s) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF')(s.alerts),   // positive anchor
  `${SO} is not Pending Confirmation with PEND-CONF yet`,
);
try {
  expectAlert(alerts, 'PEND-CONF', SO);
  const held = await holdsFor(page, 10_000, async () => {
    await openFirstRow(page, grid);
    await openDetailsTab(page, 'Alerts');
    return !has('PEND-OVERDUE')(await readRowAlerts(page));
  });
  expect(held, `${SO} (1 day old) got PEND-OVERDUE`).toBe(true);
} finally {
  await restoreQuietly(restore, `the Sales Orders filter narrowed to ${SO}`);
}
```

## Bẫy nó chặn giúp bạn

- **Details và Alerts không nhất quán** → đọc trong cùng một lần thử.
- **Cảnh báo được tính sau stage** (enrichment chạy theo chu kỳ) → lặp tới khi cả hai đúng.
- **Filter bị bỏ lại khi chờ hỏng** (`openOrderWhen`).
- **Thông điệp lỗi** luôn có stage và danh sách cảnh báo lúc hết giờ.

## Lỗi hay gặp

- **Gọi `rowDetailValue` ngay sau `stateWhen`** → panel đang ở tab **Alerts**, không có trường nào → lỗi "no field". Mở lại tab Details trước, hoặc đọc từ `state.values`.
- **Neo dương quá yếu** (chỉ `has('PEND-CONF')`) → có thể khớp lúc stage chưa đúng. Neo cả stage lẫn cảnh báo.
- **Predicate tìm cảnh báo *không* có** (`!has('X')`) → đúng ngay lần đầu, không chứng minh gì. Phủ định thuộc về `holdsFor`, sau một neo dương.
- **Quên `restore` của `openOrderWhen`** khi thành công.
