---
id: ts-promise-type
title: Promise<T> / Promise<void> — kiểu của một kết quả bất đồng bộ
cat: A
summary: Promise<T> là kiểu của một Promise sẽ cho ra giá trị kiểu T; hàm async luôn có kiểu trả về Promise<...>; Promise<void> khi không trả gì.
related: promise, async-await, ts-generics, ts-type-annotation, promise-race
---

## Là gì

Một [Promise](#/syntax/promise) là "lời hứa về một giá trị sau này". TypeScript ghi **kiểu của giá trị đó** trong ngoặc nhọn:

| Kiểu | Nghĩa |
|---|---|
| `Promise<number>` | sẽ cho ra một số |
| `Promise<Order>` | sẽ cho ra một `Order` |
| `Promise<Order \| undefined>` | có thể không tìm thấy |
| `Promise<void>` | xong việc, **không** cho ra giá trị gì có ích (như "đã chờ xong") |
| `Promise<never>` | không bao giờ cho ra giá trị: chỉ có thể lỗi (ví dụ một timeout) |

Quy tắc quan trọng: **hàm `async` luôn trả về Promise**. Nên kiểu trả về của nó phải viết là `Promise<...>`:

```ts
async function count(): Promise<number> { return 5; }   // ✔
async function count(): number { return 5; }            // ✘ lỗi TS1064
```

`await` "mở" Promise: `await` một `Promise<Order>` cho ra một `Order`.

## Cú pháp

```ts
async function tên(...): Promise<KiểuKếtQuả> { ... }
const f = async (...): Promise<void> => { ... };
new Promise<KiểuKếtQuả>((resolve, reject) => { ... });
function chờ(ms: number): Promise<void> { ... }
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
interface Order { id: string; status: string }

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function fetchOrder(id: string): Promise<Order | undefined> {
  await sleep(30);
  return id === 'SO-1' ? { id, status: 'Open' } : undefined;
}

const found = await fetchOrder('SO-1');   // kiểu: Order | undefined
const missing = await fetchOrder('SO-9');
console.log(found?.status, missing);
```

`Promise<void>`: chỉ báo "xong":

```ts try
async function cleanup(ids: string[]): Promise<void> {
  for (const id of ids) {
    await new Promise((r) => setTimeout(r, 10));
    console.log('retired', id);
  }
}
const result = await cleanup(['SO-1', 'SO-2']);
console.log(result);   // undefined
```

`Promise<never>` và kiểu của `Promise.race`:

```ts try
function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(`timeout ${ms} ms`)), ms));
}
async function load(): Promise<string> {
  await new Promise((r) => setTimeout(r, 20));
  return 'loaded';
}
const value: string = await Promise.race([load(), timeout(500)]);   // string | never = string
console.log(value);
```

## Lỗi hay gặp

- **Hàm async khai báo kiểu trả về không phải Promise**: `async function f(): string` → lỗi. Viết `Promise<string>`.
- **Gán kết quả chưa `await` vào biến có kiểu giá trị**: `const o: Order = fetchOrder('SO-1')` → lỗi "Type 'Promise<Order>' is not assignable to type 'Order'". Thiếu `await`. Thông điệp này là cách TypeScript báo bạn **quên await**.
- **Dùng `Promise<undefined>` thay cho `Promise<void>`**: `void` là quy ước cho "không trả gì".
- **Quên `<T>` khi tạo Promise**: `new Promise((resolve) => resolve(5))` có kiểu `Promise<unknown>`. Ghi `new Promise<number>(...)`.
