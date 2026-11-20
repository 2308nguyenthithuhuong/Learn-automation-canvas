# C2-07 — `deviceScaleFactor` làm lệch toạ độ

Công thức `box.y + 15 + row * 25` dựa trên một **giả định**: mỗi hàng cao đúng 25 CSS pixel. Giả định này chỉ đúng khi trang hiển thị ở tỉ lệ chuẩn.

Trên một số máy, nhất là máy ảo không có GPU thật, trình duyệt báo **tỉ lệ hiển thị khác 1**. App của bài này (giống nhiều app thật) khi đó tự **thu nhỏ grid**, khiến mỗi hàng chỉ còn khoảng 20px. Cú click "hàng 3" rơi vào **hàng 4**. Không có lỗi nào báo cả: test chỉ lặng lẽ thao tác sai hàng.

Bài này giả lập tình huống đó: project đang chạy với `deviceScaleFactor: 1.25`.

## [B] Cố định cấu hình cho cả file

```ts
test.use({ deviceScaleFactor: 1 });
```

`test.use(...)` đặt ở **đầu file**, ngoài mọi `test(...)`, và có hiệu lực cho mọi test trong file. Bộ test thật đặt giá trị này trong `playwright.config.ts` cho toàn bộ project, cùng với một viewport cố định.

## [C] `openGridRow(page, scope, row)`

Helper có sẵn trong `@utils/grid`. Nó chờ grid vẽ xong, double-click hàng `row` và đợi panel gọi tên một hàng. Lưu ý: helper chỉ xác nhận **có** một hàng được mở, không xác nhận **đúng** hàng. Việc kiểm tra mã đơn là phần của bạn.

## Đề bài

1. Chạy code cho sẵn: test fail vì panel hiện `SO-10005` thay vì `SO-10004`.
2. Thêm `test.use({ deviceScaleFactor: 1 })` rồi chạy lại.
3. Trả lời câu hỏi bên dưới.

## Kiểm tra ẩn

- Hàng 3 được mở, và không mở nhầm hàng 4.
