# C2-01 — Canvas nằm ở đâu? `boundingBox()`

Grid trong các ứng dụng doanh nghiệp thường được **vẽ lên `<canvas>`** để hiển thị hàng nghìn dòng cho nhanh. Hệ quả:

| Phần | Là gì | Locator tìm được không? |
|---|---|---|
| Tiêu đề cột (`table.table-header th`) | HTML thật | ✔ Có |
| Các hàng và ô dữ liệu | **Pixel** vẽ trên canvas | ✘ Không. `getByText('SO-10001')` không bao giờ tìm thấy |
| Details panel (mở khi double-click một hàng) | HTML thật | ✔ Có |

Muốn thao tác với một hàng, bước đầu tiên là biết **canvas nằm ở đâu trên trang**.

## [B] `locator.boundingBox()`

```ts
const canvas = page.locator('.canvas-sheet canvas');
const box = await canvas.boundingBox();      // { x, y, width, height } hoặc null
console.log(JSON.stringify(box));
```

- `x`, `y` là toạ độ góc trên-trái của phần tử, tính bằng CSS pixel từ góc trên-trái trang.
- Kết quả là `null` nếu phần tử không hiển thị. Vì vậy code thật luôn kiểm tra `if (!box) throw …`.

## Đề bài

1. Mở trang (`page.goto('/')` sẽ vào Grid).
2. Chờ canvas hiển thị, rồi đọc `boundingBox()`.
3. In box ra log: `console.log(JSON.stringify(box))`.
4. Kiểm tra `box.height` bằng `200`. Canvas có chỗ cho 8 hàng × 25px.
5. Trả lời 2 câu hỏi bên dưới.

## Kiểm tra ẩn

- Log của test có chứa `"height":200`.
