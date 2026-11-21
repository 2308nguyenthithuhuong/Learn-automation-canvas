---
id: canvas-pixel-count
title: Đếm hàng bằng pixel — khi bảng canvas không có thanh phân trang
cat: C
summary: Đọc ảnh của canvas bằng getImageData, đánh dấu những dòng quét có "mực", gom theo chiều cao 25 px để ra số hàng đã vẽ; bỏ qua thanh cuộn vẽ trong canvas.
related: kit-canvas-row-count, kit-total-row-count, pw-canvas-image-data, pw-locator-evaluate, canvas-coordinates, kit-holds-for
---

## Là gì

Muốn biết grid có bao nhiêu hàng, cách dễ nhất là đọc thanh phân trang "Row 1 - 8 out of 24" ([`totalRowCount`](#/syntax/kit-total-row-count)). Nhưng có bảng **không có** thanh này (ví dụ bảng Users của trang Admin), và dữ liệu lại là pixel. Khi đó chỉ còn cách **nhìn ảnh**: đếm có bao nhiêu dải 25 px có chữ.

Ý tưởng, chạy **trong trình duyệt** bằng [`locator.evaluate`](#/syntax/pw-locator-evaluate):

1. `canvas.getContext('2d').getImageData(0, 0, width, height)` → mảng màu của mọi điểm ảnh (4 số mỗi điểm: đỏ, xanh lá, xanh dương, độ trong).
2. Với mỗi **dòng quét** (một hàng pixel ngang), so từng điểm với **điểm đầu tiên của chính dòng đó**. Điểm khác màu nhiều → "mực" (chữ, đường kẻ). Vì so với chính dòng đó, sọc nền xen kẽ (zebra) không bị tính là mực.
3. Dòng có hơn vài điểm mực → thuộc hàng `Math.floor(y / 25)`. Đếm số hàng khác nhau.
4. Một dòng gần như **toàn mực** ở dải dưới cùng = thanh cuộn vẽ trong canvas → dừng đếm trước nó.

## Cú pháp

```ts
const rows = await canvas.evaluate((element, rowHeight) => {
  const c = element as HTMLCanvasElement;
  const pixels = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  // ... count inked scanlines, bucket by rowHeight ...
  return count;
}, 25);
```

Trong spec, dùng [`canvasRowCount(scope)`](#/syntax/kit-canvas-row-count). Về API ảnh, xem [pw-canvas-image-data](#/syntax/pw-canvas-image-data).

## Ví dụ — thuật toán trên một "ảnh" nhỏ

```ts try
// A fake 10-px-wide canvas, 3 rows of 5 px each, 0 = background, 1 = ink.
const ROW = 5;
const image: number[][] = [
  [0,0,0,0,0,0,0,0,0,0], [0,1,1,0,1,1,1,0,0,0], [0,1,1,0,1,0,1,0,0,0], [0,0,0,0,0,0,0,0,0,0], [0,0,0,0,0,0,0,0,0,0],  // row 0: text
  [0,0,0,0,0,0,0,0,0,0], [0,1,1,1,0,1,1,0,0,0], [0,0,0,0,0,0,0,0,0,0], [0,0,0,0,0,0,0,0,0,0], [0,0,0,0,0,0,0,0,0,0],  // row 1: text
  [0,0,0,0,0,0,0,0,0,0], [0,0,0,0,0,0,0,0,0,0], [1,1,1,1,1,1,1,1,1,0], [0,0,0,0,0,0,0,0,0,0], [0,0,0,0,0,0,0,0,0,0],  // a scrollbar
];
const height = image.length, width = image[0].length;
const inked = image.map((line) => line.filter((p) => p !== line[0]).length);   // compare with the line's own first pixel

const track = inked.findIndex((n, y) => y >= height - 5 && n > width * 0.5);   // near-full-width line at the bottom
const end = track === -1 ? height : Math.max(0, track - 1);
const rows = new Set<number>();
for (let y = 0; y < end; y += 1) if (inked[y] > 1) rows.add(Math.floor(y / ROW));
console.log('inked per scanline:', inked.join(' '));
console.log('rows painted:', rows.size);   // 2 — the scrollbar is not a row
```

## Khi nào dùng / khi nào không

- **Dùng** khi bảng không có thanh phân trang, không có API đếm, và chỉ có tối đa một màn hình hàng.
- **Không dùng** khi có cách đọc từ DOM hoặc dữ liệu: thanh phân trang, feed ([canvas-feed-projection](#/syntax/canvas-feed-projection)), payload HTTP. Pixel là phương án cuối.
- Chỉ đếm được hàng **nhìn thấy**: canvas 8 hàng sẽ không bao giờ đếm ra 24.

## Lỗi hay gặp

- **Đếm ngay khi canvas vừa hiện** → 0 (chưa vẽ) hoặc một nửa. Đọc lại cho tới khi hai lần đọc liền nhau **bằng nhau và khác 0** ("settled").
- **So mọi điểm với màu trắng cố định** → sọc nền xám bị tính là mực, mỗi hàng trống thành một hàng.
- **Quên thanh cuộn** vẽ trong canvas → thừa một hàng.
- **`getImageData` dùng pixel thật** (`c.width`, `c.height`), không phải CSS pixel. Ở `deviceScaleFactor` khác 1, một hàng không còn cao 25 điểm ảnh ([canvas-device-scale-factor](#/syntax/canvas-device-scale-factor)).
- **Trả về chính Set** từ `evaluate` → không truyền được qua ranh giới trình duyệt/Node một cách có ích. Trả về số (`rows.size`).
