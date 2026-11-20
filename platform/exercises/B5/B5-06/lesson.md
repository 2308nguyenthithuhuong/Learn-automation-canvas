# B5-06 — `intervals` và `message` của poll

`expect.poll` và `toPass` nhận thêm hai tuỳ chọn ngoài `timeout`:

| Tuỳ chọn | Nghĩa | Mặc định |
|---|---|---|
| `intervals` | khoảng nghỉ giữa các lần thử, tính bằng ms. Số cuối được dùng lại cho mọi lần sau | `[100, 250, 500, 1000]` |
| `message` | dòng đầu của báo cáo khi hết giờ mà vẫn chưa đúng | không có |

```ts
await expect
  .poll(async () => stage.innerText(), {
    message: 'Active Stage never reached Order Confirmed',
    intervals: [500, 1_000],
    timeout: 15_000,
  })
  .toBe('Order Confirmed');
```

- Giá trị đổi trong vài giây thì không cần hỏi trang mỗi 100 ms. `[500, 1_000]` là đủ, log ngắn hơn, trang đỡ bận.
- Khi poll fail, báo cáo in **message của bạn**, rồi `Expected`, rồi `Received`: giá trị **cuối cùng** mà poll đọc được. Message cộng với giá trị cuối thường là đủ để hiểu chuyện gì đã xảy ra mà không cần chạy lại.

## Xem lỗi của chính mình

Cách tốt nhất để biết message có ích không là **nhìn nó khi fail**. Trên trang này, **Delivery Status** (`#delivery-status`) đứng yên ở `Awaiting carrier`, không bao giờ thành `Shipped`. Ta cho một poll fail có chủ đích, bắt lỗi lại, và in nó ra:

```ts
let failure = '';
try {
  await expect.poll(/* … */, { message: 'Delivery Status never became Shipped', intervals: [500], timeout: 3_000 }).toBe('Shipped');
} catch (error) {
  failure = (error as Error).message;   // [A] trong catch, error có kiểu unknown
}
console.log(failure);
```

Đây là thí nghiệm để học. Trong spec thật, bạn **không** bắt lỗi của assertion lại như thế này.

## Đề bài

1. Starter có một poll trên Active Stage (đổi sau khoảng **6 giây**) nhưng chưa có `timeout`. Chạy và xem nó fail sau 5 s. Thêm `timeout: 15_000`, `intervals: [500, 1_000]` và một `message`.
2. Viết poll trên `#delivery-status`, đợi `Shipped`, với `message: 'Delivery Status never became Shipped'`, `intervals: [500]`, `timeout: 3_000`. Bọc trong `try/catch` và `console.log` message của lỗi.
3. Khẳng định chuỗi lỗi chứa message của bạn và chứa `Awaiting carrier` (`expect(failure).toContain(...)`).

## Kiểm tra ẩn

- Luật: có `intervals: [`, `message:`, và message `'Delivery Status never became Shipped'`; không dùng `waitForTimeout`.
- Active Stage đã đổi trong lúc test chạy.
- Log có message của bạn và giá trị cuối `Awaiting carrier`.
