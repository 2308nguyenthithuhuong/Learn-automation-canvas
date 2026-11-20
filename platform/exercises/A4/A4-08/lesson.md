# A4-08 — Tổng hợp: `retryUntil`, bản tự chế của `toPass`

Bài tổng kết module A4. Không có lệnh mới: bạn ghép [A] Promise, `setTimeout`, `async/await`, `try / catch / finally` và `throw new Error` thành một công cụ thật.

Backend thật **không trả lời ngay**: dữ liệu vừa tạo cần vài giây mới xử lý xong; một dịch vụ đôi khi trả lỗi tạm thời. Vì vậy test hay phải "thử lại cho tới khi đúng, nhưng có giới hạn thời gian". Playwright có sẵn `expect(...).toPass()` cho việc này (module B5). Hôm nay bạn tự viết nó để hiểu nó chạy thế nào.

## Hợp đồng của `retryUntil`

```ts
const order = await retryUntil(() => api.fetchOrder('SO-1001'), { timeout: 5_000, interval: 250 });
```

1. Gọi `fn()` **ngay** lần đầu.
2. Nếu `fn()` thành công → trả về giá trị của nó (không chờ thêm).
3. Nếu `fn()` ném lỗi → nhớ lỗi đó, chờ `interval` ms, thử lại.
4. Không bao giờ chờ quá hạn: nếu thời gian còn lại ít hơn `interval`, chỉ chờ phần còn lại; khi đã **hết `timeout`** thì dừng, không thử thêm.
5. Khi bỏ cuộc → ném `new Error(...)` có **số lần đã thử** và **thông điệp của lỗi cuối cùng**, ví dụ:
   `retryUntil gave up after 7 attempts in 2000 ms: HTTP 500 Internal Server Error`
   (số lần thử viết dạng `<số> attempt`, test tìm đúng mẫu `after <số> attempt`).
6. `cleanup` (nếu có) được gọi **đúng một lần** khi kết thúc — dù thành công hay bỏ cuộc.

Gợi ý về kiểu: `fn: () => Promise<T>` và kết quả `Promise<T>` — `T` (generic) là "kiểu gì cũng được, nhưng là cùng một kiểu": nếu `fn` cho ra `Order` thì `retryUntil` cũng cho ra `Order`. Bạn sẽ học kỹ ở A5.

Gợi ý về thời gian: tính `const deadline = Date.now() + timeout` một lần ở đầu; còn lại bao nhiêu thì `deadline - Date.now()`.

## Đề bài

Viết `retryUntil(fn, { timeout, interval, cleanup })` trong `work.ts` theo hợp đồng trên. Có thể dùng lại `delay` của bài A4-01 (viết lại trong `work.ts`).

Đây là bài **T** (tổng hợp): phải pass **2 lần liên tiếp** mới tính là xong.

## Kiểm tra ẩn

- API giả "đúng ở lần thứ 4": phải trả về đơn sau đúng 4 lần thử, và phải có chờ `interval` giữa các lần thử.
- API "không bao giờ đúng": phải bỏ cuộc **đúng hạn** (không sớm hơn `timeout`, không trễ quá nhiều — có chừa biên cho máy bận), số lần thử trong thông điệp phải **đúng bằng** số lần API thật sự bị gọi.
- Thành công ngay lần đầu: không chờ gì cả.
- `cleanup` chạy đúng một lần trong mọi trường hợp.
