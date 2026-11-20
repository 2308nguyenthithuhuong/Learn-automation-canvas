# C3-07 — `captureFeedRows`: đọc giá trị từ WebSocket feed

Muốn kiểm tra giá trị của **nhiều** hàng (ví dụ "đơn nào đang In Production?") thì mở từng hàng trên panel rất chậm. Có một nguồn khác: dữ liệu mà grid **nhận về**.

Grid của Mini Ops không gọi HTTP để lấy hàng. Nó mở một **WebSocket** `ws://…/ws/feed` (B8) và server đẩy từng hàng xuống:

```
{"type":1,"target":"Rows","item":{"documentId":"so-10003","document":{"Attributes":{
   "sales_order_number":{"Value":"SO-10003"},"active_stage":{"Value":"In Production"},"quantity":{"Value":206}}}}}␞
```

(`␞` là ký tự phân cách bản ghi `\x1e`. Một frame có thể chứa nhiều message.)

## [C] `captureFeedRows(page)`

Trong `@utils/grid`. Nó lắng nghe `page.on('websocket')`, tách và parse từng message `Rows`, rồi giữ **bản mới nhất** của mỗi document:

```ts
const feed = captureFeedRows(page);       // GẮN TRƯỚC khi app mở feed
await openAuthenticatedApp(page);
await expect.poll(() => feed.rows().length).toBeGreaterThan(0);
const row = feed.rows().find((r) => r.sales_order_number === 'SO-10003');   // { active_stage: 'In Production', … }
```

- `feed.rows()` trả về mảng `FeedRow` (object tên thuộc tính → chuỗi giá trị). Tên thuộc tính là **tên kỹ thuật** (`active_stage`), không phải nhãn trên màn hình (`Active Stage`).
- `feed.reset()` xoá những gì đã thu, khi bạn chỉ muốn xem các cập nhật **từ giờ trở đi**.
- Listener chỉ bắt được WebSocket mở **sau** khi nó được gắn. Gắn muộn thì không có lỗi gì báo, chỉ là không thu được gì.

## Đề bài

Đọc `active_stage` và `quantity` của SO-10003 trên grid `SO` từ feed, không mở hàng nào.

1. File mẫu gắn `captureFeedRows` **sau** khi grid đã vẽ xong. Chạy thử và đọc lỗi.
2. Chuyển nó lên trước `openAuthenticatedApp`.
3. Chờ (`expect.poll`) tới khi feed có SO-10003, rồi in ra hai dòng:
   - `SO-10003 active_stage: <stage>, quantity: <quantity>`
   - `attributes: <tên các thuộc tính của hàng đó, sắp xếp, nối bằng ", ">`

Dòng thứ hai cho thấy feed gửi **những thuộc tính nào**. Hãy nhớ nó cho bài sau.

## Kiểm tra ẩn

- Log có hai dòng trên với đúng giá trị.
- Không mở hàng nào.
