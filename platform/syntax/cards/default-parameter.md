---
id: default-parameter
title: tham số mặc định (sep = '-') — giá trị dùng khi không truyền
cat: A
summary: Cho một tham số giá trị sẵn, được dùng khi người gọi không truyền (hoặc truyền undefined).
related: function, destructuring, nullish-coalescing
---

## Là gì

Nhiều hàm có một tham số mà **hầu như lúc nào** cũng mang cùng một giá trị: dấu phân cách là `'-'`, thời gian chờ là `5000` ms, số lần thử là `3`. Bắt người gọi truyền đi truyền lại giá trị đó thì phiền. **Tham số mặc định** (default parameter) cho phép ghi sẵn giá trị đó ngay trong khai báo hàm: nếu người gọi **không truyền**, hàm dùng giá trị mặc định; nếu truyền, giá trị được truyền thắng.

## Cú pháp

```ts
function tênHàm(a: Kiểu, b: Kiểu = giáTrịMặcĐịnh) { ... }
function tênHàm(a: Kiểu, b = giáTrịMặcĐịnh) { ... }   // TypeScript tự suy ra kiểu từ giá trị
const f = (a: string, sep = '-') => ...;                // với arrow function
```

Tham số có mặc định nên đặt **ở cuối** danh sách.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
function joinCode(prefix: string, n: number, sep = '-'): string {
  return `${prefix}${sep}${n}`;
}

console.log(joinCode('SO', 1));        // SO-1   (dùng mặc định '-')
console.log(joinCode('SO', 1, '/'));   // SO/1   (truyền vào thì thắng)
console.log(joinCode('SO', 1, ''));    // SO1    (chuỗi rỗng cũng là một giá trị được truyền)
```

Chỉ `undefined` mới kích hoạt giá trị mặc định, còn `null` thì không:

```ts try
function wait(ms = 1000): string {
  return `waiting ${ms} ms`;
}
console.log(wait());            // waiting 1000 ms
console.log(wait(undefined));   // waiting 1000 ms
console.log(wait(0));           // waiting 0 ms   (0 là giá trị hợp lệ)
console.log(wait(null as any)); // waiting null ms ← null KHÔNG kích hoạt mặc định
```

Giá trị mặc định có thể tính từ tham số đứng trước:

```ts try
function range(from: number, to = from + 3): number[] {
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}
console.log(range(1));      // [1, 2, 3, 4]
console.log(range(1, 2));   // [1, 2]
```

## Lỗi hay gặp

- **Đặt tham số mặc định ở giữa**: `function f(a = 1, b: number)` → muốn dùng mặc định cho `a` phải gọi `f(undefined, 5)`, rất khó đọc. Đưa tham số có mặc định xuống cuối.
- **Tự viết lại logic mặc định trong thân hàm** (`sep = sep || '-'`): dài hơn và còn sai với `''`. Dùng cú pháp `sep = '-'`.
- **Mong `null` dùng mặc định**: không, chỉ `undefined`.
- **Nhiều tham số tùy chọn**: khi có 3–4 tham số tùy chọn, hãy gom thành một object `{ timeout = 5000, retries = 3 } = {}`, xem [destructuring](#/syntax/destructuring).
