# B8-07 — `page.on('websocket')` + `framereceived`: đọc dữ liệu từ feed

Trang **Live feed** không lấy dữ liệu bằng một request HTTP mà mở một **WebSocket** (kết nối hai chiều, giữ mở lâu). Server **đẩy** từng hàng xuống khi có. Nhiều grid doanh nghiệp làm vậy, và đó là nơi duy nhất test đọc được dữ liệu "sạch" (chưa định dạng) của từng hàng.

## Giao thức của feed

Mỗi **frame** (gói dữ liệu WebSocket) chứa một hay nhiều **message** JSON, **mỗi message kết thúc bằng ký tự record separator `0x1e`** (viết trong chuỗi là `'\x1e'`):

```
→ {"protocol":"json","version":1}␞                                     client: handshake (bắt tay)
← {}␞                                                                  server: handshake ack — skip
→ {"type":1,"target":"Subscribe","arguments":[{"Query":"orders?$filter=...&$select=order,stage,plant"}]}␞
← {"type":1,"target":"Rows","item":{"documentId":"doc-1003","document":{"Id":"doc-1003","Attributes":{"order":{"Value":"SO-10004"}, ...}}}}␞
← ... one Rows message per row ...
← {"type":3,"target":"Completed","item":{"count":4}}␞                  initial load finished
← {"type":6}␞                                                          keepalive every few seconds — skip
```

(`␞` là ký tự `0x1e`. `→` trang gửi lên, `←` trang nhận về.)

`JSON.parse('{"type":6}\x1e')` **ném lỗi**, vì `0x1e` không phải khoảng trắng hợp lệ của JSON. Phải **tách** trước.

## Bắt frame

```ts
page.on('websocket', (socket) => {                 // a new WebSocket opened by the page
  socket.on('framereceived', (frame) => {           // every frame the page receives
    const text = String(frame.payload);             // payload: string (or Buffer)
    for (const part of text.split('\x1e')) {
      if (!part.trim()) continue;                   // the text after the last separator is empty
      const message = JSON.parse(part);
      // ...
    }
  });
});
await page.goto('/');                               // listener first, then navigate
```

[B] `page.on('websocket')` báo mỗi socket trang mở; [B] `socket.on('framereceived')` báo từng frame nhận được (còn `'framesent'` là frame gửi đi — B8-09).

## Đề bài

1. Trong handler `framereceived` (khung đã có sẵn), tách `text` theo `RS`, bỏ phần rỗng, `JSON.parse` từng phần.
2. Với message `type === 1` và `target === 'Rows'`: thêm `message.item.document.Attributes.order.Value` vào `orders`.
3. `type === 3` (Completed): đặt `completed = true`.
4. `type === 6` (keepalive): tăng `keepalives`. Các message khác (handshake `{}`) bỏ qua.
5. Phần kiểm tra đã viết sẵn: có ít nhất một keepalive; `orders` khớp đúng các số đơn hàng hiển thị trong bảng Orders.

## Kiểm tra ẩn

- Luật: có `page.on('websocket'`, `'framereceived'`, `.split(`, `JSON.parse(`; không dùng `waitForTimeout`.
- Số đơn hàng trong bài khác các bài khác, và keepalive đến dày hơn bình thường.
