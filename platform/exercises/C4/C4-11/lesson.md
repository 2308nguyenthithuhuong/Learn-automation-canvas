# C4-11 — Tự viết withColumns: thêm cột, đọc feed, luôn gỡ cột

Khi một spec cần đọc attribute không có trong layout, nó thường làm 3 việc: **thêm cột → đọc → gỡ cột**. Việc thứ ba rất dễ quên. Một cách hay để không quên là gói cả ba vào **một hàm nhận callback**. Người gọi chỉ viết phần "đọc", còn hàm lo phần mở và dọn.

```ts
const row = await withColumns(page, grid, ['Customer', 'Is Prioritized'], async () => {
  // ở đây hai cột đang có mặt
  return /* thứ bạn đọc được */;
});
// ra khỏi đây là hai cột đã được gỡ, kể cả khi callback ném lỗi
```

## Những mảnh bạn cần

- **Generic `<T>`** (A5): `withColumns<T>(…, body: () => Promise<T>): Promise<T>`. Hàm trả về **đúng** thứ `body` trả về, giữ nguyên kiểu.
- **`try { return await body(); } finally { … }`**: `finally` chạy cả khi `return` và cả khi `throw`. Viết `return await` (không bỏ `await`) để lỗi của `body` xảy ra **bên trong** `try`.
- Chỉ gỡ những cột **đã thêm được**: giữ một mảng `added`, push sau mỗi `addGridColumn` thành công, rồi gỡ theo thứ tự **ngược**.
- Mỗi lần gỡ bọc trong `restoreQuietly`, để một cột gỡ lỗi không chặn việc gỡ cột còn lại.
- Sau mỗi lần gỡ, chờ grid tải lại xong (`waitForGridBody(grid)`, `@utils/loading`) rồi mới gỡ cột tiếp. Apply làm grid tải lại layout. Nếu mở Column options quá sớm, hộp thoại có thể còn hiện layout **cũ**, và Apply lần nữa sẽ thêm lại cột vừa gỡ.

## Đọc feed

[C] `captureFeedRows(page)` (C3) phải được gắn **trước** lần điều hướng đầu tiên. Khi bạn Apply layout mới, grid **mở lại feed**: các hàng được gửi lại, lần này có attribute của cột mới (`customer`, `is_prioritized`). Hàng mới ghi đè hàng cũ theo `documentId`. Vì vậy phải **poll** cho tới khi hàng có đủ attribute.

> Bẫy: `captureFeedRows` nghe **mọi** feed của trang và giữ bản **mới nhất** của mỗi `documentId`. Nếu trang từng mở một grid khác trên cùng loại đơn (ví dụ grid "SO" của dashboard mặc định, mà feed của nó vẫn chưa đóng), một bản cập nhật từ grid đó, với projection **khác**, có thể ghi đè hàng bạn đang chờ. Vì thế spec mở **thẳng** dashboard bằng URL `/ops/dashboard?dashboardId=dash-so`, và dashboard mặc định không bao giờ được tải.

## Đề bài

Test đã viết sẵn. Chỉ có `withColumns` là chưa xong: nó thêm cột, chạy `body`, nhưng **không bao giờ gỡ**.

1. Viết lại thân `withColumns` với `try/finally` như mô tả ở trên.
2. Chạy: test đọc được `SO-10004: customer=Tailspin, prioritized=Yes`, và sau đó header không còn hai cột kia.

## Kiểm tra ẩn

- Đã có lúc layout chứa cả `Customer` lẫn `Is Prioritized`.
- Cuối test, layout cột chung như ban đầu.
- Log có dòng `SO-10004: customer=Tailspin, prioritized=Yes`.
