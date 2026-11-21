---
id: pw-bounding-box
title: locator.boundingBox() — vị trí và kích thước của phần tử trên trang
cat: B
summary: Trả về { x, y, width, height } của phần tử (điểm ảnh CSS, tính từ góc trên-trái trang) hoặc null nếu nó không hiển thị; nền tảng để bấm theo toạ độ.
related: pw-mouse, pw-test-use, pw-to-be-visible, object-literal, nullish-coalescing
---

## Là gì

**`boundingBox()`** cho bạn biết phần tử đang nằm **ở đâu** và **to bao nhiêu** trên màn hình: một **object** (đối tượng, nhóm các giá trị có tên) gồm

- `x`, `y`: toạ độ **góc trên-trái** của phần tử, tính từ góc trên-trái vùng hiển thị trang;
- `width`, `height`: chiều rộng, chiều cao.

Đơn vị là **điểm ảnh CSS** (CSS pixel). Nếu phần tử không hiển thị (ẩn, chưa có), kết quả là **`null`**.

Tester cần nó khi thao tác bằng toạ độ: lưới vẽ trên canvas không có phần tử con, nên bạn lấy khung của canvas rồi tính điểm cần bấm, sau đó dùng [page.mouse](#/syntax/pw-mouse).

## Cú pháp

```ts
const box = await locator.boundingBox();   // { x, y, width, height } | null
if (!box) throw new Error('element is not displayed');
// từ đây TypeScript biết box không còn là null
```

## Ví dụ

```ts
const canvas = page.locator('.canvas-sheet canvas');
await expect(canvas).toBeVisible();            // boundingBox() không chờ → chờ trước
const box = await canvas.boundingBox();
if (!box) throw new Error('the grid canvas has no bounding box — it is not displayed');
console.log(JSON.stringify(box));              // {"x":40,"y":180,"width":900,"height":200}
expect(box.height, 'the canvas should have room for 8 rows of 25 px').toBe(200);

await page.mouse.dblclick(box.x + 120, box.y + 15 + 2 * 25);   // dòng 2
```

Tính toán từ khung — chạy được:

```ts try
const box = { x: 40, y: 180, width: 900, height: 200 };
const ROW_HEIGHT = 25;

const visibleRows = Math.floor(box.height / ROW_HEIGHT);
console.log('visible rows:', visibleRows);                     // 8

const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
console.log('centre:', centre);

// Điểm (x, y) có nằm trong khung không?
const inside = (p: { x: number; y: number }) =>
  p.x >= box.x && p.x <= box.x + box.width && p.y >= box.y && p.y <= box.y + box.height;
console.log(inside({ x: 160, y: 245 }), inside({ x: 160, y: 400 }));   // true false
```

## deviceScaleFactor — vì sao toạ độ bị lệch trên máy khác

**`deviceScaleFactor`** là số điểm ảnh **thật** của màn hình cho mỗi điểm ảnh CSS (màn hình thường: 1; laptop phóng to 125%: 1.25; màn hình "retina": 2). `boundingBox()` và `page.mouse` luôn dùng điểm ảnh **CSS**, nên về lý thuyết không đổi. Nhưng một canvas vẽ theo **điểm ảnh thật** (đọc `window.devicePixelRatio` để tính chiều cao dòng) sẽ vẽ dòng ở vị trí khác — và toạ độ bạn đo ở 1x bấm trúng dòng khác.

Cách chắc chắn: cố định tỉ lệ cho spec bấm theo toạ độ.

```ts
// Canvas rows are clicked by coordinates measured at a 1x scale: anything else moves every row.
test.use({ deviceScaleFactor: 1 });
```

Thấy sự lệch bằng con số (chạy được):

```ts try
const measuredRowHeight = 25;            // đo ở tỉ lệ 1x
const clickY = 15 + 3 * measuredRowHeight; // ta nhắm vào dòng 3
for (const scale of [1, 1.25, 2]) {
  // Giả sử canvas vẽ mỗi dòng cao 25 pixel THẬT → 25 / scale pixel CSS
  const drawnRowHeight = measuredRowHeight / scale;
  const hitRow = Math.floor(clickY / drawnRowHeight);
  console.log(`scale ${scale}: click y=${clickY} lands on row ${hitRow}`);   // 3, 4, 7
}
```

## Lỗi hay gặp

- **Không kiểm tra `null`**: `box.x` khi `box` là `null` → *Cannot read properties of null*. Luôn `if (!box) throw new Error(...)` với thông báo rõ ràng.
- **Gọi trước khi phần tử hiển thị**: `boundingBox()` không chờ, trả `null` hoặc kích thước 0. `await expect(locator).toBeVisible()` trước.
- **Đo một lần, dùng mãi**: cuộn trang hay đổi bố cục làm khung dịch chuyển. Đo lại ngay trước khi bấm.
- **Bấm đúng góc `(box.x, box.y)`**: đó là mép phần tử, rất dễ trượt ra ngoài. Cộng thêm một khoảng vào bên trong (ví dụ `+ 15` tới tâm dòng đầu).
- **Không cố định `deviceScaleFactor`** cho spec bấm theo toạ độ → pass trên máy này, fail trên máy khác.
