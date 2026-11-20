# C8-01 — Capstone: liên kết đơn bán ↔ đơn mua, cảnh báo và giai đoạn

Đây là bài thi cuối. Bạn nhận một test case như trong công việc hằng ngày và tự viết **toàn bộ** spec — theo đúng convention của C7, dùng các helper của C1–C6. Không có gợi ý từng dòng: hãy đọc lại các bài trước khi cần.

## Test case TC-9100 — Đơn bán được tự liên kết với đơn mua; cảnh báo và giai đoạn được cập nhật

**Rule:** một sales order và một purchase order còn tự do, cùng *material* và cùng *số lượng*, được hệ thống tự liên kết; liên kết làm mất cảnh báo `NO-SUPPLY`. Khi đơn mua đã liên kết được xuất kho (goods issue), đơn bán chuyển sang `In Transit`. Gỡ liên kết thủ công làm `NO-SUPPLY` quay lại, và đơn **không bao giờ** được tự liên kết lại.

**Out of scope:** prioritization, giai đoạn của chính đơn mua, các mã cảnh báo khác.

**Dữ liệu:** 1 purchase order + 1 sales order (đã xác nhận đủ số lượng), cùng material và cùng số lượng ngẫu nhiên (`quantity()`), mã theo quy ước `${RUN}1POTST` / `${RUN}1SOTST`. Seed trong `beforeAll`, bỏ qua khi đã seed.

| Step | Hành động | Kết quả mong đợi |
|---|---|---|
| 1 | Mở dashboard **Sales Orders**, tìm đơn bán đã seed (thu hẹp bộ lọc tới nó) | Đơn hiện ra; đúng là đơn đã seed |
| 2 | Đọc details panel và tab Alerts | `Active Stage` = `Order Confirmed`; `Linked Purchase Order` trống; có `NO-SUPPLY` (High) |
| 3 | Chờ hệ thống tự liên kết (ở môi trường này: khoảng 20 giây) | `Linked Purchase Order` = số đơn mua; `NO-SUPPLY` biến mất |
| 4 | Thêm cột **Linked Purchase Order** vào grid; seed sự kiện xuất kho cho đơn mua | Qua WebSocket feed: hàng của đơn bán có `active_stage` = `In Transit` và `linked_purchase_order` = số đơn mua |
| 5 | Chuột phải hàng → Show Actions → **Unlink purchase order**; Reason `Wrong link`, Note tuỳ ý; Submit, xác nhận | Toast `Unlink purchase order has been applied to <số đơn bán>` |
| 6 | Đọc lại đơn | `Linked Purchase Order` trống, `NO-SUPPLY` quay lại, và đơn **không tự liên kết lại** trong 20 giây |
| 7 | Khôi phục | Cột đã thêm được gỡ và bộ lọc dùng chung trở về như cũ (trong `finally`), kể cả khi một step fail |

## Yêu cầu

- Header `/** TC-9100 … Rule: … Out of scope: … */`; `automatedOn('practice-test')`; tag `'@case:9100'`, `'@steps:1,2,3,4,5,6,7'`.
- Mỗi step là một `test.step` và có bằng chứng `attachStepShot(page, <step>, '…')`.
- `test.setTimeout` ≥ tổng các lần chờ bên trong; không `waitForTimeout`; mọi `expect` có message nêu nguyên nhân.
- Step 4 đọc qua feed: gọi `captureFeedRows(page)` **trước** khi mở app; một thuộc tính chỉ có trong feed khi nó là một cột. Bẫy: feed của dashboard bạn đã đi qua trước đó (*My Overview* lúc đăng nhập) **vẫn mở** và tiếp tục đẩy cùng những hàng đó nhưng **không có** cột mới — bản ghi sau cùng sẽ đè mất giá trị. Sau khi thêm cột, `feed.reset()` rồi mở lại dashboard trên một trang mới (`openAuthenticatedApp(page, page.url())` + `waitForDashboardData`).
- Step 6: neo dương trước (đã gỡ liên kết, có `NO-SUPPLY`), rồi `holdsFor`.
- Kết thúc bằng `significant(problems.pageErrors)`.
- Phải pass **3 lần liên tiếp**.

## Kiểm tra ẩn

- Đúng các lần publish (đơn mua, đơn bán, xuất kho), đúng một action Unlink với lý do `Wrong link`.
- Đơn bán được mở trên grid; cột được thêm rồi gỡ; bộ lọc và bố cục cột dùng chung trở về như lúc đầu.
- Bằng chứng `step-1 — …` tới `step-7 — …`.
- Checklist convention (các luật).
