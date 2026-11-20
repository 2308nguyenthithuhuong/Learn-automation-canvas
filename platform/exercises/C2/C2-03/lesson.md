# C2-03 — Double-click đúng hàng bằng toạ độ

Trên canvas grid, các hàng **không phải phần tử HTML** mà chỉ là pixel được vẽ ra. Vì vậy không có locator nào trỏ được vào "hàng thứ 3". Thứ duy nhất ta nắm được là **vị trí con trỏ chuột**.

## Công thức

```
canvas.boundingBox()  →  { x, y, width, height }   (toạ độ góc trên-trái của canvas trên trang)

x = box.x + 120                               cách mép trái 120px, rơi vào cột đầu tiên
y = box.y + 15 + row * CANVAS_ROW_HEIGHT      15px là khoảng giữa hàng 0; mỗi hàng cao 25px
```

- `row` đếm từ **0** tính từ mép trên canvas. Tiêu đề cột là bảng HTML thật nằm **phía trên** canvas, nên mép trên canvas chính là hàng dữ liệu đầu tiên.
- `CANVAS_ROW_HEIGHT = 25` là con số **đo được** trên app, không được khai báo trong DOM.
- [B] `page.mouse.dblclick(x, y)` bấm đúng điểm đó trên trang.

```ts
const canvas = page.locator('.canvas-sheet canvas');
const box = await canvas.boundingBox();
if (!box) throw new Error('canvas has no bounding box');
await page.mouse.dblclick(box.x + 120, box.y + 15 + 2 * CANVAS_ROW_HEIGHT);   // hàng 2
```

## Đề bài

Mock-up **Grid** có 8 đơn hàng, từ `SO-10001` (hàng 0) đến `SO-10008` (hàng 7).

1. Mở trang, chờ canvas hiển thị.
2. Double-click **hàng 0**, rồi kiểm tra tiêu đề details panel là `SO-10001`.
3. Double-click **hàng 2**, rồi kiểm tra tiêu đề là `SO-10003`.

Tiêu đề panel là `page.locator('.details-panel .details-panel__header > span')`.

## Kiểm tra ẩn

- App ghi nhận hàng 0 và hàng 2 đã được mở.
- Không có cú double-click nào rơi vào vùng trống của canvas.
