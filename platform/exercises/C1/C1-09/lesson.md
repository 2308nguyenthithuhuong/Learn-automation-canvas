# C1-09 — Tổng hợp: một spec đúng khung chuẩn

Đây là **bài tổng hợp** của module C1. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**.

Bạn viết **trọn** một spec theo khung của framework (xem lại C1-08):

| Thứ tự | Lệnh | Học ở |
|---|---|---|
| 1 | [C] `automatedOn('practice-test')` ở cấp file | C1-02 |
| 2 | [C] `openAuthenticatedApp(page)` | C1-03 |
| 3 | [C] `const previous = await switchRole(page, Role.ReadOnly)` | C1-04, C1-05 |
| 4 | `try {` hai [B] `test.step`, mỗi step kết thúc bằng [C] `attachStepShot` `}` | C1-06 |
| 5 | `finally {` [C] `restoreQuietly(…switchRole(page, previous)…, what)` `}` | C1-07 |
| 6 | ba kiểm tra [C] `significant(problems.*)` | C1-01, C1-08 |

Mọi lần chờ dài dùng [C] `patience(ms)`.

App ở bài này có thêm độ trễ: đổi role mất ~1,2 giây mới có token, canvas vẽ trễ 0,8 giây, panel tải trong 0,7 giây.

## Đề bài

Một user role **Read Only** mở app.

1. **`Step 1: the default dashboard is Sales Orders`**: picker dashboard (`dashboardPicker(page)` → `button.dropdown-toggle`) hiện `Sales Orders`, và canvas của widget `Sales Order Items` đã hiện. Chụp `attachStepShot(page, 1, …)`.
2. **`Step 2: the first order opens`**: mở hàng đầu tiên của `Sales Order Items` (`openFirstRow`), kiểm tra tiêu đề panel là `SO-10001` (`detailsPanelSubject`). Chụp `attachStepShot(page, 2, …)`.

Cuối test, role cũ phải được trả lại, kể cả khi một step fail.

## Kiểm tra ẩn

- Đủ 6 phần của khung, đúng thứ tự; không gõ tên role bằng chuỗi; không `waitForTimeout`.
- App boot dưới Read Only; SO-10001 được mở trên `Sales Order Items`; có bằng chứng step 1 và step 2.
- Cuối test session đã về lại Super Role.
- Pass 2 lần liên tiếp.
