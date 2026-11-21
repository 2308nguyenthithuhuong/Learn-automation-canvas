---
id: kit-total-row-count
title: totalRowCount — đọc tổng số hàng từ thanh phân trang "Row a - b out of N"
cat: C
summary: Đọc số N trong .pagination__info của grid; trả 0 khi không có thanh phân trang và KHÔNG chờ — hãy chờ grid trước, hoặc tự viết phiên bản chờ (paginationTotal).
related: kit-canvas-row-count, kit-wait-for-grid-body, regexp-exec, pw-to-have-text, canvas-pixel-count, conv-failure-messages
---

## Là gì

Canvas chỉ vẽ khoảng 8 hàng một lúc, nên không thể đếm hết hàng bằng mắt hay bằng pixel. Nhưng nhiều grid có **thanh phân trang** (pagination) bên dưới: `Row 1 - 8 out of 24`. Con số sau `out of` là **tổng số hàng** khớp filter — đó là cách nhanh nhất để trả lời "filter này cho ra bao nhiêu đơn?".

## Cú pháp

```ts
import { totalRowCount } from '@utils/grid';

const total: number = await totalRowCount(page, grid);   // scope optional: (page) = first bar on the page
```

## Bên trong — từng bước

1. `bar = (scope ?? page).locator('.pagination__info')`.
2. `bar.count()` bằng 0 → trả `0` (bảng không có thanh phân trang, ví dụ bảng Users).
3. `bar.first().innerText()` → ví dụ `"Row 1 - 8 out of 24"`.
4. Regex `/out of (\d+)/` lấy nhóm số → `Number(...)`; không khớp → `0`.

Không có bước chờ nào. Đọc lúc feed còn đang tải, thanh còn rỗng → cũng ra `0`.

Phần phân tích chuỗi — chạy được:

```ts try
const parse = (text: string) => Number(/out of (\d+)/.exec(text)?.[1] ?? 0);
console.log(parse('Row 1 - 8 out of 24'));   // 24
console.log(parse('Row 0 - 0 out of 0'));    // 0
console.log(parse(''));                       // 0  ← still loading looks the same as empty!
```

## Ví dụ

```ts
await waitForGridBody(grid);                         // wait first: totalRowCount does not
const total = await totalRowCount(page, grid);
expect(total, 'the Pending Confirmation filter should match 5 orders').toBe(5);
```

## Phiên bản tự viết: `paginationTotal` (chờ và phân biệt "không có thanh")

```ts
async function paginationTotal(scope: Locator): Promise<number> {
  await expect(scope, 'the widget is not on the page').toBeVisible({ timeout: 15_000 });
  const bar = scope.locator('.pagination__info');
  if ((await bar.count()) === 0) {
    throw new Error('this table has no pagination bar — count its rows another way (canvas pixels, API payload)');
  }
  // While rows are in flight the bar is empty: reading it now would say 0.
  await expect(bar.first(), 'the pagination bar never showed a total').toContainText(/out of \d+/, { timeout: 15_000 });
  return Number(/out of (\d+)/.exec(await bar.first().innerText())?.[1]);
}
```

Khác biệt: nó **chờ** chữ `out of <số>` xuất hiện (web-first, xem [toHaveText/toContainText](#/syntax/pw-to-have-text)) và **ném lỗi** khi bảng không có thanh — thay vì trả `0` gây hiểu lầm.

## Bẫy nó chặn giúp bạn

- Không phải đếm pixel cho những grid có phân trang.
- Đọc đúng tổng của **toàn bộ** kết quả, không chỉ 8 hàng đang thấy.

## Lỗi hay gặp

- **Đọc ngay sau khi mở/đổi filter** → `0` hoặc tổng của filter cũ. Chờ [`waitForGridBody`](#/syntax/kit-wait-for-grid-body) hoặc dùng `paginationTotal`.
- **Tin con số 0**: `0` có thể là "bảng rỗng", "chưa tải xong" hoặc "không có thanh". Muốn khẳng định rỗng, kiểm tra chữ `No results were found`.
- **Không truyền `scope`** trên dashboard nhiều widget → đọc thanh của widget khác.
- **Bảng không có phân trang** (Users) → dùng [canvasRowCount](#/syntax/kit-canvas-row-count) hoặc đếm từ payload API.
