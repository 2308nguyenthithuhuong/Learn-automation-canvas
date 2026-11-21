---
id: kit-find-dashboard
title: findDashboard(page, name) — định nghĩa của dashboard, hỏi từ API
cat: C
summary: Tra dashboard theo tên qua API ops/dashboards và trả về { id, name, widgetNames, tableWidgetNames }; ném lỗi kèm danh sách dashboard mà vai trò này có khi không tìm thấy đúng một.
related: kit-select-dashboard, kit-widget, kit-api-get-send, kit-open-dashboard-grid, array-filter, array-map
---

## Là gì

Một dashboard gồm nhiều **widget** (ô trên màn hình): ô số liệu (KPI), grid… Giao diện cho bạn thấy **nhãn** trong ô chọn dashboard, nhưng nhãn có thể sai lúc app đang tải (xem [selectDashboard](#/syntax/kit-select-dashboard)). **Sự thật** là định nghĩa dashboard mà server trả về.

**`findDashboard(page, name)`** gọi API `ops/dashboards` (danh sách dashboard **của vai trò hiện tại**) và trả về:

| Trường | Ví dụ cho "Sales Orders" |
|---|---|
| `id` | `'dash-so'` — dùng trong URL `?dashboardId=` |
| `name` | `'Sales Orders'` |
| `widgetNames` | `['Prioritized', 'Sales Order Items']` — mọi widget |
| `tableWidgetNames` | `['Sales Order Items']` — chỉ các grid (`type === 'TableWidget'`) |

## Cú pháp

```ts
import { findDashboard, type DashboardInfo } from '@utils/dashboard';

findDashboard(page: Page, name: string): Promise<DashboardInfo>

const info = await findDashboard(page, 'Sales Orders');
info.tableWidgetNames;   // ['Sales Order Items']
```

## Bên trong — từng bước

1. `apiGet(page, 'ops/dashboards')` ([apiGet](#/syntax/kit-api-get-send)); `!response.ok()` → ném `dashboard lookup failed: <mã>`.
2. `(await response.json()).value` — mảng `{ id, name, widgets: [{ name, type }] }`.
3. `list.filter(d => d.name === name)` — so **chính xác** tên ([filter](#/syntax/array-filter)).
4. Kết quả không phải đúng 1 → ném `Expected one dashboard named "<name>"; this role has: <danh sách>`.
5. Tạo kết quả: `widgetNames = widgets.map(w => w.name)`, `tableWidgetNames` = chỉ các widget `TableWidget` ([map](#/syntax/array-map)).

```ts try
const list = [
  { id: 'dash-my', name: 'My Overview', widgets: [{ name: 'SO', type: 'TableWidget' }] },
  { id: 'dash-so', name: 'Sales Orders', widgets: [{ name: 'Prioritized', type: 'KpiWidget' }, { name: 'Sales Order Items', type: 'TableWidget' }] },
];
const found = list.filter((d) => d.name === 'Sales Orders');
const d = found[0];
console.log({
  id: d.id,
  widgetNames: d.widgets.map((w) => w.name),
  tableWidgetNames: d.widgets.filter((w) => w.type === 'TableWidget').map((w) => w.name),
});
console.log(list.filter((d) => d.name === 'Sales Order').length);   // 0 → would throw, listing the names
```

## Ví dụ

```ts
await test.step('read the dashboard definition from the API', async () => {
  const info = await findDashboard(page, 'Sales Orders');
  console.log(`widgets: ${info.widgetNames.join(', ')} | grids: ${info.tableWidgetNames.join(', ')}`);
  expect(info.tableWidgetNames, 'Sales Orders should have exactly one grid widget').toEqual(['Sales Order Items']);
});

// Prove the page renders what the definition says:
const rendered = (await page.locator('.widget-header__title').allInnerTexts()).map((t) => t.trim());
expect(rendered, 'the page should render the Sales Orders widgets').toEqual(info.widgetNames);
```

## Bẫy nó chặn giúp bạn

- **Tin nhãn của ô chọn**: nhãn có thể giữ lựa chọn của bạn trong khi màn hình đã bị dashboard mặc định vẽ đè. Định nghĩa từ API cho biết phải thấy widget nào để kiểm chứng.
- **Vai trò không có dashboard đó**: lỗi liệt kê những gì vai trò này thực sự có — biết ngay là do vai trò, không phải do app hỏng.

## Lỗi hay gặp

- **Sai một chữ trong tên** (`'Sales Order'`) → lỗi "Expected one dashboard named…". Đọc danh sách trong thông báo và sửa.
- **Gọi trước `openAuthenticatedApp`** → không có token, API lỗi.
- **Nghĩ nó chuyển dashboard**: không — nó chỉ **đọc**. Muốn chuyển, dùng [selectDashboard](#/syntax/kit-select-dashboard).
- **Gọi sau khi đổi vai trò mà dùng kết quả cũ**: danh sách phụ thuộc vai trò; gọi lại sau `switchRole`.
