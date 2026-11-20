# B3-07 — `check()`: chọn nhiều giá trị trong một rule

Property **Plant** là kiểu **multi-select**: value là một danh sách checkbox (A301, A310, B200, C100), phía trên có bộ đếm `Select All (đã chọn/tổng)`. Nút **Save** bị **disabled** (tắt) cho tới khi rule có ít nhất một giá trị.

## Khái niệm

[B] `locator.check()` đảm bảo checkbox (hoặc radio) ở trạng thái **được tick**:

- nếu chưa tick → bấm vào nó, rồi **xác minh** nó đã được tick;
- nếu đã tick sẵn → **không làm gì** (khác với `click()`, vốn sẽ bỏ tick!).

[B] `locator.uncheck()` làm điều ngược lại. [B] `expect(box).toBeChecked()` kiểm tra trạng thái.

Checkbox nằm trong `<label>` thì tên của nó là chữ của label, nên tìm được bằng role:

```ts
const newsletter = page.getByRole('checkbox', { name: 'Newsletter' });
await newsletter.check();
await expect(newsletter).toBeChecked();
```

Vì sao nên dùng `check()` thay vì `click()`? Vì nó nói lên **ý định** ("phải được tick") và an toàn khi trạng thái ban đầu không chắc chắn.

## Đề bài

Phần mở bộ lọc, chọn property **Plant** và bấm Save đã có sẵn. Bạn viết phần giữa:

1. Tick **A301** và **A310** bằng `check()`.
2. Kiểm tra cả hai đã được tick (`toBeChecked`).
3. Kiểm tra bộ đếm `.select-all` hiển thị `Select All (2/4)`.

Chạy starter trước: bạn sẽ thấy `click()` trên nút Save chờ hết thời gian kèm dòng log `element is not enabled` — Save bị tắt vì rule chưa đủ.

## Kiểm tra ẩn

- Luật: có `.check(` và `toBeChecked(`.
- App ghi nhận bộ lọc được lưu với đúng một rule `Plant` · `Is` · `[A301, A310]`.
