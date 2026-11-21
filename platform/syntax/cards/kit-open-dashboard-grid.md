---
id: kit-open-dashboard-grid
title: openDashboardGrid — tới dashboard, (tuỳ chọn) đặt filter, và chờ grid có dữ liệu
cat: C
summary: Đóng modal còn mở, điều hướng tới trang dashboard nếu cần, chọn dashboard theo tên, thay filter bằng rules (hoặc 'keep' để giữ nguyên), rồi chờ grid vẽ hàng hoặc báo rỗng; trả về locator của widget.
related: kit-select-dashboard, kit-find-dashboard, kit-widget, kit-set-grid-filter, kit-dismiss-open-dialogs, kit-click-until-navigated, kit-narrow-to-row, ts-union-literal
---

## Là gì

Hầu như mọi spec C4–C8 bắt đầu bằng cùng một chuỗi việc: "vào trang Dashboard → chọn đúng dashboard → (đặt filter) → chờ grid tải xong → lấy locator của grid". **`openDashboardGrid`** gói cả chuỗi đó thành một lệnh.

Tham số `rules` là một **union** (hợp kiểu): hoặc mảng `FilterRule[]` (THAY filter dùng chung — bạn phải trả lại!), hoặc chuỗi `'keep'` (không đụng vào filter).

## Cú pháp

```ts
import { openDashboardGrid } from '@utils/grid';

const grid: Locator = await openDashboardGrid(
  page,
  rules: FilterRule[] | 'keep',
  name: string,          // dashboard name, e.g. 'Sales Orders'
  gridName?: string,     // only if the dashboard has several grids
);
```

## Bên trong — từng bước

1. [`dismissOpenDialogs(page)`](#/syntax/kit-dismiss-open-dialogs) — modal còn sót từ bước trước sẽ chặn mọi click.
2. URL chưa chứa `/ops/dashboard` → [`clickUntilNavigated`](#/syntax/kit-click-until-navigated) trên link `app-main-navigation a[href$="/ops/dashboard"]` (cú click đầu sau khi boot có thể bị nuốt).
3. [`selectDashboard(page, name)`](#/syntax/kit-select-dashboard) — chọn từ picker và chứng minh nó **đứng vững** (bẫy dashboard mặc định ghi đè).
4. Widget: `gridName` có → [`widget(page, gridName)`](#/syntax/kit-widget); không → `soleGridWidget(page, name)`.
5. `rules !== 'keep'` → [`setGridFilter(page, grid, rules)`](#/syntax/kit-set-grid-filter).
6. `waitForDashboardData(page, name, 30_000, gridName)` — poll cho tới khi widget hết skeleton và có canvas (`painted`) hoặc chữ `No results were found` (`empty`).
7. Trả `grid`.

## Ví dụ

```ts
// Most specs: keep the shared filter, narrow to a row afterwards.
await openAuthenticatedApp(page);
await openDashboardGrid(page, 'keep', 'Sales Orders');
const { grid, restore } = await narrowToRow(page, 'Sales Orders', [{ property: 'Sales Order Number', value: SO }]);

// Replacing the filter: snapshot first, put it back in finally.
const original = await readFilterRules(page, await soleGridWidget(page, 'Sales Orders'));
try {
  const grid2 = await openDashboardGrid(page, [{ property: 'Active Stage', value: 'In Transit' }], 'Sales Orders');
  // ...
} finally {
  await restoreQuietly(async () => setGridFilter(page, await soleGridWidget(page, 'Sales Orders'), original), 'the Sales Orders filter');
}
```

## Bẫy nó chặn giúp bạn

- **Modal còn mở** sau bước fail → đóng trước.
- **Link điều hướng nuốt click** ngay sau boot → bấm lại tới khi URL đổi.
- **Dashboard mặc định ghi đè lựa chọn** (`dashboardRace`) → `selectDashboard` kiểm tra lại sau vài giây và tải lại theo id nếu cần.
- **Đọc grid khi còn skeleton** → chờ `painted` hoặc `empty`.

## Lỗi hay gặp

- **Truyền `[]` với ý "không lọc"** → đó là *xoá mọi rule* của filter dùng chung. Muốn không đụng vào: `'keep'`.
- **Truyền rules mà không trả lại** → test sau thấy filter của bạn. Dùng `'keep'` + [narrowToRow](#/syntax/kit-narrow-to-row) (có `restore`) khi có thể.
- **Dashboard có nhiều grid mà không truyền `gridName`** → lỗi *has 2 grid widgets — name one with widget()*.
- **Tên dashboard sai hoa thường / role không thấy dashboard đó** → lỗi liệt kê các dashboard role hiện có. Đổi role trước ([switchRole](#/syntax/kit-switch-role)).
