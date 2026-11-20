# B8-09 — `framesent`: đọc `$filter` trang gửi lên socket

B8-07 đọc frame trang **nhận về**. Chiều ngược lại cũng hữu ích: [B] `socket.on('framesent', ...)` báo mỗi frame **trang gửi đi**. Nhờ đó test biết trang đã **hỏi server cái gì** — ví dụ bộ lọc nó đang dùng — mà không cần đoán từ giao diện.

Khi mở feed, trang gửi một message `Subscribe`:

```
{"type":1,"target":"Subscribe","arguments":[{"Query":"orders?$filter=stage eq 'In Transit'&$select=order,stage,plant"}]}␞
```

`Query` có dạng giống URL: tên feed, dấu `?`, rồi các tham số. [A] `URLSearchParams` tách tham số giúp bạn:

```ts
const query = "orders?$filter=stage eq 'In Transit'&$select=order,stage,plant";
const params = new URLSearchParams(query.split('?')[1]);
params.get('$filter');   // "stage eq 'In Transit'"
params.get('$select');   // 'order,stage,plant'
```

Khi người dùng đổi **Stage** trên trang, trang **đóng socket cũ và mở socket mới** với filter mới. Listener `page.on('websocket')` nhận cả socket mới, nên một danh sách `filters` sẽ có thêm phần tử.

[B] Ô Stage là `<select>` thật: chọn bằng `page.getByLabel('Stage').selectOption('Delivered')`.

## Đề bài

1. Trong handler `framesent` (khung có sẵn): tách payload theo `RS`, `JSON.parse`, giữ message có `target === 'Subscribe'`.
2. Với mỗi phần tử của `message.arguments`, lấy `$filter` từ `argument.Query` và thêm vào `filters`.
3. Phần còn lại đã viết sẵn: lúc đầu `filters` là `["stage eq 'In Transit'"]`; chọn Stage `Delivered`; filter mới nhất là `"stage eq 'Delivered'"` và có đúng 2 lần đăng ký.

## Kiểm tra ẩn

- Luật: có `page.on('websocket'`, `'framesent'`, lọc `Subscribe`; không đọc bảng Feed info; không dùng `waitForTimeout`.
- App ghi nhận Stage được đổi sang `Delivered`.
