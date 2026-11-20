# C5-07 — Debug: action thứ hai "pass" nhờ toast của action thứ nhất

Lại một bài **test xanh mà sai**. Spec đánh dấu ưu tiên hai đơn liên tiếp. Cả hai bước đều pass. Nhưng kiểm tra ẩn nhìn vào **server** và thấy chỉ có **một** action đã chạy.

## Bằng chứng cũ

**Toast** là thông báo nổi ở góc màn hình. Mỗi toast **sống vài giây** (ở bài này là 6 giây) rồi mới tự biến mất. Bước 1 xong khi toast "Mark as prioritized has been applied to SO-10001" hiện ra. Bước 2 bắt đầu ngay sau đó, trong khi toast đó **vẫn còn** trên màn hình.

Bước 2 chờ `toContainText(/has been applied/)` trên cả `#toast-container`. Toast của bước 1 khớp, nên bước 2 pass **ngay**, dù action của nó chưa (hoặc không bao giờ) chạy.

Đây là một dạng lỗi rất hay gặp: **assertion khớp với bằng chứng cũ**. Cách chữa có hai phần:

1. **Chờ bằng chứng cũ biến mất** trước khi tạo bằng chứng mới:
   ```ts
   await expect(page.locator('#toast-container > *')).toHaveCount(0, { timeout: 15_000 });
   ```
2. **Nêu tên đúng cái mình chờ**: `"Mark as prioritized has been applied to SO-10002"`, không phải `/has been applied/`.

## Thêm một bẫy nữa: `.catch(() => {})`

Hàm `prioritize` còn **nuốt lỗi** ở bước bấm Yes ("vì một số action không có xác nhận"). Nếu Submit bị server **từ chối**, hộp xác nhận không bao giờ hiện, `.catch` giấu đi chuyện đó, và lỗi thật trôi mất. Bỏ `.catch` đi và dùng `confirmActionSubmit(page)`. Khi nó fail, screenshot sẽ cho bạn thấy dialog đang hiện lỗi gì.

## Đề bài

1. Chạy spec: test xanh. Xem phần kiểm tra ẩn để thấy server chạy mấy action.
2. Sửa `prioritize`:
   - chờ toast cũ biến mất trước khi mở action;
   - dùng `confirmActionSubmit(page)` thay cho dòng `.catch`;
   - chờ toast có **tên đơn** (thêm tham số `order`).
3. Chạy lại: bước SO-10002 giờ fail **thật**. Đọc lỗi trên dialog (trong screenshot) để biết vì sao, rồi chọn Reason khác cho đơn đó.

## Kiểm tra ẩn

- Action trên `SO-10002` thực sự được gửi đi.
- Server ghi nhận **hai** action: `SO-10001` và `SO-10002`.
