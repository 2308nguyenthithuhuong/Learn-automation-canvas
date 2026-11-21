---
id: kit-wait-for-grid-body
title: waitForGridBody(scope, timeout?) — chờ grid yên và cho biết: có hàng hay rỗng
cat: C
summary: Chờ skeleton biến mất rồi chờ grid ổn định ở một trong hai trạng thái — đã vẽ canvas (true) hoặc báo "No results were found" (false); widget không có trên trang thì fail riêng, không bị coi là rỗng.
related: kit-widget, kit-open-grid-row, kit-select-dashboard, canvas-retry-late-paint, pw-expect-poll, pw-to-have-count, pw-get-by-text
---

## Là gì

Một grid canvas trải qua nhiều trạng thái trước khi dùng được:

| Trạng thái | Trông thế nào | Selector |
|---|---|---|
| `loading` | khung xám nhấp nháy (skeleton) | `GRID_SKELETON = '.data-table__skeleton'` |
| `blank` | skeleton đã đi, chưa có gì | (không có canvas, không có chữ) |
| `painted` | có hàng | `GRID_CANVAS = '.canvas-sheet canvas'` |
| `empty` | không hàng nào khớp | chữ `EMPTY_GRID = 'No results were found'` |
| `absent` | widget không có trên trang | scope khớp 0 phần tử |

**`waitForGridBody(scope)`** chờ tới khi grid ổn định ở `painted` hoặc `empty`, và **trả lời**: `true` = có hàng, `false` = rỗng. `absent` là lỗi riêng: "widget không có trên trang" khác hẳn "grid chưa vẽ".

**`waitForNoSkeleton(scope)`** chỉ làm bước đầu: chờ skeleton biến mất.

## Cú pháp

```ts
import { EMPTY_GRID, GRID_CANVAS, GRID_SKELETON, waitForGridBody, waitForNoSkeleton } from '@utils/loading';

waitForGridBody(scope: Locator | Page, timeout = 30_000): Promise<boolean>
waitForNoSkeleton(scope: Locator | Page, timeout = 30_000): Promise<void>

const hasRows = await waitForGridBody(widget(page, 'Sales Order Items'));
```

## Bên trong — từng bước

1. `waitForNoSkeleton(scope, timeout)` = `expect(scope.locator(GRID_SKELETON), 'the grid never finished loading').toHaveCount(0, { timeout })` ([toHaveCount](#/syntax/pw-to-have-count)).
2. Chuẩn bị `canvas = scope.locator(GRID_CANVAS)`, `empty = scope.getByText(EMPTY_GRID)` ([getByText](#/syntax/pw-get-by-text)).
3. [expect.poll](#/syntax/pw-expect-poll) một hàm trả **tên trạng thái**:
   - `scope.count() === 0` → `'absent'` (chỉ khi scope là Locator);
   - có canvas → `'painted'`; có chữ rỗng → `'empty'`; còn lại → `'blank'`.
4. `.toMatch(/^(painted|empty)$/)` với thông báo `the grid never settled ("absent" = the widget is not on the page)`. Khi fail, Playwright in giá trị cuối cùng — bạn thấy ngay grid kẹt ở `blank` hay `absent`.
5. Trả `(await canvas.count()) > 0`.

Vì sao poll một **tên** thay vì một `true/false`: thông báo lỗi cho biết grid đang ở đâu.

```ts try
function state(s: { present: number; canvas: number; empty: number }) {
  if (s.present === 0) return 'absent';
  if (s.canvas) return 'painted';
  if (s.empty) return 'empty';
  return 'blank';
}
const settled = (name: string) => /^(painted|empty)$/.test(name);
for (const s of [{ present: 1, canvas: 0, empty: 0 }, { present: 1, canvas: 1, empty: 0 }, { present: 1, canvas: 0, empty: 1 }, { present: 0, canvas: 0, empty: 0 }]) {
  console.log(state(s), settled(state(s)));
}
```

## Bản tự viết (bài luyện)

```ts
async function waitForGridBody(scope: Locator, timeout = 10_000): Promise<boolean> {
  await expect(scope.locator('.data-table__skeleton'), 'the grid never finished loading').toHaveCount(0, { timeout });
  const canvas = scope.locator('.canvas-sheet canvas');
  const empty = scope.getByText('No results were found');
  await expect.poll(async () => {
    if ((await scope.count()) === 0) return 'absent';
    if (await canvas.count()) return 'painted';
    if (await empty.count()) return 'empty';
    return 'blank';
  }, { message: 'the grid never settled ("absent" = the widget is not on the page at all)', timeout }).toMatch(/^(painted|empty)$/);
  return (await canvas.count()) > 0;
}
```

## Ví dụ

```ts
expect(await waitForGridBody(widget(page, 'Sales Order Items')), 'the grid painted no rows').toBe(true);

await page.goto('/?rows=0');
expect(await waitForGridBody(widget(page, 'Sales Order Items')), 'an empty grid says so').toBe(false);

// a widget that does not exist is an error, not an empty grid
await expect(waitForGridBody(widget(page, 'Missing Widget'), 3_000)).rejects.toThrow();
```

## Bẫy nó chặn giúp bạn

- **Skeleton đi rồi nhưng chưa vẽ** (`blank`): không trả về quá sớm.
- **Rỗng bị coi là lỗi, hoặc lỗi bị coi là rỗng**: rỗng là câu trả lời `false`; widget vắng mặt là một lỗi riêng.
- **Thông báo mù mờ**: lỗi luôn nói grid kẹt ở trạng thái nào.

## Lỗi hay gặp

- **Truyền `page` khi có nhiều grid**: `page` không có `count()`, nên không phát hiện `absent`, và canvas của widget khác cũng được tính. Truyền `widget(page, '…')`.
- **Nghĩ `true` = dữ liệu đã đầy đủ**: canvas có thể đã hiện nhưng chưa vẽ xong hàng. Thao tác trên hàng vẫn phải thử lại (xem [canvas vẽ muộn](#/syntax/canvas-retry-late-paint)) — `openGridRow` đã làm việc đó.
- **Chỉ chờ `canvas` visible**: grid rỗng không bao giờ có canvas → chờ tới hết giờ rồi fail với thông báo sai.
- **Bỏ qua giá trị trả về**: `await waitForGridBody(grid)` mà không kiểm tra → test tiếp tục với grid rỗng. Kiểm tra `expect(...).toBe(true)` khi bạn cần có hàng.
