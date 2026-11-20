# C2-02 — Debug: double-click vào tâm canvas

Đây là **bài debug**: code cho sẵn đang fail. Hãy nhấn **▶ Chạy** trước, đọc bảng kết quả và screenshot, rồi mới sửa.

## Tình huống

Grid đã được lọc chỉ còn **1 đơn hàng** (`SO-10001`). Canvas vẫn cao 8 hàng (200px), chỉ có hàng đầu tiên là có dữ liệu, phần còn lại để trống.

Code cho sẵn dùng [B] `canvas.dblclick()`. Lệnh này luôn bấm vào **tâm** phần tử, tức là ở khoảng 100px từ mép trên, rơi vào **vùng trống**. App coi đó là "không chọn hàng nào", nên details panel vẫn ghi `Please select a row`.

> Trên grid đầy dữ liệu, tâm canvas tình cờ vẫn trúng một hàng (sai hàng!) và test có thể pass nhầm. Lỗi kiểu này chỉ lộ ra khi dữ liệu ít, nên rất khó phát hiện.

## Đề bài

1. Chạy code, quan sát lỗi: assertion chờ hết thời gian, panel vẫn là `Please select a row`.
2. Sửa: tính toạ độ hàng 0 từ `boundingBox()` và dùng `page.mouse.dblclick(box.x + 120, box.y + 15)`.
3. Giữ nguyên assertion `toHaveText('SO-10001')`.

## Kiểm tra ẩn

- App ghi nhận hàng 0 đã được mở.
