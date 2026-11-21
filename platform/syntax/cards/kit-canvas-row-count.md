---
id: kit-canvas-row-count
title: canvasRowCount — đếm số hàng canvas đã vẽ, đọc thẳng từ pixel
cat: C
summary: Đọc dữ liệu ảnh của canvas trong trình duyệt, đánh dấu những dòng quét có "mực", gom theo chiều cao hàng 25 px và trả về số hàng đã vẽ — cách đếm cho bảng không có phân trang.
related: canvas-pixel-count, pw-canvas-image-data, pw-locator-evaluate, kit-total-row-count, canvas-retry-late-paint, pw-expect-poll, set, canvas-device-scale-factor
---

## Là gì

Bảng **Users** (Admin) là canvas và **không có thanh phân trang**, nên [totalRowCount](#/syntax/kit-total-row-count) chỉ trả `0`. Câu hỏi "bảng hiện bao nhiêu người dùng?" chỉ trả lời được bằng cách **nhìn pixel**: hàng nào có chữ thì có những điểm ảnh khác màu nền.

**`canvasRowCount`** làm đúng việc đó, trong trình duyệt: đọc mảng pixel của canvas, tìm những dòng quét (scanline — một hàng pixel ngang) có "mực", rồi quy mỗi dòng về số hàng `Math.floor(y / 25)`.

## Cú pháp

```ts
import { canvasRowCount } from '@utils/grid';

const painted: number = await canvasRowCount(widget(page, 'Users'));   // rows painted RIGHT NOW (no retry)
```

## Bên trong — từng bước

1. `canvas = scope.locator('canvas').first()`; chờ nó hiển thị (15 s).
2. [`canvas.evaluate((element, rowHeight) => …, CANVAS_ROW_HEIGHT)`](#/syntax/pw-locator-evaluate) — mọi phần sau chạy **trong trang**, với `rowHeight = 25`.
3. `getContext('2d').getImageData(0, 0, width, height).data` ([dữ liệu ảnh canvas](#/syntax/pw-canvas-image-data)): một mảng phẳng `[r, g, b, a, r, g, b, a, …]`, 4 số cho mỗi pixel.
4. Với mỗi dòng `y`: so từng pixel với **pixel đầu tiên của chính dòng đó**; chênh lệch `|Δr|+|Δg|+|Δb| > 60` → là mực. So với pixel đầu dòng (không phải với màu trắng) giúp các **sọc ngựa vằn** (zebra stripes — hàng chẵn lẻ khác màu nền) vẫn được coi là nền.
5. Tìm **thanh cuộn vẽ vào canvas**: một dòng trong 16 px cuối có mực trên hơn nửa chiều rộng → dừng đếm trước nó (trừ thêm 3 px).
6. Mỗi dòng có hơn 3 pixel mực → thêm `Math.floor(y / rowHeight)` vào một [Set](#/syntax/set) (tập không trùng lặp).
7. Trả `rows.size`.

Thuật toán trên một "canvas" giả — chạy được:

```ts try
const width = 20, rowHeight = 5;
// 3 painted rows of 5 px, then 2 blank rows; text = one dark pixel run in the middle of a line
const lines: number[][] = [];
for (let y = 0; y < 25; y += 1) {
  const bg = Math.floor(y / rowHeight) % 2 ? 240 : 255;        // zebra stripes
  const hasText = y < 15 && y % rowHeight === 2;
  lines.push(Array.from({ length: width }, (_, x) => (hasText && x > 4 && x < 15 ? 30 : bg)));
}
const inked = lines.map((line) => line.filter((v) => Math.abs(v - line[0]) * 3 > 60).length);
const rows = new Set<number>();
inked.forEach((count, y) => { if (count > 3) rows.add(Math.floor(y / rowHeight)); });
console.log('inked lines:', inked.join(','));
console.log('rows painted:', rows.size);   // 3
```

## Ví dụ

```ts
// The canvas paints late (usersPaintMs): poll, never read once.
await expect.poll(() => canvasRowCount(widget(page, 'Users')), {
  message: 'the users table never painted its 8 rows', timeout: 10_000,
}).toBe(8);
```

## Tự viết: `countPaintedRows` (C3-10) và `settledRowCount` (C3-11)

C3-10 cho bạn tự viết đúng thuật toán trên. C3-11 thêm một lớp: chờ số đếm **ổn định** — hai lần đọc cách nhau `quietMs` cho cùng một số **lớn hơn 0**:

```ts
async function settledRowCount(scope: Locator, { quietMs = 500, timeout = 15_000 } = {}): Promise<number> {
  const deadline = Date.now() + timeout;
  const seen: number[] = [await canvasRowCount(scope)];
  while (Date.now() < deadline) {
    await scope.page().waitForTimeout(quietMs);   // sampling rhythm, not a wait for the app
    const current = await canvasRowCount(scope);
    const previous = seen[seen.length - 1];
    seen.push(current);
    if (current === previous && current > 0) return current;   // a blank canvas is "stable" too: 0 = 0 is no answer
  }
  throw new Error(`the row count never settled: ${seen.join(', ')}`);
}
```

## Bẫy nó chặn giúp bạn

- **Bảng không phân trang**: vẫn đếm được.
- **Sọc ngựa vằn** không bị đếm thành hàng.
- **Thanh cuộn vẽ trong canvas** (`wideUsers`) không bị đếm thành hàng thứ 8.

## Lỗi hay gặp

- **Đọc một lần** ngay khi canvas hiện → `0` (canvas hiện trước khi vẽ). Dùng `expect.poll` hoặc `settledRowCount`.
- **Coi "ổn định ở 0" là đáp án** → một canvas trắng cũng ổn định. Yêu cầu `> 0`.
- **Đổi `deviceScaleFactor`**: canvas có kích thước pixel thật khác, chiều cao hàng không còn 25 → sai số đếm. Cố định tỉ lệ 1 ([deviceScaleFactor](#/syntax/canvas-device-scale-factor)).
- **Dùng nó để đếm cả bảng dài**: chỉ đếm hàng **đang hiển thị** (tối đa 8). Bảng có phân trang → dùng [totalRowCount](#/syntax/kit-total-row-count).
