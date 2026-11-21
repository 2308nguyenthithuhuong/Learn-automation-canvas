---
id: pw-locator-evaluate
title: locator.evaluate / evaluateAll — chạy code trên đúng phần tử tìm được
cat: B
summary: evaluate chạy một hàm với MỘT phần tử của locator, evaluateAll chạy với MẢNG mọi phần tử; dùng để đọc thứ không phải chữ như màu nền, thuộc tính, pixel.
related: pw-evaluate, pw-canvas-image-data, pw-locator, pw-text-content, array-map
---

## Là gì

[page.evaluate](#/syntax/pw-evaluate) chạy code trong trình duyệt nhưng bạn phải tự tìm phần tử. **`locator.evaluate(fn)`** làm gọn hơn: Playwright tìm phần tử theo locator (có chờ như mọi locator), rồi gọi `fn(element)` trong trình duyệt với chính phần tử đó.

- **`locator.evaluate(fn, arg?)`** — locator phải trỏ tới **đúng một** phần tử; `fn` nhận phần tử đó.
- **`locator.evaluateAll(fn, arg?)`** — `fn` nhận **mảng** tất cả phần tử khớp (có thể rỗng, không chờ).

Tester cần nó khi thông tin không nằm trong chữ: màu của một ô (ô âm tô đỏ), một thuộc tính `data-*`, kích thước thật, pixel trên `<canvas>`.

## Cú pháp

```ts
const value  = await locator.evaluate((el) => đọcGìĐóTừ(el));
const value  = await locator.evaluate((el, arg) => …, arg);          // one extra value from Node
const values = await locator.evaluateAll((els) => els.map((el) => …));
```

- `getComputedStyle(el)` (hàm có sẵn của trình duyệt) trả về **style cuối cùng** mà trình duyệt áp dụng, ví dụ `getComputedStyle(el).backgroundColor` → `'rgb(220, 38, 38)'`.

## Ví dụ

### 1. Màu của chú thích (legend) và màu của từng ô

```ts
// One element: the swatch next to "Below zero" in the legend
const swatch = page.locator('.legend-item', { hasText: 'Below zero' }).locator('.legend-swatch');
const belowZero = await swatch.evaluate((el) => getComputedStyle(el).backgroundColor);

// Many elements: every cell of one row, in column order
const colours = await page
  .locator('.projection tr[data-material="102047"] td')
  .evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).backgroundColor));

const headers = await page.locator('.projection thead th').allTextContents();
const weeks = headers.filter((_, i) => colours[i] === belowZero);
expect(weeks).toEqual(['W04', 'W07']);
```

Ý tưởng: **so màu với màu của chú thích**, không ghi cứng `'rgb(220, 38, 38)'` — nếu app đổi bảng màu, test vẫn đúng.

### 2. Phần ghép mảng chạy được ở đây — thử ngay

```ts try
// What evaluateAll + allTextContents would give you:
const headers = ['Material', 'Target', 'W01', 'W02', 'W03', 'W04'];
const colours = ['rgb(255, 255, 255)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)',
                 'rgb(220, 38, 38)', 'rgb(255, 255, 255)', 'rgb(220, 38, 38)'];
const belowZero = 'rgb(220, 38, 38)';
const weeks = headers.filter((_, i) => colours[i] === belowZero);
console.log(weeks);   // [ 'W02', 'W04' ]
```

### 3. Truyền tham số: `evaluate(fn, arg)`

```ts
const ROW_HEIGHT = 25;
const rows = await page.locator('canvas').first().evaluate((el, rowHeight) => {
  const canvas = el as HTMLCanvasElement;
  return Math.floor(canvas.height / rowHeight);
}, ROW_HEIGHT);
```

Đọc pixel trên canvas: xem [getImageData](#/syntax/pw-canvas-image-data).

### 4. Đọc thuộc tính

```ts
const ids = await page.locator('tbody tr').evaluateAll((rows) => rows.map((r) => r.getAttribute('data-id')));
```

## Lỗi hay gặp

- **`evaluate` trên locator khớp nhiều phần tử** → `strict mode violation`. Thu hẹp bằng [first/nth](#/syntax/pw-first-nth) hoặc dùng `evaluateAll`.
- **Nghĩ `evaluateAll` sẽ chờ phần tử xuất hiện**: không. Nếu bảng chưa vẽ xong, bạn nhận mảng rỗng `[]`. Chờ trước bằng `await expect(row).toBeVisible()` hoặc bọc bằng [expect.poll](#/syntax/pw-expect-poll).
- **So màu dạng hex**: `getComputedStyle` trả `rgb(…)`/`rgba(…)`, không phải `#dc2626`. So với một màu đọc cùng cách.
- **Dùng biến của Node trong `fn`** mà không truyền qua `arg` → `ReferenceError`. Giống [page.evaluate](#/syntax/pw-evaluate).
- **Đọc `el.style.backgroundColor`**: chỉ đọc style viết trực tiếp trên thẻ, thường rỗng khi màu đến từ CSS. Dùng `getComputedStyle(el)`.
