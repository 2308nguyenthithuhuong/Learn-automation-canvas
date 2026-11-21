---
id: async-await
title: async / await — chờ một việc bất đồng bộ xong, viết như code bình thường
cat: A
summary: Đánh dấu hàm bằng async để dùng await bên trong; await dừng hàm đó lại cho tới khi Promise có kết quả rồi trả về giá trị.
related: promise, await-pitfalls, try-catch-finally, ts-promise-type, promise-all, for-of
---

## Là gì

Gần như **mọi thao tác** trong Playwright đều là bất đồng bộ (asynchronous): mở trang, bấm nút, đọc chữ, gọi API. Chúng trả về [Promise](#/syntax/promise). **`await`** nói: "**dừng hàm này ở đây**, chờ Promise có kết quả, rồi đưa kết quả cho tôi". Nhờ đó code bất đồng bộ đọc từ trên xuống như code bình thường.

- **`await`** chỉ dùng được bên trong một hàm được đánh dấu **`async`** (hoặc ở cấp cao nhất của một module).
- Một hàm `async` **luôn trả về Promise**: `return 5` trong hàm async nghĩa là trả về `Promise<number>`. Người gọi phải `await` nó.
- Nếu Promise **reject** (lỗi), `await` sẽ **ném lỗi** ngay tại dòng đó, bắt được bằng [`try / catch`](#/syntax/try-catch-finally).

Đây là lý do mọi test Playwright có dạng `test('...', async ({ page }) => { await ... })`.

## Cú pháp

```ts
async function tên(thamSố: Kiểu): Promise<KiểuKếtQuả> {
  const a = await việcBấtĐồngBộ1();
  const b = await việcBấtĐồngBộ2(a);
  return b;
}

const tên2 = async (x: string) => { await ...; };   // arrow function async

const kếtQuả = await tên(giáTrị);                    // gọi hàm async
```

## Ví dụ — sửa và bấm ▶ Thử ngay

(Ở đây `fetchOrder` là một API giả, trả về sau 50 ms.)

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function fetchOrder(id: string): Promise<{ id: string; quantity: number }> {
  await sleep(50);                       // giả lập gọi mạng
  return { id, quantity: 12 };
}

async function openQuantity(id: string): Promise<number> {
  const order = await fetchOrder(id);    // chờ, rồi có order
  return order.quantity - 4;
}

console.log(await openQuantity('SO-1'));   // 8
```

Hàm async luôn trả về Promise:

```ts try
async function five(): Promise<number> {
  return 5;
}
const p = five();
console.log(p instanceof Promise);   // true
console.log(await p);                // 5
```

Lỗi trong hàm async: bắt bằng try/catch quanh `await`:

```ts try
async function loadConfig(name: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 20));
  if (name !== 'default') throw new Error(`Config "${name}" not found`);
  return 'ok';
}

try {
  console.log(await loadConfig('default'));
  console.log(await loadConfig('missing'));
} catch (e) {
  console.log('caught:', (e as Error).message);
}
```

Các bước tuần tự: mỗi `await` chờ bước trước xong:

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function step(name: string) {
  await sleep(30);
  console.log('done:', name);
}

await step('open page');
await step('fill form');
await step('submit');
```

## Lỗi hay gặp

- **Quên `await`**: biến nhận về Promise thay vì giá trị; câu lệnh "chạy" nhưng thật ra chưa xong. Xem chi tiết ở [lỗi hay gặp với await](#/syntax/await-pitfalls).
- **`await` trong hàm không có `async`**: lỗi `'await' expressions are only allowed within async functions`. Thêm `async` vào hàm gần nhất chứa `await` (kể cả arrow function bên trong `.map` hay callback).
- **Quên rằng hàm async trả về Promise**: `if (await isVisible())` đúng; `if (isVisible())` luôn đúng vì Promise là truthy.
- **`await` trong `.forEach`**: không chờ. Dùng `for...of`.
- **Khai báo kiểu trả về không có `Promise<>`**: `async function f(): number` → lỗi. Phải là `Promise<number>`.
