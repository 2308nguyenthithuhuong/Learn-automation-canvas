---
id: await-pitfalls
title: await — lỗi quên await, await trong vòng lặp, return await
cat: A
summary: Các bẫy kinh điển với await: quên await, dùng forEach với async, for...of + await để chạy tuần tự, và vì sao cần return await trong try.
related: async-await, for-of, promise-all, try-catch-finally, promise
---

## Là gì

`await` dễ học nhưng cũng dễ quên, và lỗi do nó gây ra rất khó thấy: **không có thông báo lỗi**, test chỉ chập chờn (lúc xanh lúc đỏ) hoặc "xanh giả". Thẻ này gom các bẫy hay gặp nhất và cách sửa.

## Cú pháp

```ts
const value = await asyncFn();        // ✔ luôn await khi cần kết quả

for (const id of ids) {               // ✔ tuần tự: chờ từng cái
  await process(id);
}

await Promise.all(ids.map((id) => process(id)));   // ✔ song song, chờ tất cả

async function f() {
  try {
    return await risky();             // ✔ return await trong try: lỗi được catch bắt
  } catch { ... }
}
```

## Bẫy 1: quên `await`

Không có `await`, bạn nhận về một **Promise đang chờ**, không phải giá trị. Code chạy tiếp ngay, trước khi việc kia xong.

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function fetchStatus(): Promise<string> {
  await sleep(50);
  return 'Closed';
}

const wrong = fetchStatus();          // quên await
console.log(wrong);                   // Promise { <pending> }
console.log(wrong === 'Closed' as any);   // false ← so sánh Promise với chữ

const right = await fetchStatus();
console.log(right === 'Closed');      // true
```

Một Promise luôn **truthy**, nên điều kiện thiếu `await` luôn đúng:

```ts try
async function isVisible(): Promise<boolean> {
  return false;
}
if (isVisible()) console.log('looks visible... but it is NOT (missing await)');
if (await isVisible()) console.log('never printed');
```

## Bẫy 2: `await` trong `.forEach`

`forEach` không chờ hàm async. Các việc bị "bắn ra" rồi bỏ mặc; dòng sau vòng lặp chạy ngay.

```ts try
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ids = ['SO-1', 'SO-2', 'SO-3'];

const doneA: string[] = [];
ids.forEach(async (id) => { await sleep(20); doneA.push(id); });
console.log('forEach finished with', doneA.length, 'items');   // 0 ← chưa xong gì

const doneB: string[] = [];
for (const id of ids) {
  await sleep(20);
  doneB.push(id);
}
console.log('for...of finished with', doneB.length, 'items');  // 3
```

`for...of + await` chạy **tuần tự** (cái sau chờ cái trước). Đúng khi thứ tự quan trọng (bước 2 cần kết quả bước 1). Khi các việc độc lập và muốn nhanh, chạy song song bằng [`Promise.all`](#/syntax/promise-all).

## Bẫy 3: `return` thiếu `await` trong `try`

Trong `try`, `return promise` (không `await`) trả Promise ra ngoài **trước khi** nó lỗi, nên `catch` và `finally` của hàm **không bắt được** lỗi đó đúng lúc. `return await` chờ ngay trong `try`.

```ts try
async function failLater(): Promise<string> {
  await new Promise((r) => setTimeout(r, 20));
  throw new Error('boom');
}

async function withoutAwait() {
  try {
    return failLater();            // lỗi xảy ra SAU khi đã rời khỏi try
  } catch {
    return 'handled';
  }
}

async function withAwait() {
  try {
    return await failLater();      // lỗi xảy ra trong try → catch bắt được
  } catch {
    return 'handled';
  }
}

console.log(await withAwait());    // handled
try {
  await withoutAwait();
} catch (e) {
  console.log('escaped:', (e as Error).message);   // escaped: boom
}
```

## Lỗi hay gặp

- **Quên `await` trước một assertion của Playwright** (`expect(locator).toBeVisible()`): test kết thúc trước khi kiểm tra xong, có thể "xanh giả". Bật luật lint `no-floating-promises` nếu có thể.
- **`.map(async ...)` mà không `Promise.all`**: nhận mảng Promise, không phải kết quả.
- **`await` bên trong `.filter(async ...)`**: `filter` coi Promise là truthy, giữ lại **mọi** phần tử. Tính kết quả trước bằng `Promise.all`, rồi mới lọc.
- **Thêm `await` vào thứ không phải Promise**: không hại, nhưng là dấu hiệu bạn không chắc hàm đó trả về gì; kiểm tra kiểu của nó.
