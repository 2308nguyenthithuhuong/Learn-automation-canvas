---
id: kit-select-dashboard
title: selectDashboard(page, name), dashboardPicker, waitForDashboardData — chuyển dashboard và chứng minh nó đứng vững
cat: C
summary: selectDashboard chọn dashboard trong ô chọn, rồi chứng minh URL và các widget đã vẽ đúng VÀ vẫn đúng vài giây sau; nếu bị vẽ đè thì điều hướng thẳng tới id của nó. waitForDashboardData chờ grid của dashboard vẽ hàng hoặc báo rỗng.
related: kit-find-dashboard, kit-widget, kit-wait-for-grid-body, kit-open-dashboard-grid, pw-expect-poll, pw-page-assertions, pw-filter, regexp
---

## Là gì

Ô chọn dashboard (`.dashboard-overview__controls .dashboard-picker`) có một bẫy có thật trong app doanh nghiệp: nếu bạn chuyển dashboard **quá sớm** sau khi app khởi động (trong khoảng 2,5 s), dashboard **mặc định** tải xong muộn (khoảng 1,8 s sau) và **vẽ đè** lên lựa chọn của bạn — trong khi **URL và nhãn vẫn giữ lựa chọn của bạn**. Một test chỉ kiểm tra URL hay nhãn sẽ pass rồi đọc nhầm grid.

- **`dashboardPicker(page)`** — locator của ô chọn (để tự đọc nhãn: `dashboardPicker(page).locator('button.dropdown-toggle')`).
- **`selectDashboard(page, name)`** — chuyển và **chứng minh** dashboard đứng vững.
- **`waitForDashboardData(page, name, timeout?, gridName?)`** — chờ grid của dashboard đã vẽ hàng (`painted`) hoặc báo rỗng (`empty`).

## Cú pháp

```ts
import { dashboardPicker, selectDashboard, waitForDashboardData } from '@utils/dashboard';

dashboardPicker(page: Page): Locator
selectDashboard(page: Page, name: string): Promise<void>
waitForDashboardData(page: Page, name: string, timeout = 30_000, gridName?: string): Promise<void>

await selectDashboard(page, 'Purchase Orders');
await waitForDashboardData(page, 'Purchase Orders');
```

## Bên trong — từng bước

`selectDashboard`:

1. `target = await findDashboard(page, name)` — lấy `id` và tên các widget từ API ([findDashboard](#/syntax/kit-find-dashboard)).
2. **`isShowing(target)`**: đúng khi `dashboardId` trong URL bằng `target.id` **và** mọi tiêu đề `.widget-header__title` đang vẽ đều thuộc `target.widgetNames`.
3. Nếu chưa hiển thị:
   - chờ nút `button.dropdown-toggle` của ô chọn hiện (15 s);
   - bấm nó nếu `aria-expanded` chưa là `'true'`;
   - các mục `a.dropdown-item` mount muộn → chờ đúng 1 mục khớp `^\s*<name>\s*$` (tên đã qua `escapeRegExp`);
   - bấm, rồi `expect(page).toHaveURL(/dashboardId=<id>/)` ([page assertions](#/syntax/pw-page-assertions)).
4. **`settles(target, 8_000)`**: [expect.poll](#/syntax/pw-expect-poll) tới khi `isShowing` đúng, **rồi** kiểm tra lại mỗi 300 ms trong 3 s — nếu ở bất kỳ lần nào không còn đúng (bị vẽ đè) → `false`.
5. Không đứng vững → `page.goto('/ops/dashboard?dashboardId=<id>')` và `settles(target, 15_000)` lần nữa. Vẫn không → ném `Dashboard "<name>" never rendered. Showing: <các widget đang vẽ>`.

`waitForDashboardData`:

1. `findDashboard` → tên grid (`gridName` hoặc grid đầu tiên trong `tableWidgetNames`); không có grid → ném.
2. Widget: `app-widget-container` có tiêu đề khớp chính xác tên grid.
3. Poll trạng thái: có skeleton `.data-table__skeleton` → `'loading'`; có canvas → `'painted'`; có chữ `No results were found` → `'empty'`; không gì cả → `'blank'`. Chờ tới `painted` hoặc `empty`, thông báo `dashboard "<name>" never finished loading`.

## Ví dụ

```ts
test('switch dashboards and prove each switch held', async ({ page }) => {
  await openAuthenticatedApp(page);

  const info = await findDashboard(page, 'Purchase Orders');
  await selectDashboard(page, 'Purchase Orders');
  const rendered = (await page.locator('.widget-header__title').allInnerTexts()).map((t) => t.trim());
  expect(rendered, 'the page should render the Purchase Orders widgets').toEqual(info.widgetNames);

  const grid = await soleGridWidget(page, 'Purchase Orders');
  expect(await waitForGridBody(grid)).toBe(true);
});
```

Chỉ đọc nhãn (ví dụ dashboard mặc định của vai trò Read Only):

```ts
await expect(dashboardPicker(page).locator('button.dropdown-toggle')).toHaveText('Sales Orders');
```

## Bẫy nó chặn giúp bạn

- **Dashboard mặc định vẽ đè (race)**: kiểm tra lại trong 3 s sau khi tưởng là xong; nếu bị đè thì vào thẳng bằng id.
- **URL/nhãn nói dối**: bằng chứng là **các widget đang vẽ** khớp định nghĩa, không phải nhãn.
- **Mục của ô chọn mount muộn**: chờ đúng một mục rồi mới bấm.
- **Tên có ký tự đặc biệt** (`(`, `.`): được escape trước khi đưa vào regex.

## Lỗi hay gặp

- **Kiểm tra `toHaveURL` rồi coi là xong**: pass ngay cả khi dashboard mặc định đã vẽ đè. Dùng `selectDashboard`.
- **`waitForTimeout(3000)` "cho chắc"**: lúc nhanh thì phí, lúc chậm thì vẫn thiếu. Helper kiểm tra điều kiện, không ngủ.
- **Gọi `waitForDashboardData` cho dashboard nhiều grid mà không truyền `gridName`**: nó chờ grid **đầu tiên**. Truyền tên grid bạn cần.
- **Nghĩ `waitForDashboardData` = "có hàng"**: `empty` cũng làm nó trả về. Muốn biết có hàng hay không, dùng [waitForGridBody](#/syntax/kit-wait-for-grid-body) (trả `true`/`false`).
