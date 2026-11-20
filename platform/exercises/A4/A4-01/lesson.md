# A4-01 — Promise và setTimeout: viết `delay(ms)`

Trình duyệt, server, cơ sở dữ liệu… đều **trả lời chậm**. JavaScript không đứng chờ: nó nhận về một **Promise** (lời hứa) — một object đại diện cho kết quả *sẽ có* trong tương lai. Một Promise ở một trong ba trạng thái:

| Trạng thái | Ý nghĩa |
|---|---|
| pending | đang chờ, chưa có kết quả |
| fulfilled (resolved) | đã xong, có giá trị |
| rejected | đã thất bại, có lỗi |

Mọi lệnh Playwright như `page.click(...)` đều trả về Promise. Muốn hiểu chúng, cách tốt nhất là tự tạo một Promise.

[A] **`setTimeout(fn, ms)`** hẹn giờ: gọi hàm `fn` sau `ms` mili-giây, rồi chạy tiếp ngay (không chờ).

[A] **`new Promise((resolve, reject) => { ... })`** tạo Promise. Hàm bên trong nhận `resolve` — gọi nó khi việc đã xong — và `reject` — gọi khi thất bại.

```ts
function answerLater(): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => resolve('done'), 1000);   // after 1 s: fulfilled with 'done'
  });
}
```

[A] Kiểu **`Promise<T>`** nói "Promise này sẽ cho ra một giá trị kiểu `T`". Promise không mang giá trị nào thì là `Promise<void>`.

## Đề bài

Viết `delay(ms)` trong `work.ts`: trả về một `Promise<void>` hoàn thành sau `ms` mili-giây.

```ts
const started = Date.now();
await delay(300);
Date.now() - started;   // ≈ 300
```

Gợi ý: `resolve` cũng là một hàm, có thể đưa thẳng cho `setTimeout`.

## Kiểm tra ẩn

- Đo thời gian thực tế với nhiều giá trị `ms` khác (kể cả `0`): không được xong sớm hơn `ms`, cũng không được chậm hơn quá nhiều.
- Hai `delay` chạy cùng lúc phải chờ song song, không cộng dồn.
- Phải dùng `new Promise` và `setTimeout`.
