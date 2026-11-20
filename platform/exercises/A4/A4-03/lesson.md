# A4-03 — Debug: quên `await`

Lỗi quên `await` là lỗi phổ biến nhất khi mới viết test tự động — và cũng khó thấy nhất, vì **TypeScript thường không báo gì**. Code vẫn chạy, chỉ là chạy *sai thứ tự*:

```ts
api.updateStatus(id, 'Delivered');        // starts the update... and moves on at once
const order = await api.fetchOrder(id);   // reads BEFORE the update has finished
order.status;                             // still the old status
```

Dấu hiệu nhận biết:

- log in ra **`Promise { <pending> }`** thay vì dữ liệu: bạn đang in chính Promise, không phải kết quả;
- assertion thấy **giá trị cũ** (`Expected: "Delivered"`, `Received: "Open"`): bước trước chưa xong;
- test **lúc pass lúc fail** tùy máy nhanh hay chậm.

Cách sửa: [A] `await` mọi lời gọi trả về Promise. Trong vòng lặp cũng vậy:

```ts
for (const id of ids) {
  await api.updateStatus(id, 'Blocked');   // one after the other, each one finished
}
```

## Đề bài

`work.ts` có hai hàm, cả hai đều chạy được nhưng cho kết quả sai. Hãy **chạy trước**, đọc log và thông điệp assertion, rồi sửa:

- `deliverAndConfirm(api, id)`: chuyển đơn sang `Delivered` rồi trả về trạng thái **đọc lại** từ API;
- `blockAll(api, ids)`: chặn (`Blocked`) tất cả đơn trong danh sách; khi hàm trả về, mọi đơn phải đã bị chặn.

Chỉ thêm `await` vào đúng chỗ — không cần viết lại logic.

## Kiểm tra ẩn

- Hai hàm được gọi với các đơn khác và API chậm hơn; trạng thái thật trong API được kiểm tra ngay khi hàm trả về.
- Luật: mọi lời gọi `fetchOrder` / `updateStatus` đều phải có `await` ngay phía trước; không dùng `.then`.
