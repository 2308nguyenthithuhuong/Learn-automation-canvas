---
id: promise
title: new Promise((resolve) => ...) / .then — lời hứa về một kết quả sau này
cat: A
summary: Promise đại diện cho một việc chưa xong (gọi API, chờ trang tải); nó sẽ "resolve" với một giá trị hoặc "reject" với một lỗi.
related: async-await, set-timeout, ts-promise-type, promise-all, promise-race
---

## Là gì

Rất nhiều việc trong test **không xong ngay**: tải trang, gọi API, chờ một phần tử hiện ra. Chương trình không đứng chờ từng việc (nếu vậy nó sẽ "đóng băng"), mà nhận về một **Promise** ("lời hứa"): một đối tượng đại diện cho **kết quả sẽ có sau này**.

Một Promise ở một trong ba trạng thái:

| Trạng thái | Nghĩa |
|---|---|
| **pending** (đang chờ) | việc chưa xong |
| **fulfilled** (đã resolve) | xong, có **giá trị** |
| **rejected** (bị reject) | thất bại, có **lỗi** |

Đã chuyển sang fulfilled hoặc rejected thì **không đổi nữa**.

Cách lấy kết quả: dùng [`await`](#/syntax/async-await) (cách hiện đại, dễ đọc, dùng hầu hết thời gian), hoặc `.then(...)` (cách cũ hơn, vẫn hữu ích để **biến đổi** kết quả của một Promise thành Promise khác, ví dụ gắn nhãn trong [`Promise.race`](#/syntax/promise-race)).

Bạn hiếm khi tự tạo Promise bằng `new Promise`; thường là hàm có sẵn trả về Promise cho bạn. Trường hợp cần tạo: bọc một API kiểu "callback" như [`setTimeout`](#/syntax/set-timeout).

## Cú pháp

```ts
const p = new Promise<KiểuKếtQuả>((resolve, reject) => {
  // làm việc gì đó, rồi:
  resolve(giáTrị);              // thành công
  // hoặc reject(new Error('...'));   // thất bại
});

const value = await p;                       // lấy kết quả (trong hàm async)
const p2 = p.then((value) => giáTrịMới);     // Promise mới cho ra giáTrịMới
p.catch((error) => ...);                     // xử lý lỗi
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Tự tạo một Promise "ngủ" (sleep):

```ts try
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

console.log('start');
await sleep(300);
console.log('300 ms later');
```

Thứ tự chạy: code **không** chờ Promise trừ khi bạn `await`:

```ts try
const p = new Promise<string>((resolve) => setTimeout(() => resolve('loaded'), 100));

console.log('1. before');
p.then((value) => console.log('3.', value));
console.log('2. after (Promise is still pending)');
await p;
```

Resolve với giá trị, reject với lỗi:

```ts try
function fetchOrder(id: string): Promise<{ id: string; status: string }> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id.startsWith('SO-')) resolve({ id, status: 'Open' });
      else reject(new Error(`Unknown order ${id}`));
    }, 50);
  });
}

console.log(await fetchOrder('SO-1'));
try {
  await fetchOrder('X-1');
} catch (e) {
  console.log('rejected:', (e as Error).message);
}
```

`.then` để biến đổi kết quả (gắn nhãn):

```ts try
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const labelled = wait(50).then(() => 'classic' as const);
console.log(await labelled);   // classic
```

## Lỗi hay gặp

- **In một Promise thay vì kết quả**: `console.log(fetchOrder('SO-1'))` in `Promise { <pending> }`. Thiếu `await`.
- **Quên gọi `resolve`**: Promise mãi ở trạng thái pending, `await` chờ vô tận (test hết thời gian).
- **Gọi `resolve` ngay thay vì truyền**: `setTimeout(resolve(), ms)` gọi `resolve` **ngay lập tức**. Truyền hàm: `setTimeout(resolve, ms)` hoặc `setTimeout(() => resolve(), ms)`.
- **Reject bằng chuỗi**: `reject('failed')` mất thông tin vị trí. Dùng `reject(new Error('failed'))`.
- **Trộn `.then` và `await` lung tung**: chọn `await` làm mặc định; `.then` chỉ khi cần biến đổi một Promise mà không muốn chờ nó ngay.
