---
id: pw-canvas-image-data
title: getImageData — đọc pixel của một <canvas>
cat: B
summary: Hàm của trình duyệt trả về mảng màu RGBA của từng pixel trên canvas; chạy qua locator.evaluate để đếm xem canvas đã vẽ gì.
related: pw-locator-evaluate, pw-evaluate, pw-expect-poll, pw-bounding-box
---

## Là gì

Một **`<canvas>`** là một tấm "bảng vẽ": app vẽ chữ và ô lên đó bằng code, nên **không có phần tử DOM** nào cho từng hàng — locator không nhìn thấy chữ bên trong. Muốn biết canvas đã vẽ chưa, vẽ mấy hàng, bạn phải **đọc pixel**.

`CanvasRenderingContext2D.getImageData(x, y, w, h)` là hàm có sẵn của trình duyệt. Nó trả về một object có `data`: một mảng số **dài `w × h × 4`**, mỗi pixel 4 số liền nhau: **R, G, B, A** (đỏ, xanh lá, xanh dương, độ trong suốt), mỗi số từ 0 đến 255. Vì là API của trình duyệt, bạn gọi nó **bên trong** [locator.evaluate](#/syntax/pw-locator-evaluate).

## Cú pháp

```ts
const result = await canvasLocator.evaluate((el, arg) => {
  const canvas = el as HTMLCanvasElement;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas has no 2d context');
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  // pixel (x, y) starts at index (y * canvas.width + x) * 4
  return /* a number / array computed from pixels */;
}, arg);
```

## Ví dụ

### 1. Đếm số hàng đã vẽ (rút gọn)

```ts
const ROW_HEIGHT = 25;
const painted = await page.locator('canvas').first().evaluate((el, rowHeight) => {
  const c = el as HTMLCanvasElement;
  const px = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  const rows = new Set<number>();
  for (let y = 0; y < c.height; y += 1) {
    const line = y * c.width * 4;
    let ink = 0;
    for (let x = 0; x < c.width; x += 1) {
      const p = line + x * 4;
      // differs from the line's first pixel → something is drawn here
      if (Math.abs(px[p] - px[line]) + Math.abs(px[p + 1] - px[line + 1]) + Math.abs(px[p + 2] - px[line + 2]) > 60) ink += 1;
    }
    if (ink > 3) rows.add(Math.floor(y / rowHeight));
  }
  return rows.size;
}, ROW_HEIGHT);
```

Canvas vẽ dần, nên đọc một lần có thể ra 0. Gói hàm đếm lại và chờ: `await expect.poll(() => countPaintedRows(scope), { timeout: 10_000 }).toBe(8)` (xem [expect.poll](#/syntax/pw-expect-poll)).

### 2. Phần tính toán chạy được ở đây — thử ngay

Dưới đây giả lập một canvas 4×3 pixel: hàng 0 trắng, hàng 1 có chữ đen, hàng 2 trắng.

```ts try
const width = 4, height = 3;
const W = [255, 255, 255, 255], K = [0, 0, 0, 255];
const data = [...W, ...W, ...W, ...W,   ...W, ...K, ...K, ...W,   ...W, ...W, ...W, ...W];

function pixelAt(x: number, y: number) {
  const i = (y * width + x) * 4;
  return data.slice(i, i + 4);
}
console.log('pixel (1,1) =', pixelAt(1, 1));   // [0, 0, 0, 255]

for (let y = 0; y < height; y += 1) {
  let ink = 0;
  for (let x = 0; x < width; x += 1) if (pixelAt(x, y)[0] < 128) ink += 1;
  console.log(`line ${y}: ${ink} dark pixel(s)`);
}
```

## Lỗi hay gặp

- **Quên nhân 4**: chỉ số của pixel (x, y) là `(y * width + x) * 4`, không phải `y * width + x`.
- **Dùng kích thước CSS thay vì kích thước canvas**: `canvas.width/height` là số pixel thật của bảng vẽ; có thể khác kích thước hiển thị (`boundingBox`) khi `deviceScaleFactor` ≠ 1.
- **So với màu trắng tuyệt đối**: nền có thể là sọc xen kẽ (zebra) hoặc xám nhạt. So với pixel đầu dòng và dùng một ngưỡng (ví dụ chênh > 60), như ví dụ 1.
- **Đọc một lần ngay sau khi mở trang**: canvas chưa vẽ → kết quả 0. Dùng `expect.poll`.
- **Gọi `getImageData` trong Node**: không tồn tại ở đó; phải nằm trong `evaluate`.
