---
id: kit-open-details-tab
title: openDetailsTab(page, name) — chuyển tab của details panel và chờ nó được chọn
cat: C
summary: Bấm tab Details, Alerts hoặc Comments của details panel (khớp tên chính xác) và chờ tab mang class selected.
related: kit-details-panel, kit-read-row-alerts, kit-row-detail-value, kit-state-when, pw-to-have-class, pw-filter, pw-click
---

## Là gì

Details panel có ba **tab**: `Details` (các trường), `Alerts` (các cảnh báo của hàng), `Comments`. Mỗi helper đọc **tab đang mở**: [rowDetailValue](#/syntax/kit-row-detail-value) cần Details, [readRowAlerts](#/syntax/kit-read-row-alerts) cần Alerts.

App **nhớ tab** khi bạn mở hàng khác: đang ở Alerts, double-click hàng khác → panel vẫn ở Alerts. Vì thế đừng giả định panel ở tab nào — chuyển rõ ràng bằng **`openDetailsTab(page, name)`**, và helper chỉ trả về khi tab đã thật sự được chọn.

## Cú pháp

```ts
import { openDetailsTab } from '@utils/grid';

openDetailsTab(page: Page, name: string): Promise<void>   // 'Details' | 'Alerts' | 'Comments'

await openDetailsTab(page, 'Alerts');
```

## Bên trong — từng bước

1. `tab = detailsPanel(page).locator('span.detail-tabs-area__tabs--title').filter({ hasText: /^\s*<name>\s*$/ }).first()` ([filter](#/syntax/pw-filter)) — tên khớp chính xác (đã escape).
2. `expect(tab, 'no "<name>" tab on the details panel').toBeVisible({ timeout: 15_000 })`.
3. `tab.click()` ([click](#/syntax/pw-click)).
4. `expect(tab, 'the "<name>" tab did not open').toHaveClass(/selected/)` ([toHaveClass](#/syntax/pw-to-have-class)) — bằng chứng tab đã đổi.

## Ví dụ

```ts
const grid = widget(page, 'SO');

await openGridRow(page, grid, 3);
await openDetailsTab(page, 'Alerts');
expect(await readRowAlerts(page), 'SO-10004 alerts').toEqual([
  { code: 'DUE-SOON', description: 'Requested delivery date is less than one month away', severity: 'Medium' },
  { code: 'PRIORITIZED', description: 'The order is prioritized', severity: 'Info' },
]);

// The panel stays on the Alerts tab when another row is opened.
await openGridRow(page, grid, 4);
// rowDetailValue reads whichever tab is open: go back to Details first.
await openDetailsTab(page, 'Details');
expect(await rowDetailValue(page, 'Active Stage'), 'SO-10005 stage').toBe('Delivered');
```

## Bẫy nó chặn giúp bạn

- **Tab được nhớ giữa các hàng**: chuyển tab rõ ràng thay vì giả định.
- **Click không ăn** (panel còn đang tải): `toHaveClass(/selected/)` phát hiện ngay, với thông báo nêu tên tab.
- **Tên tab chứa nhau**: khớp chính xác.

## Lỗi hay gặp

- **Quên quay lại Details** sau khi đọc Alerts → `rowDetailValue` báo panel "carries: (nothing)". Gọi `openDetailsTab(page, 'Details')`.
- **Sai chữ hoa/thường** (`'alerts'`): không khớp → "no "alerts" tab". Viết như app: `Alerts`.
- **Gọi trước khi mở hàng nào**: panel chưa có tab → chờ 15 s rồi fail. Mở hàng trước ([openGridRow](#/syntax/kit-open-grid-row)).
- **Kiểm tra tab bằng `toBeVisible` sau khi click**: tab luôn visible, kể cả khi chưa được chọn. Bằng chứng là class `selected`.
