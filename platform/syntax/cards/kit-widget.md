---
id: kit-widget
title: widget(page, title), soleGridWidget(page, dashboard) — tìm một widget theo tiêu đề chính xác
cat: C
summary: widget trả locator của app-widget-container có tiêu đề khớp CHÍNH XÁC title; soleGridWidget tra định nghĩa dashboard rồi trả widget grid duy nhất của nó, và từ chối khi dashboard có nhiều grid.
related: kit-find-dashboard, kit-select-dashboard, kit-wait-for-grid-body, pw-filter, pw-locator, pw-strict-mode, regexp, template-literal
---

## Là gì

Trên một dashboard có nhiều **widget**, mỗi widget là một `app-widget-container` có tiêu đề `.widget-header__title` (ví dụ "Sales Order Items", "Prioritized"). Mọi thao tác với grid (mở hàng, đếm hàng, lọc) phải **giới hạn trong đúng widget đó** — nếu không, `locator('canvas')` có thể khớp canvas của widget khác.

- **`widget(page, title)`** — locator của widget có tiêu đề **đúng bằng** `title` (không phải "chứa").
- **`soleGridWidget(page, dashboard)`** — khi bạn chỉ biết tên dashboard: tra định nghĩa ([findDashboard](#/syntax/kit-find-dashboard)) và trả về widget grid **duy nhất** của nó.

Kết quả là một **phạm vi** (scope): các helper khác nhận nó làm tham số `scope` / `grid`.

## Cú pháp

```ts
import { soleGridWidget, widget } from '@utils/grid';

widget(page: Page, title: string): Locator
soleGridWidget(page: Page, dashboard: string): Promise<Locator>

const grid = widget(page, 'SO');
const grid2 = await soleGridWidget(page, 'Sales Orders');   // the 'Sales Order Items' widget
```

## Bên trong — từng bước

`widget`:

1. `escapeRegExp(title)` — thêm `\` trước các ký tự đặc biệt của regex (`.`, `(`, `*`…).
2. `new RegExp(\`^\\s*${…}\\s*$\`)` — khớp **cả chuỗi**, cho phép khoảng trắng ở hai đầu.
3. `page.locator('app-widget-container').filter({ has: page.locator('.widget-header__title').filter({ hasText: regex }) })` ([filter](#/syntax/pw-filter)): "widget nào **có** một tiêu đề khớp".
4. Không chờ gì: locator chỉ là **mô tả**, được tìm lúc dùng ([locator](#/syntax/pw-locator)).

`soleGridWidget`:

1. `const { tableWidgetNames } = await findDashboard(page, dashboard)`.
2. Không đúng 1 → ném `Dashboard "<d>" has <n> grid widgets — name one with widget().`
3. `return widget(page, tableWidgetNames[0])`.

Vì sao cần neo `^…$`:

```ts try
const escapeRegExp = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const titles = ['SO', 'Sales Order Items', 'SO (archived)'];

const contains = titles.filter((t) => t.includes('SO'));
const exact = titles.filter((t) => new RegExp(`^\\s*${escapeRegExp('SO')}\\s*$`).test(t));
console.log('contains:', contains);   // ['SO', 'SO (archived)'] → strict mode violation
console.log('exact:', exact);         // ['SO']
console.log(escapeRegExp('SO (archived)'));   // SO \(archived\)
```

## Ví dụ

```ts
const grid = await soleGridWidget(page, 'Sales Orders');
await expect(grid.locator('.widget-header__title')).toHaveText('Sales Order Items');
expect(await waitForGridBody(grid), 'the grid painted no rows').toBe(true);

const kpi = widget(page, 'Prioritized');
await expect(kpi, 'the KPI tile is a widget too, but not a grid').toBeVisible();
await expect(kpi.locator('.pagination__info')).toHaveCount(0);
```

## Bẫy nó chặn giúp bạn

- **Tiêu đề chứa nhau** ("SO" nằm trong "SO (archived)"): khớp chính xác tránh [strict mode](#/syntax/pw-strict-mode) và tránh chọn nhầm widget.
- **Viết cứng tên grid**: `soleGridWidget` lấy tên từ định nghĩa, nên đổi tên grid không làm hỏng spec.
- **Dashboard có nhiều grid**: không đoán bừa — từ chối và bảo bạn gọi tên bằng `widget()`.

## Lỗi hay gặp

- **`page.locator('canvas')` không giới hạn**: trên dashboard nhiều widget sẽ khớp nhiều canvas. Luôn `widget(page, '…').locator('canvas')`.
- **Quên `await` với `soleGridWidget`**: nó là hàm async (gọi API). `widget` thì không cần `await`.
- **Gọi `soleGridWidget` khi vai trò không có dashboard đó** → lỗi từ `findDashboard` liệt kê dashboard của vai trò.
- **Nghĩ `widget()` chờ widget xuất hiện**: không. Chờ bằng assertion (`toBeVisible`) hoặc [waitForGridBody](#/syntax/kit-wait-for-grid-body).
