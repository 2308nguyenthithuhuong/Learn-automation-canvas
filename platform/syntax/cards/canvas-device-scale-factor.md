---
id: canvas-device-scale-factor
title: deviceScaleFactor — vì sao toạ độ hàng lệch trên máy khác
cat: C
summary: Ở tỉ lệ hiển thị khác 1, app co grid lại nên một hàng không còn cao 25 px và cú bấm "hàng 3" rơi vào hàng 4; cố định test.use({ deviceScaleFactor: 1 }) cho spec bấm theo toạ độ.
related: pw-bounding-box, pw-test-use, pw-config, canvas-coordinates, canvas-verify-dom, kit-open-grid-row
---

## Là gì

**`deviceScaleFactor`** là số điểm ảnh **thật** của màn hình ứng với một điểm ảnh CSS: màn hình thường 1, laptop phóng to 125% là 1.25, màn hình mật độ cao là 2.

Công thức `box.y + 15 + row * 25` ([canvas-coordinates](#/syntax/canvas-coordinates)) dựa trên một **giả định**: mỗi hàng cao đúng 25 CSS pixel. Nhiều app canvas đọc `window.devicePixelRatio` để tự tính kích thước, và khi tỉ lệ khác 1 thì vẽ hàng **thấp hơn** (ví dụ khoảng 20 px). Kết quả: cú bấm "hàng 3" rơi vào **hàng 4**. Không có lỗi nào báo, test chỉ lặng lẽ thao tác sai hàng. Chuyện này hay gặp trên máy ảo không có GPU thật, nơi trình duyệt báo một tỉ lệ lạ.

Cách chữa: **cố định** tỉ lệ cho mọi spec bấm theo toạ độ, bằng [`test.use`](#/syntax/pw-test-use) ở đầu file hoặc trong [`playwright.config.ts`](#/syntax/pw-config) cho cả project (thường kèm một viewport cố định).

## Cú pháp

```ts
// At the top of the spec, outside every test(): applies to every test in the file.
// Canvas rows are clicked by coordinates measured at a 1x scale: anything else moves every row.
test.use({ deviceScaleFactor: 1 });
```

```ts
// Or for the whole project, in playwright.config.ts
use: { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 },
```

## Ví dụ — thấy sự lệch bằng con số

```ts try
const MEASURED = 25;                       // row height measured at 1x
const targetRow = 3;
const clickY = 15 + targetRow * MEASURED;  // 90 px below the canvas top

for (const scale of [1, 1.25, 1.5]) {
  const drawn = MEASURED / scale;          // the app shrinks rows at higher scales
  const hit = Math.floor(clickY / drawn);
  console.log(`scale ${scale}: row height ${drawn.toFixed(1)} px → the click lands on row ${hit}`);
}
// scale 1 → row 3, scale 1.25 → row 4, scale 1.5 → row 5
```

Phát hiện bằng một kiểm tra **đúng hàng** ([canvas-verify-dom](#/syntax/canvas-verify-dom)):

```ts
test.use({ deviceScaleFactor: 1 });

test('row 3 is SO-10004', async ({ page }) => {
  await page.goto('/');
  await openGridRow(page, page.locator('.grid-widget'), 3);
  await expect(detailsPanelSubject(page), 'a scale other than 1 would open SO-10005').toHaveText('SO-10004');
});
```

## Lỗi hay gặp

- **Không cố định tỉ lệ** → pass trên máy bạn, fail (hoặc pass nhầm hàng) trên máy CI.
- **Đặt `test.use` bên trong `test(...)`** → không có tác dụng / bị báo lỗi. Đặt ở cấp file hoặc trong `describe`.
- **Chỉ kiểm tra "có hàng được mở"** → không phát hiện được lệch. Luôn so mã hàng mong đợi khi thứ tự có ý nghĩa.
- **Nghĩ `boundingBox()` sai**: `boundingBox()` và `page.mouse` luôn dùng CSS pixel, chúng đúng. Thứ đổi là cách **app** vẽ hàng bên trong canvas.
- **Tính lại chiều cao hàng theo tỉ lệ cho từng máy** → mong manh. Cố định tỉ lệ đơn giản và chắc chắn hơn.
