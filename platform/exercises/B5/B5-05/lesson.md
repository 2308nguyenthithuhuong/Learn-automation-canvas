# B5-05 — `expect.poll`: chờ Active Stage đổi thành Order Confirmed

Trang đơn hàng hiện **Active Stage** = `Pending Confirmation`. Backend xác nhận đơn **chậm**: khoảng **7 giây** sau, giá trị mới đổi thành `Order Confirmed`.

## `expect.poll`

[B] `expect.poll(fn)` gọi **hàm** `fn` lặp đi lặp lại, rồi áp assertion lên **kết quả** của hàm, cho tới khi đúng hoặc hết giờ:

```ts
await expect
  .poll(async () => page.locator('#active-stage').innerText(), { timeout: 15_000 })
  .toBe('Order Confirmed');
```

- `fn` có thể là **bất cứ thứ gì** trả về giá trị: đọc chữ, đếm hàng, gọi API, đọc `sessionStorage`… Đó là điểm mạnh của `poll` so với `toHaveText`, vốn chỉ dùng được với locator.
- Mặc định `poll` chờ bằng `expect.timeout` (**5 giây**). Giá trị đến sau 7 giây thì phải truyền `timeout`.
- Nhớ `await` trước `expect.poll`.

Với riêng trường hợp này, `await expect(stage).toHaveText('Order Confirmed', { timeout: 15_000 })` cũng làm được. Bài này luyện `poll` vì bạn sẽ cần nó khi giá trị **không** nằm trong một locator (ví dụ token mới trong `sessionStorage` sau khi đổi role).

## Đề bài

1. Chạy starter. Value assertion đọc **một lần**, lúc giá trị còn trống hoặc `Pending Confirmation`, nên fail.
2. Viết lại bằng `expect.poll` với `timeout: 15_000`.
3. Không dùng `waitForTimeout`.

## Kiểm tra ẩn

- Luật: có `expect.poll(` kèm `timeout`; không dùng `waitForTimeout`.
- Active Stage đã đổi thành `Order Confirmed` trong lúc test còn chạy.
