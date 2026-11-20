# C2-06 — Tự viết `waitForGridBody`: đã vẽ, rỗng, hay không có?

Trước khi click vào canvas, ta cần biết grid đang ở trạng thái nào:

| Trạng thái | Dấu hiệu trên DOM |
|---|---|
| Đang tải | có `.data-table__skeleton` |
| **Đã vẽ** (`painted`) | hết skeleton, có `.canvas-sheet canvas` |
| **Rỗng** (`empty`) | hết skeleton, không có canvas, có chữ `No results were found` |
| **Không có widget** (`absent`) | locator của widget khớp **0** phần tử |

Bẫy: với một locator khớp **0** phần tử, mọi dấu hiệu đều "sạch". Không có skeleton, không có canvas, không có chữ "No results". Nếu không tách riêng trường hợp `absent`, ta sẽ mất hàng phút để điều tra "grid không vẽ" trong khi thật ra **widget không hề có trên trang** (sai tên widget, sai dashboard…).

## Gợi ý cấu trúc

```ts
async function waitForGridBody(scope: Locator, timeout = 10_000): Promise<boolean> {
  // 1. wait until the skeleton is gone: expect(scope.locator(SKELETON)).toHaveCount(0, { timeout })
  // 2. poll a state: 'absent' | 'painted' | 'empty' | 'blank'
  //      scope.count() === 0          -> 'absent'
  //      canvas count > 0             -> 'painted'
  //      "No results were found" > 0  -> 'empty'
  // 3. expect the polled state to match /^(painted|empty)$/  (an 'absent' widget fails here, with a clear message)
  // 4. return true for painted, false for empty
}
```

## Đề bài

Hoàn thiện `waitForGridBody` trong file để cả 3 test đều pass:

1. Grid bình thường → trả về `true`.
2. `/?rows=0` (không có dữ liệu) → trả về `false`.
3. Widget tên `Missing Widget` (không tồn tại) → hàm **ném lỗi**. Test kiểm tra bằng `rejects.toThrow()`.

Không sửa phần test.

## Kiểm tra ẩn

- Cả 3 test đều chạy và pass.
