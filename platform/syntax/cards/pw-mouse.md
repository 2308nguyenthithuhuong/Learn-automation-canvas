---
id: pw-mouse
title: page.mouse — bấm, bấm đúp, di chuyển, cuộn bằng toạ độ
cat: B
summary: Điều khiển chuột theo toạ độ điểm ảnh trên trang (click, dblclick, move, wheel, down/up); cần cho canvas, nơi không có phần tử để locator tìm.
related: pw-bounding-box, pw-click, pw-hover, pw-test-use, pw-to-pass
---

## Là gì

Locator chỉ tìm được **phần tử HTML**. Một lưới vẽ trên **canvas** (một bức ảnh mà JavaScript tô từng điểm) không có dòng hay ô nào bên trong để tìm — chỉ có pixel. Để "bấm vào dòng 3", bạn phải bấm vào **toạ độ** nơi dòng 3 được vẽ.

**`page.mouse`** là con chuột ảo, làm việc bằng toạ độ **(x, y)** tính bằng điểm ảnh CSS, gốc **(0, 0) ở góc trên-trái** của vùng hiển thị trang: `x` tăng sang phải, `y` tăng xuống dưới. Thường bạn lấy toạ độ từ [`boundingBox()`](#/syntax/pw-bounding-box) của canvas rồi cộng thêm khoảng cách.

## Cú pháp

```ts
await page.mouse.click(x, y);                          // bấm trái
await page.mouse.click(x, y, { button: 'right' });     // bấm phải
await page.mouse.dblclick(x, y);                       // bấm đúp
await page.mouse.move(x, y);                           // di chuyển (hover)
await page.mouse.move(x, y, { steps: 10 });            // di chuyển qua 10 bước (cho kéo thả)
await page.mouse.wheel(deltaX, deltaY);                // cuộn: deltaY > 0 cuộn xuống, deltaX > 0 sang phải
await page.mouse.down(); await page.mouse.up();        // nhấn / thả (kéo thả)
```

Khác với `locator.click()`, `page.mouse` **không tự chờ** gì cả: nó bấm ngay vào điểm đó, có gì ở đó thì nhận.

## Ví dụ

Mở dòng 0 và dòng 2 của lưới canvas (mỗi dòng cao 25 px, tâm dòng đầu cách mép trên 15 px):

```ts
const canvas = page.locator('.canvas-sheet canvas');
await expect(canvas).toBeVisible();                     // chờ ở đây, vì mouse không chờ
const box = await canvas.boundingBox();
if (!box) throw new Error('the grid canvas has no bounding box');

await page.mouse.dblclick(box.x + 120, box.y + 15 + 0 * 25);
await expect(subject).toHaveText('SO-10001');
await page.mouse.dblclick(box.x + 120, box.y + 15 + 2 * 25);
await expect(subject).toHaveText('SO-10003');
```

Menu ngữ cảnh, rê chuột và cuộn:

```ts
await page.mouse.click(box.x + 120, box.y + 15 + 3 * 25, { button: 'right' });
await page.getByRole('link', { name: 'Show Actions' }).click();

await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);  // đặt chuột lên lưới
await page.mouse.wheel(0, 200);     // cuộn xuống 200 px
await page.mouse.wheel(1200, 0);    // cuộn sang phải
```

Tính toạ độ của dòng — phần này chạy được:

```ts try
const box = { x: 40, y: 180, width: 900, height: 200 };
const ROW_HEIGHT = 25;
const rowY = (row: number) => box.y + 15 + row * ROW_HEIGHT;

for (const row of [0, 1, 2, 7]) console.log(`row ${row} → y = ${rowY(row)}`);
console.log('centre:', box.x + box.width / 2, box.y + box.height / 2);
console.log('row 8 inside canvas?', rowY(8) < box.y + box.height);   // false → phải cuộn trước
```

## Lỗi hay gặp

- **Quên `await` hoặc không chờ canvas hiển thị**: `page.mouse` không tự chờ; bấm trước khi lưới vẽ xong là bấm vào khoảng trống. Luôn `await expect(canvas).toBeVisible()` và đọc `boundingBox()` ngay trước khi bấm.
- **Dùng toạ độ cứng** (`page.mouse.click(160, 195)`): đổi kích thước cửa sổ là lệch. Tính từ `boundingBox()`.
- **Lệch dòng vì tỉ lệ màn hình**: toạ độ đo ở tỉ lệ 1x; máy có `deviceScaleFactor` khác có thể làm lưới vẽ khác. Cố định bằng `test.use({ deviceScaleFactor: 1 })` (xem [pw-bounding-box](#/syntax/pw-bounding-box)).
- **Cuộn mà chuột không nằm trên lưới**: `wheel` cuộn phần tử **dưới con trỏ**. `move` vào giữa canvas trước.
- **Nhầm hướng cuộn**: `wheel(0, 200)` cuộn **xuống**, `wheel(0, -200)` cuộn lên; `wheel(200, 0)` sang phải.
- **Bấm đúng toạ độ nhưng app chưa xử lý xong**: sau mỗi cú bấm, khẳng định kết quả (`toHaveText`) trước khi bấm tiếp. Khi cả bước có thể cần làm lại, bọc trong [toPass](#/syntax/pw-to-pass).
