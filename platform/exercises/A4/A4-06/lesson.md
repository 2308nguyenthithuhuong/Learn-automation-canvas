# A4-06 — `Promise.all`: lấy nhiều đơn song song

`await` trong vòng lặp chạy **lần lượt**: đơn thứ hai chỉ bắt đầu khi đơn thứ nhất xong. Ba đơn, mỗi đơn 500 ms → 1,5 giây.

Nhưng ba lời gọi này **không phụ thuộc nhau**. Ta có thể bắt đầu cả ba cùng lúc, rồi chờ tất cả:

[A] **`Promise.all([p1, p2, p3])`** nhận một mảng Promise, trả về **một** Promise cho ra **mảng kết quả, đúng thứ tự** của mảng đầu vào (không phải thứ tự cái nào xong trước). Nếu một Promise bị reject, `Promise.all` reject ngay.

```ts
const [a, b] = await Promise.all([api.fetchOrder('SO-1001'), api.fetchOrder('SO-1002')]);
```

Với một danh sách, kết hợp với `map` (A3): `map` tạo ra mảng Promise — mỗi lời gọi đã *bắt đầu* — rồi `Promise.all` chờ hết:

```ts
const orders = await Promise.all(ids.map((id) => api.fetchOrder(id)));
```

Tổng thời gian ≈ thời gian của **đơn chậm nhất**, không phải tổng cộng.

## Đề bài

Trong `work.ts`:

1. `fetchOrders(api, ids)` — trả về mảng đơn hàng cùng thứ tự với `ids`, gọi API cho tất cả **cùng lúc**.
2. `totalQuantity(api, ids)` — tổng `quantity` của các đơn đó (dùng lại `fetchOrders`).

## Kiểm tra ẩn

- API đếm số lời gọi đang chạy cùng lúc: với N đơn phải có đủ N lời gọi song song.
- Tổng thời gian phải ngắn hơn rõ rệt so với chạy lần lượt (có chừa biên cho máy bận).
- Đơn chậm nhất đứng đầu danh sách: kết quả vẫn phải đúng thứ tự `ids`.
- Danh sách rỗng → `[]` và tổng `0`.
