---
id: promise-all
title: Promise.all([...]) — chạy song song và chờ tất cả
cat: A
summary: Nhận một mảng Promise, chờ TẤT CẢ xong và trả về mảng kết quả cùng thứ tự; chỉ cần một cái lỗi là cả nhóm lỗi.
related: promise, async-await, array-map, promise-race, await-pitfalls
---

## Là gì

Bạn cần lấy thông tin 5 đơn hàng từ API. Gọi lần lượt (`for...of + await`) thì 5 lần chờ cộng dồn. Nếu các lời gọi **độc lập** với nhau, ta cho chúng **chạy cùng lúc** và chờ một lần: **`Promise.all([p1, p2, ...])`**.

- Trả về một Promise cho ra **mảng kết quả**, **cùng thứ tự** với mảng đầu vào (không phải thứ tự xong trước/sau).
- Nếu **bất kỳ** Promise nào reject, `Promise.all` reject ngay với lỗi đó ("một hỏng là hỏng cả").
- Muốn biết kết quả của từng cái kể cả khi có cái lỗi: `Promise.allSettled`.

Công thức hay gặp: dùng [`.map`](#/syntax/array-map) để biến mảng mã thành mảng Promise:

```ts
const orders = await Promise.all(ids.map((id) => api.fetchOrder(id)));
```

## Cú pháp

```ts
const [a, b] = await Promise.all([việcA(), việcB()]);
const results = await Promise.all(list.map((x) => việc(x)));
const settled = await Promise.allSettled(list.map((x) => việc(x)));
// settled[i].status === 'fulfilled' ? settled[i].value : settled[i].reason
```

## Ví dụ — sửa và bấm ▶ Thử ngay

So sánh tuần tự và song song:

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const api = {
  async fetchOrder(id: string) {
    await sleep(100);
    return { id, status: 'Open' };
  },
};
const ids = ['SO-1', 'SO-2', 'SO-3', 'SO-4'];

let t = Date.now();
for (const id of ids) await api.fetchOrder(id);
console.log(`sequential: ~${Date.now() - t} ms`);    // ~400

t = Date.now();
const orders = await Promise.all(ids.map((id) => api.fetchOrder(id)));
console.log(`parallel:   ~${Date.now() - t} ms`);    // ~100
console.log(orders.map((o) => o.id));                // giữ đúng thứ tự
```

Kết quả theo thứ tự đầu vào, không theo thứ tự xong:

```ts try
const after = (ms: number, value: string) => new Promise<string>((r) => setTimeout(() => r(value), ms));
const results = await Promise.all([after(120, 'slow'), after(10, 'fast'), after(60, 'medium')]);
console.log(results);   // [ 'slow', 'fast', 'medium' ]
```

Một cái lỗi là cả nhóm lỗi; `allSettled` cho biết từng cái:

```ts try
async function fetchOrder(id: string) {
  await new Promise((r) => setTimeout(r, 20));
  if (id === 'SO-2') throw new Error(`SO-2 not found`);
  return id;
}
const ids = ['SO-1', 'SO-2', 'SO-3'];

try {
  await Promise.all(ids.map(fetchOrder));
} catch (e) {
  console.log('all failed because:', (e as Error).message);
}

const settled = await Promise.allSettled(ids.map(fetchOrder));
for (const [i, s] of settled.entries()) {
  console.log(ids[i], s.status, s.status === 'fulfilled' ? s.value : (s.reason as Error).message);
}
```

## Khi nào dùng / khi nào không

- **Dùng** khi các việc **độc lập** (đọc nhiều đơn, tải nhiều file).
- **Không dùng** khi bước sau cần kết quả bước trước, hoặc khi thao tác trên **cùng một trang** (bấm, gõ): các thao tác giao diện chạy song song sẽ giẫm chân nhau. Khi đó dùng `for...of + await`.
- Cẩn thận khi gọi song song **hàng trăm** request: có thể làm quá tải hệ thống được test.

## Lỗi hay gặp

- **Quên `await`**: `const orders = Promise.all(...)` là một Promise, không phải mảng.
- **Truyền hàm thay vì Promise**: `Promise.all([api.fetchOrder])` (không gọi hàm). Phải **gọi**: `api.fetchOrder('SO-1')`.
- **Quên `return` trong map có `{ }`**: `ids.map((id) => { api.fetchOrder(id) })` cho mảng `undefined`, `Promise.all` xong ngay mà không chờ gì.
- **Mong thứ tự "xong trước"**: kết quả luôn theo thứ tự đầu vào.
