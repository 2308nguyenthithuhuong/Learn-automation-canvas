# C3-10 — Tự viết `canvasRowCount`: đếm hàng bằng pixel

Bảng `Users` ở trang Admin là canvas, **không có** thanh phân trang (C3-09) và **không** dùng feed. Muốn biết nó vẽ bao nhiêu hàng thì chỉ còn cách nhìn vào **pixel**.

Đây là phương án **cuối cùng**. Nó chỉ đếm được các hàng **đang hiện** (tối đa 8), và dễ sai nếu cách vẽ thay đổi. Nhưng khi không còn nguồn nào khác thì phải biết làm.

## Đọc pixel của canvas

[B] `locator.evaluate(fn, arg)` chạy `fn` trong trình duyệt với chính phần tử canvas:

```ts
const count = await canvas.evaluate((element, rowHeight) => {
  const c = element as HTMLCanvasElement;
  const context = c.getContext('2d')!;
  const { width, height } = c;
  const pixels = context.getImageData(0, 0, width, height).data;   // [r, g, b, a, r, g, b, a, …]
  // pixel (x, y) bắt đầu ở chỉ số (y * width + x) * 4
  …
  return rows;
}, CANVAS_ROW_HEIGHT);
```

## Ba cái bẫy của bảng này

1. **Sọc zebra**: hàng lẻ có nền `#f2f5f8`, hàng chẵn nền trắng. Nếu coi "khác màu trắng" là "có mực" thì mọi hàng lẻ đều bị đếm, kể cả hàng trống. Cách làm: so mỗi pixel với **pixel đầu tiên của chính dòng quét đó** (scanline, một hàng ngang 1px), và chỉ tính là "mực" khi chênh lệch đủ lớn (tổng |Δr|+|Δg|+|Δb| > 60). Nền zebra chênh khoảng 30, còn chữ chênh hàng trăm.
2. **Canvas chưa vẽ**: bảng hiện canvas rồi mới vẽ hàng (trễ ~0,8 giây). Lúc đó mọi pixel đều trong suốt `(0,0,0,0)`, nên kết quả đúng là `0`.
3. **Thanh cuộn vẽ vào canvas**: khi bảng quá rộng, app vẽ một thanh cuộn ngang vào **12px dưới cùng** của canvas. Con trượt (thumb) của nó là một dải "mực" dài hơn nửa chiều rộng. Nếu không cắt bỏ, nó bị đếm thành một hàng. Cách làm: dòng quét nào nằm trong 16px cuối và có mực **quá nửa** chiều rộng thì coi là thanh cuộn, và chỉ đếm phía trên nó.

Sau đó gom các dòng quét có mực (ví dụ > 3 pixel) theo hàng: `Math.floor(y / 25)`, cho vào một [A] `Set`, và `set.size` là số hàng.

## Đề bài

Viết `countPaintedRows(scope)` rồi làm cho cả ba test có sẵn pass. Bài này có 8 user.

| Test | URL | Mong đợi |
|---|---|---|
| chưa vẽ | `?usersPaintMs=600000` (hàng không bao giờ được vẽ) | 0 |
| bình thường | | 8 |
| bảng rộng | `?wideUsers=true` (có thanh cuộn, chỉ còn chỗ cho 7 hàng) | 7 |

## Kiểm tra ẩn

- Cả 3 test chạy và pass.
- Có `getImageData`; không import `canvasRowCount` có sẵn; không `waitForTimeout`.
