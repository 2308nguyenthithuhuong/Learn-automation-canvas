---
id: kit-narrow-to-row
title: narrowToRow — thu hẹp filter dùng chung tới một hàng, mở nó, và trả về restore()
cat: C
summary: Thêm rule vào filter của grid duy nhất trên dashboard, mở hàng đầu tiên còn lại, và trả về { grid, restore } — restore() gỡ đúng các rule đã thêm, dành cho finally; không có hàng nào khớp thì tự restore rồi ném lỗi.
related: kit-add-grid-filter-rules, kit-find-seeded-order, kit-open-dashboard-grid, kit-widget, kit-open-grid-row, conv-cleanup-finally, kit-restore-quietly, closure, destructuring
---

## Là gì

Muốn làm việc với **một** đơn cụ thể trên canvas grid, bạn không thể "click vào dòng có chữ SO-10004" — canvas không có chữ. Cách làm chuẩn: **thu hẹp filter** cho tới khi đơn đó là hàng đầu tiên, rồi mở hàng 0.

**`narrowToRow`** làm cả ba việc (thêm rule, mở hàng, chuẩn bị dọn dẹp) và trả về một hàm **`restore`** — một **closure** (hàm nhớ các biến lúc nó được tạo: ở đây là danh sách rule đã thêm). Bạn gọi `restore` trong `finally`.

## Cú pháp

```ts
import { narrowToRow } from '@utils/grid';

const { grid, restore } = await narrowToRow(page, dashboard: string, rules: FilterRule[]);
// grid: Locator of the dashboard's only grid widget, row 0 already open in the details panel
// restore: () => Promise<void> — removes the rules that were added
```

Nó **không điều hướng**: hãy ở đúng dashboard trước (`openDashboardGrid(page, 'keep', dashboard)`).

## Bên trong — từng bước

1. [`soleGridWidget(page, dashboard)`](#/syntax/kit-widget) — tra định nghĩa dashboard qua API, lấy widget grid **duy nhất** (có 0 hoặc nhiều hơn 1 → lỗi).
2. [`addGridFilterRules(page, grid, rules)`](#/syntax/kit-add-grid-filter-rules) → `added` (những property thật sự đã thêm).
3. Tạo `restore = async () => { await dismissOpenDialogs(page); await removeGridFilterRules(page, await soleGridWidget(page, dashboard), added); }` — đóng modal còn mở (nếu không, click vào phễu bị chặn), tìm lại widget, gỡ rule.
4. `try { await openFirstRow(page, grid) }` ([openGridRow](#/syntax/kit-open-grid-row)).
5. Mở hàng hỏng (grid rỗng) → `await restore()` **ngay**, rồi ném `no row on "<dashboard>" matches <rules>` (viết bằng [describeFilterRule](#/syntax/kit-set-grid-filter)).
6. Thành công → `{ grid, restore }`.

## Ví dụ

```ts
await openDashboardGrid(page, 'keep', 'Sales Orders');
const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: 'SO-10004' }]);
try {
  expect(await rowDetailValue(page, 'Sales Order Number'), 'the narrowed grid opened another order').toBe('SO-10004');
  await openRowActionViaContextMenu(page, grid, '#Action_add_comment');
  // ...
} finally {
  await restoreQuietly(restore, 'the Sales Orders filter narrowed to SO-10004');
}
```

## Bẫy nó chặn giúp bạn

- **Rác trên filter dùng chung khi không có hàng nào khớp**: tự restore trước khi ném lỗi, nên bạn không cần `finally` cho trường hợp đó.
- **Modal còn mở chặn việc dọn dẹp**: `restore` gọi `dismissOpenDialogs` trước.
- **Locator cũ sau khi trang tải lại**: `restore` tìm lại widget thay vì dùng `grid` cũ.

## Lỗi hay gặp

- **Gọi khi chưa ở dashboard** → không tìm thấy widget. Gọi `openDashboardGrid(page, 'keep', ...)` trước.
- **Rule chưa đủ hẹp** (`Contains '1'`) → hàng đầu là một đơn khác. Luôn kiểm tra khoá của hàng đã mở (như ví dụ), hoặc dùng [findSeededOrder](#/syntax/kit-find-seeded-order) — nó làm việc kiểm tra đó.
- **Đơn vừa seed chưa xuất hiện** → `narrowToRow` ném lỗi ngay, không chờ. Cần chờ: `findSeededOrder` (thử lại trong `toPass`).
- **Quên gọi `restore`** — đặt `restoreQuietly(restore, ...)` trong `finally`.
