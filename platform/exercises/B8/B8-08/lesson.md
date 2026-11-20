# B8-08 — Debug: listener WebSocket gắn quá muộn

Bài **debug**. Một đồng nghiệp viết spec đọc feed như B8-07, nhưng spec luôn fail. Code xử lý frame **đúng**; lỗi nằm ở chỗ khác.

## Đọc log

Bạn sẽ thấy đại loại:

```
Error: expect(received).toBe(expected)

Expected: true
Received: false

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
```

Hãy tự hỏi theo thứ tự:

1. `completed` không bao giờ thành `true`. Vậy handler `framereceived` **có từng chạy** không? Thêm tạm một `console.log` trong handler `websocket` để kiểm tra: nó không in gì cả.
2. Trang có mở socket không? Có — bảng Orders vẫn đầy hàng, Status là `Complete`.
3. **Khi nào** trang mở socket? Ngay lúc màn hình render, tức là **trong khi** `page.goto` còn đang chạy.
4. **Khi nào** listener được gắn? **Sau** `await page.goto('/')`.

[B] `page.on(...)` chỉ nhận sự kiện xảy ra **sau** lúc gắn. Sự kiện `'websocket'` phát **một lần**, lúc socket mở. Gắn muộn thì lỡ nó, và không bao giờ có đối tượng `socket` để gắn `framereceived` — dù frame keepalive vẫn đến đều đặn.

Chờ lâu hơn hay thêm `waitForTimeout` đều vô ích. Đây là quy tắc chung cho mọi listener (`response`, `console`, `websocket`…): **gắn trước hành động sinh ra sự kiện** — thường là trước `page.goto`.

## Đề bài

1. Chạy, đọc log như trên.
2. Sửa **thứ tự**: gắn listener trước `page.goto('/')`.
3. Trả lời quiz.

## Kiểm tra ẩn

- Luật: `page.on('websocket'` đứng trước `page.goto(`, và không còn listener websocket nào sau `goto`; không dùng `reload(` hay `waitForTimeout`.
