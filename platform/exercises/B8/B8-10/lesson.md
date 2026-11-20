# B8-10 — Tổng hợp: `captureFeedRows` — theo `documentId`, mới nhất thắng

Bài cuối module (**mastery gate**: phải pass **2 lần liên tiếp**). Bạn viết một helper thật sự dùng được, kiểu helper mà các bộ test doanh nghiệp dùng để đọc grid chạy bằng WebSocket.

## Vì sao phải "theo documentId, mới nhất thắng"?

Feed không chỉ gửi mỗi hàng một lần. Sau lần tải đầu (`Completed`), server có thể gửi lại **cùng một document** với giá trị mới:

```
← Rows doc-1003 { order: SO-10004, stage: In Transit, plant: C100 }
← Rows doc-1008 { ... }
← Completed
← Rows doc-1003 { order: SO-10004, stage: In Transit, plant: A310 }     ← update: same documentId
```

Nếu bạn gom vào **mảng**, bạn có 3 hàng cho 2 document, và hàng cũ còn nằm đó. Gom vào [A] `Map` theo `documentId` thì `rows.set(id, ...)` lần sau **ghi đè** lần trước: luôn còn đúng một hàng mỗi document, giá trị mới nhất.

```ts
const rows = new Map<string, FeedRow>();
rows.set('doc-1003', { plant: 'C100' });
rows.set('doc-1003', { ...rows.get('doc-1003'), plant: 'A310' });   // latest wins
rows.size;   // 1
```

## `{ rows, reset }`

Helper trả về:

- `rows`: `Map<documentId, { attribute: value }>` — giá trị đã lấy từ `Attributes.<name>.Value`.
- `reset()`: xoá sạch `rows`. Dùng trước một thao tác sẽ tải lại feed (đổi filter, đổi Stage…), để những gì đọc sau đó chắc chắn là của lần tải mới.

Helper gắn listener ngay khi được gọi, nên phải gọi nó **trước** `page.goto` (B8-08).

## Đề bài

1. Viết `captureFeedRows(page)`:
   - `page.on('websocket')` → `socket.on('framereceived')`; tách payload theo `RS`; `JSON.parse`; chỉ giữ `type === 1 && target === 'Rows'` (bỏ handshake, keepalive, Completed).
   - Với mỗi message: `id = message.item.documentId`; chuyển `message.item.document.Attributes` thành `{ order: 'SO-…', stage: '…', plant: '…' }`; gộp vào `rows` theo `id`, giá trị mới ghi đè giá trị cũ.
   - Trả về `{ rows, reset }`.
2. Bước 1 của test (đã viết sẵn): mở trang, chờ một hàng được cập nhật (`tr.is-updated`), rồi đối chiếu `feed.rows` với bảng trên trang (hàm `shownRows` đã viết sẵn) bằng `toPass`.
3. Bước 2 (bạn viết):
   - gọi `feed.reset()` và kiểm tra `feed.rows.size` là `0`
   - chọn Stage `Delivered` (`page.getByLabel('Stage').selectOption(...)`)
   - chờ hàng `tr.is-updated` của lần tải mới (bảng được vẽ lại từ đầu khi đổi Stage)
   - đối chiếu lại như bước 1, và mọi hàng trong `feed.rows` có `stage` là `Delivered`

## Kiểm tra ẩn

- Luật: có `page.on('websocket'`, `'framereceived'`, `documentId`, `new Map`, `feed.reset()`; không dùng `waitForTimeout`, không `reload(`.
- Hàng được cập nhật và giá trị mới được chọn **ngẫu nhiên** mỗi lần chạy: không viết cứng được.
- App ghi nhận Stage đổi sang `Delivered` và feed Delivered tải xong; chạy đúng một test.
