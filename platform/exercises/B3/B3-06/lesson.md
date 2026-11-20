# B3-06 — Debug: `fill()` không mở typeahead

Bài **debug**. Một đồng nghiệp viết spec thêm rule `Sales Order Number` · `Is` · `SO-10003`. Spec fail ngay ở bước chọn gợi ý.

## Đọc log

Khi chạy, bạn sẽ thấy đại loại:

```
Error: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('dialog', { name: 'Advanced Filter' }).locator('.typeahead-single__options--item__label').filter({ hasText: 'Sales Order Number' })
```

Hãy tự hỏi theo thứ tự:

1. **Lệnh nào** fail? → `click()` trên option, không phải `fill()`. `fill()` đã chạy xong "thành công".
2. Log có dòng "locator resolved to …" không? → **không**: option **chưa từng xuất hiện**.
3. Cái gì làm option xuất hiện? → typeahead mở danh sách khi nghe **phím** (`keyup`). `fill()` không tạo sự kiện phím nào (xem B3-05).

Vậy lỗi thật nằm ở **dòng trước** dòng báo lỗi. Đây là bài học quan trọng: dòng fail là nơi **triệu chứng** lộ ra, chưa chắc là nơi **nguyên nhân** nằm.

Tăng timeout hay thêm `waitForTimeout` đều vô ích: danh sách sẽ không bao giờ mở.

## Đề bài

1. Chạy, đọc log như trên.
2. Sửa **một dòng** để ô property được gõ bằng `pressSequentially`.
3. Phần còn lại (đổi operator sang **"Is"**, điền value, Save) đã đúng — đọc để hiểu: `.dropdown-item` được lọc bằng regex có neo `/^Is$/` vì "Is" là một phần của "Is not", "Is empty"…
4. Trả lời quiz.

## Kiểm tra ẩn

- Luật: có `property.pressSequentially(`; không còn `property.fill(`; không dùng `waitForTimeout`.
- App ghi nhận bộ lọc được lưu với đúng một rule `Sales Order Number` · `Is` · `SO-10003`.
