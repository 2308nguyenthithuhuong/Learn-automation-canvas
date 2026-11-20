# C5-11 — Tổng hợp: đánh dấu ưu tiên, xác minh, rồi gỡ ưu tiên

Bài tổng hợp của module C5. Bài chỉ tính là xong khi **pass 2 lần liên tiếp**.

Kịch bản này có hình dạng của một test case nghiệp vụ trọn vẹn:

> Chọn một sales order đủ điều kiện → đánh dấu ưu tiên → kiểm tra trên panel `Is Prioritized = Yes` → khôi phục dữ liệu (Remove prioritization).

Spec này **thay đổi dữ liệu**. Vì vậy phần khôi phục không phải chuyện phụ: nếu test fail ở bước 4, đơn vẫn bị kẹt ở trạng thái ưu tiên và lần chạy sau sẽ không còn đơn "đủ điều kiện" nữa.

## Bản đồ các bước

| Bước | Việc | Helper |
|---|---|---|
| 1 | Lọc tới đơn đủ điều kiện (plant `B200`, `In Production`), đọc mã đơn và `Is Prioritized = No` | `narrowToRow`, `rowDetailValue` |
| 2 | Thêm cột `Is Prioritized` để feed gửi giá trị đó; poll feed thấy `No` | `addGridColumn`, `captureFeedRows` |
| 3 | Chuột phải → Mark as prioritized → thử Reason (ưu tiên `Tender`) → chờ toast có tên đơn | `openRowActionViaContextMenu`, `submitActionTryingEachReason` |
| 4 | **Mở lại hàng** tới khi panel hiện `Yes`; feed cũng `Yes` | `panelWhen` |
| 5 | Remove prioritization → toast → mở lại hàng tới khi `No` | `submitRowAction`, `panelWhen` |
| finally | Còn ưu tiên thì gỡ; đã thêm cột thì gỡ cột và chờ grid; trả bộ lọc | `restoreQuietly` |

## [C] `panelWhen(page, grid, ready, what, timeout)` (`@utils/grid`)

Details panel **không tự làm mới**. Nó hiện giá trị lúc bạn mở hàng, và giữ nguyên dù server đã đổi. `panelWhen` mở lại hàng đầu cứ 2 giây một lần, đọc mọi trường, và dừng khi `ready(values)` đúng. Hết `timeout` mà vẫn chưa đúng thì báo `what` kèm các giá trị panel đang hiện.

```ts
await panelWhen(page, grid, (v) => v['Is Prioritized'] === 'Yes', `${order} is not prioritized on the panel yet`, 30_000);
```

Spec mở thẳng `/ops/dashboard?dashboardId=dash-so` (xem bẫy feed ở C4-11). Như vậy cập nhật `is_prioritized` chỉ đến từ **một** feed, là feed của grid "Sales Order Items".

## Dọn dẹp có điều kiện

Dùng các biến cờ (`prioritized`, `columnAdded`) để `finally` chỉ dọn những gì **đã thực sự xảy ra**. Viết việc gỡ ưu tiên thành một hàm `unmark` để dùng ở cả bước 5 lẫn `finally`. Sau khi chạy xong, hàm đặt `prioritized = false`, nên `finally` không gỡ lần hai.

## Đề bài

Bước 1 và phần trả bộ lọc đã có. Hoàn thành bước 2–5 và phần `finally` như bảng trên. Đính `attachStepShot` cho từng bước (1–5).

## Kiểm tra ẩn

- Server chạy đúng hai action trên **đúng đơn** `SO-10003`: đánh dấu ưu tiên với `Tender`, rồi gỡ ưu tiên. Action cuối cùng chạy xong là gỡ ưu tiên.
- Panel được mở lại để đọc giá trị mới.
- Cuối test, bộ lọc **và** layout cột chung như ban đầu.
- Có screenshot các bước. Pass 2 lần liên tiếp.
