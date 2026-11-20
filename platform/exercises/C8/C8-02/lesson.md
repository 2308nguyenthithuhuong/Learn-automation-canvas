# C8-02 — Capstone debug: một spec dài với 4 lỗi trộn lẫn

Trong công việc thật, bạn hiếm khi viết spec từ đầu. Thường hơn là: một spec **của người khác**, dài, vừa đỏ trong lần chạy đêm qua, và bạn chỉ có **log, screenshot và trace** để tìm ra vì sao.

Spec trong editor tự động hoá **TC-9200**: một planner ưu tiên hoá đơn `SO-10002` (lý do *Customer Escalation*), rồi để lại một comment cho cả nhóm. Nó có **4 lỗi**, mỗi loại một cái:

1. một **locator sai** — trỏ vào một phần tử không tồn tại;
2. một chỗ **thiếu `await`** — một giá trị thực ra là Promise;
3. một lần **đọc nhầm toast cũ** — chờ "đã xong" nhưng lại nhận được thông báo của action **trước**;
4. phần **dọn dẹp thiếu** — test để lại dấu vết trên dữ liệu và màn hình dùng chung.

Các lỗi lộ ra **lần lượt**: sửa xong lỗi này thì spec mới chạy tới lỗi tiếp theo. Lỗi thứ 4 không làm test đỏ — chỉ kiểm tra ẩn (trạng thái dùng chung sau khi chạy) mới thấy nó.

## Cách làm

- Đọc **thông điệp lỗi** và **dòng** nó chỉ tới. Thông điệp của Playwright thường nói rõ nó đang chờ locator nào, nhận được giá trị gì (`Received: {}` là một dấu hiệu rất đặc trưng…).
- Xem **screenshot** lúc fail: màn hình thật sự đang hiển thị gì?
- Xem cảnh báo "thiếu await" mà nền tảng hiển thị cạnh code.
- Với toast: một toast sống vài giây. Hai action liên tiếp trên **cùng một đơn** đều sinh ra toast "… has been applied to SO-10002". Helper nào của kit chờ toast cũ biến mất rồi mới chờ toast hoàn tất của **đúng** action?
- Với dọn dẹp: test đã thay đổi những gì *dùng chung* hoặc *thuộc về người khác*? Mỗi thay đổi cần được trả lại trong `finally`, bọc bằng `restoreQuietly`, và chỉ khi nó thật sự đã được thực hiện.

Không xoá step, không đổi đơn hàng, không chờ cứng.

## Kiểm tra ẩn

- Đúng ba action trên `SO-10002`: ưu tiên hoá (lý do *Customer Escalation*), comment, và **bỏ ưu tiên hoá** khi dọn dẹp.
- Comment được lưu trên đơn.
- Cột đã thêm được gỡ; bộ lọc dùng chung như lúc đầu.
- Test chạy tới step 5.
- Luật: chờ đúng toast hoàn tất của *Add comment*; không `waitForTimeout`.
