# C4-01 — Tìm grid widget duy nhất của dashboard

Một **dashboard** (bảng điều khiển) gồm nhiều **widget** (ô nội dung): KPI tile hiện một con số, grid hiện bảng dữ liệu. Trên dashboard "Sales Orders" của Ops app, widget **đầu tiên** là KPI tile "Prioritized", còn grid "Sales Order Items" nằm **sau** nó.

Lấy `app-widget-container` đầu tiên chỉ là **đoán**. Hôm nay đoán đúng, mai layout đổi là test hỏng. Muốn biết widget nào là grid thì hỏi **định nghĩa** của dashboard, tức API `ops/dashboards`. Ở đó mỗi widget có `type`, và grid có type `TableWidget`.

## Helper

| Helper | Làm gì |
|---|---|
| [C] `findDashboard(page, name)` (`@utils/dashboard`) | Gọi API có bearer token, trả về `{ id, name, widgetNames, tableWidgetNames }`. Báo lỗi nếu role hiện tại không có đúng một dashboard tên đó |
| [C] `widget(page, title)` (`@utils/grid`) | Locator của widget có tiêu đề **đúng bằng** `title` |
| [C] `soleGridWidget(page, dashboard)` (`@utils/grid`) | Gộp hai helper trên: tìm grid **duy nhất** của dashboard rồi trả về `widget(...)` của nó. Báo lỗi nếu dashboard có 0 hoặc nhiều grid |

```ts
const info = await findDashboard(page, 'Sales Orders');
console.log(info.tableWidgetNames);          // ['Sales Order Items']

const grid = await soleGridWidget(page, 'Sales Orders');
await expect(grid.locator('.widget-header__title')).toHaveText('Sales Order Items');
```

> `soleGridWidget` trả về một **Locator** nên phải `await` (nó gọi API). Nếu dashboard có hai grid, helper từ chối đoán và bảo bạn dùng `widget(page, '<tên>')`.

## Đề bài

Spec đã mở sẵn dashboard Sales Orders (đã đăng nhập).

1. Bước 1: gọi `findDashboard(page, 'Sales Orders')`, `console.log` danh sách widget (phải có chữ `Sales Order Items`), và kiểm tra `tableWidgetNames` đúng bằng `['Sales Order Items']`.
2. Bước 2: thay `page.locator('app-widget-container').first()` bằng `soleGridWidget(page, 'Sales Orders')`. Grid phải có 20 hàng (bộ lọc chung chỉ giữ material chứa `1020`).
3. Dùng `widget(page, 'Prioritized')` để kiểm tra KPI tile hiện ra và **không** có `.pagination__info`.

## Kiểm tra ẩn

- Dashboard Sales Orders đã được mở.
- Test in ra danh sách widget đọc từ API.
- Không chọn widget theo vị trí (`.first()`, `.nth()`, `.last()`).
