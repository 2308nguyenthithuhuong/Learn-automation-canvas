# C3-12 — Tổng hợp: một giá trị, ba cách đọc

Đây là **bài tổng hợp** của module C3. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**.

Bạn đã có ba nguồn để đọc dữ liệu mà canvas không cho đọc:

| Nguồn | Helper [C] | Đọc được | Điểm yếu |
|---|---|---|---|
| **Details panel** | `openGridRow` + `rowDetailValue(s)` | mọi trường của **một** hàng, kể cả section thu gọn | phải mở hàng; không tự cập nhật (`panelWhen`) |
| **Feed (WebSocket)** | `captureFeedRows` | nhiều hàng một lúc | chỉ có các **cột** đang hiển thị; phải gắn trước khi mở app |
| **Pixel của canvas** | `canvasRowCount` | **số** hàng đang hiện (≤ 8) | không đọc được chữ; dễ vỡ khi cách vẽ đổi; canvas có thể chưa vẽ |
| *(DOM phụ)* thanh phân trang | `totalRowCount` / `.pagination__info` | tổng số hàng | trống khi đang tải; không phải bảng nào cũng có |

**Thứ tự ưu tiên** khi chọn nguồn: giá trị của một hàng → **panel** (DOM thật, đúng thứ người dùng thấy). Giá trị của nhiều hàng, hoặc số hàng → **feed** hoặc thanh phân trang. **Pixel** chỉ dùng khi không còn nguồn nào khác.

## Đề bài

Ở bài này grid `SO` chỉ có **6** đơn (SO-10001 … SO-10006), nên cả 6 hàng đều hiện trên canvas. Feed đến trễ 0,8 giây, canvas vẽ trễ 1,2 giây, panel tải trong 0,9 giây.

Viết spec đúng khung C1 (`automatedOn`, `openAuthenticatedApp`, các `test.step` có `attachStepShot`, ba kiểm tra `significant(problems.*)` ở cuối):

1. **`Step 1: count the rows three ways`**
   - thanh phân trang: chờ có `out of N` rồi mới đọc;
   - feed: số hàng `feed.rows()` (chờ tới khi đủ, đừng đọc một lần);
   - pixel: `canvasRowCount`, đọc lặp lại tới khi ổn định và khác 0 (C3-11).
   
   In ra `rows: pagination=<a> feed=<b> pixels=<c>`, kiểm tra ba số bằng nhau và bằng 6. Chụp `attachStepShot(page, 1, …)`.
2. **`Step 2: read the quantity of SO-10003 two ways`**: mở hàng 2, đọc `Quantity` từ panel; đọc `quantity` của SO-10003 từ feed. In ra `SO-10003 quantity: panel=<x> feed=<y>`, kiểm tra hai giá trị bằng nhau. Chụp `attachStepShot(page, 2, …)`.
3. Viết một **comment** trong spec giải thích: nếu chỉ được chọn **một** cách cho mỗi giá trị, bạn chọn cách nào và vì sao.

## Kiểm tra ẩn

- Log có `rows: pagination=6 feed=6 pixels=6` và `SO-10003 quantity: panel=206 feed=206`.
- SO-10003 được mở; có bằng chứng step 1 và step 2; đủ khung C1.
- Pass 2 lần liên tiếp.
