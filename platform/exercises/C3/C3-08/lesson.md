# C3-08 — Debug: thuộc tính không có trong feed vì nó chưa là cột

Ở C3-07, dòng `attributes: …` cho thấy feed gửi đúng **ba** thuộc tính: `active_stage`, `quantity`, `sales_order_number`. Đó chính là ba **cột** của grid `SO`. Đơn hàng có nhiều thuộc tính hơn thế (customer, plant, requested date…), vậy chúng đi đâu?

## Payload bị giới hạn theo cột

Khi mở feed, grid gửi lên danh sách cột nó cần hiển thị (`$select=sales_order_number,active_stage,quantity`). Server chỉ gửi xuống **đúng** những thuộc tính đó. Nhiều grid thật làm vậy để tiết kiệm băng thông. Hệ quả cho người viết test:

> Một thuộc tính **không là cột** thì **không bao giờ** đến qua feed. Đọc nó ra sẽ được `undefined`, không có lỗi nào báo.

Muốn đọc nó từ feed thì phải **thêm cột**. Grid tải lại, mở feed mới với `$select` mới, và các hàng được gửi lại kèm thuộc tính mới. `captureFeedRows` giữ bản mới nhất của mỗi document.

## Nhưng bố cục cột là của chung

Cột của một widget được **lưu trên server** và **dùng chung**: đồng nghiệp và các test khác cùng thấy. Thêm cột thì phải **bỏ đi** trong `finally`, và bước dọn dẹp bọc trong `restoreQuietly` (C1-07):

```ts
await addGridColumn(page, grid, 'Customer');            // [C] mở Column options, thêm, Apply
try {
  // … đọc từ feed …
} finally {
  await restoreQuietly(() => removeGridColumn(page, grid, 'Customer'), 'the Customer column of the SO grid');
}
```

(Module C4 sẽ học kỹ bộ lọc và cột. Ở đây chỉ cần hai helper này.)

## Đề bài

Spec đọc `customer` của SO-10003 từ feed và nhận `undefined`.

1. Chạy, đọc log: thuộc tính nào **có** trong hàng của feed?
2. Sửa: thêm cột `Customer` trước khi đọc, chờ feed gửi lại hàng **có** `customer`, in ra `SO-10003 customer: <customer>`.
3. Trả lại bố cục cột trong `finally`.

## Kiểm tra ẩn

- Log có `SO-10003 customer: Fabrikam`.
- Cột được thêm rồi bỏ; cuối test các cột của grid `SO` giống hệt lúc đầu.
- Không đọc từ details panel.
