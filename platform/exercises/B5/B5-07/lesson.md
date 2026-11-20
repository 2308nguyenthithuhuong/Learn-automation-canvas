# B5-07 — Debug: `waitForTimeout(5000)` lúc pass lúc fail

Bài **debug**. Đồng nghiệp viết:

```ts
await page.waitForTimeout(5_000);                               // "chờ cho chắc"
expect(await stage.innerText()).toBe('Order Confirmed');
```

Trên máy họ, backend thường xác nhận đơn sau 3–4 giây, nên spec **thường** pass. Có hôm backend chậm hơn, spec fail. Bấm chạy lại thì pass. Cả nhóm gọi nó là "flaky".

Trong bài này, đơn được xác nhận sau **8 giây** (cố định), nên spec **luôn** fail. Nhờ vậy bạn thấy rõ cơ chế.

## Đọc log

```
Error: expect(received).toBe(expected)
Expected: "Order Confirmed"
Received: "Pending Confirmation"
```

- Assertion fail **ngay**, không có `Timeout`: đây là value assertion, đọc đúng một lần, ở giây thứ 5.
- Ở giây thứ 5 đơn vẫn `Pending Confirmation`. Spec **đoán** thời gian, và đoán sai.

## Vì sao không chỉ tăng lên `waitForTimeout(10_000)`?

- Lần nào test cũng mất đủ 10 giây, kể cả hôm backend trả lời sau 3 giây.
- Hôm backend chậm 11 giây thì test lại fail.

[B] `page.waitForTimeout(ms)` là **phương án cuối cùng**, gần như chỉ dùng khi đang điều tra lỗi. Hãy chờ **điều kiện**:

```ts
await expect(stage).toHaveText('Order Confirmed', { timeout: 15_000 });
```

Dòng này dừng **ngay khi** giá trị đúng (giây thứ 3 hay giây thứ 8 đều được), và chỉ fail khi quá 15 giây mà giá trị vẫn chưa đúng.

## Đề bài

1. Chạy starter, đọc log.
2. Bỏ `waitForTimeout`. Thay hai dòng đó bằng một điều kiện chờ (web-first `toHaveText` với `timeout`, hoặc `expect.poll`).
3. Trả lời quiz.

## Kiểm tra ẩn

- Luật: không còn `waitForTimeout`, không có `setTimeout`.
- Active Stage đã đổi thành `Order Confirmed` trong lúc test còn chạy.
