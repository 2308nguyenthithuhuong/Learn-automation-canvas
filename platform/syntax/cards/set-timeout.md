---
id: set-timeout
title: setTimeout(fn, ms) — chạy một hàm sau một khoảng thời gian
cat: A
summary: Hẹn giờ gọi hàm fn sau ms mili-giây mà không chặn chương trình; bọc trong Promise để có sleep hoặc timeout.
related: promise, async-await, promise-race, while-loop
---

## Là gì

**`setTimeout(fn, ms)`** đặt một **hẹn giờ**: "sau `ms` **mili-giây** (1000 ms = 1 giây) thì gọi hàm `fn`". Nó **không** dừng chương trình lại để chờ: dòng tiếp theo chạy ngay, còn `fn` sẽ chạy sau.

Vì vậy, muốn "chờ 500 ms rồi mới làm tiếp", ta bọc nó trong một [Promise](#/syntax/promise) rồi `await`:

```ts
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
await sleep(500);
```

Ứng dụng thứ hai rất quan trọng: tạo một **hạn chót** (timeout), một Promise **reject** sau `ms`, để đua với việc chính bằng [`Promise.race`](#/syntax/promise-race): việc chính không xong kịp thì test báo lỗi thay vì chờ mãi.

`setTimeout` trả về một **mã hẹn giờ**; truyền mã đó vào `clearTimeout(mã)` để hủy hẹn.

> Trong test giao diện, đừng dùng "ngủ cho chắc" (`sleep(3000)`) để chờ trang: chậm và vẫn có thể fail. Hãy chờ một **điều kiện** cụ thể. `sleep` chỉ dùng cho khoảng nghỉ ngắn giữa các lần đọc lại.

## Cú pháp

```ts
setTimeout(() => { ... }, ms);                 // gọi sau ms
const id = setTimeout(fn, ms); clearTimeout(id);  // hủy

// sleep
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// timeout: Promise chỉ có thể lỗi
const timeout = (ms: number) =>
  new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms));
```

## Ví dụ — sửa và bấm ▶ Thử ngay

`setTimeout` không chặn chương trình:

```ts try
console.log('1. schedule');
setTimeout(() => console.log('3. timer fired'), 100);
console.log('2. next line runs immediately');

await new Promise((r) => setTimeout(r, 150));   // chờ để thấy dòng 3
```

`sleep` với `await`:

```ts try
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const start = Date.now();
await sleep(200);
console.log(`waited about ${Date.now() - start} ms`);
```

Timeout: đua giữa việc chính và hạn chót:

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const timeout = (ms: number) =>
  new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms));

const slowTask = sleep(500).then(() => 'done');

try {
  console.log(await Promise.race([slowTask, timeout(100)]));
} catch (e) {
  console.log((e as Error).message);   // Timed out after 100 ms
}
console.log(await Promise.race([sleep(50).then(() => 'fast done'), timeout(300)]));
```

Hủy hẹn giờ:

```ts try
const id = setTimeout(() => console.log('never printed'), 100);
clearTimeout(id);
await new Promise((r) => setTimeout(r, 150));
console.log('timer was cancelled');
```

## Lỗi hay gặp

- **Gọi hàm thay vì truyền hàm**: `setTimeout(doWork(), 100)` chạy `doWork` **ngay**, rồi truyền kết quả của nó cho setTimeout. Viết `setTimeout(doWork, 100)` hoặc `setTimeout(() => doWork(), 100)`.
- **Nghĩ rằng setTimeout chờ**: `setTimeout(..., 1000); console.log('after')` in `after` ngay. Muốn chờ: `await sleep(1000)`.
- **Đơn vị**: `ms` là **mili-giây**. `setTimeout(fn, 5)` là 5 ms, không phải 5 giây. Viết `5_000` cho dễ đọc.
- **"Ngủ cho chắc" trong test**: làm test chậm và vẫn chập chờn. Chờ một điều kiện cụ thể.
- **Quên hủy hẹn giờ** của timeout khi việc chính đã xong: trong script dài, hẹn giờ vẫn chạy và có thể giữ chương trình sống thêm. Dùng `clearTimeout` trong `finally` khi cần.
