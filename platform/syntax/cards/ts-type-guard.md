---
id: ts-type-guard
title: type guard `(x): x is T => ...` — hàm kiểm tra kiểu tự viết
cat: A
summary: Hàm trả về boolean với kiểu trả về đặc biệt `x is T`; khi nó trả true, TypeScript hiểu x có kiểu T trong nhánh đó (và cả sau .filter).
related: ts-narrowing, ts-any-unknown, array-filter, ts-nullable, json
---

## Là gì

Dữ liệu đến từ bên ngoài (file JSON, API, `window.APP_CONFIG`) có kiểu [`unknown`](#/syntax/ts-any-unknown): TypeScript không biết gì về nó. Bạn phải **kiểm tra thật** lúc chạy: có phải object không, có thuộc tính `id` kiểu chuỗi không… Gom các kiểm tra đó vào một hàm thì gọn, nhưng một hàm thường trả `boolean` **không** báo cho TypeScript biết điều gì.

**Type guard** là một hàm như vậy với kiểu trả về đặc biệt **`x is T`** ("x là T"). Khi hàm trả `true`, TypeScript [thu hẹp](#/syntax/ts-narrowing) `x` thành `T` trong nhánh `if`, như với `typeof`.

Ứng dụng hay gặp thứ hai: **lọc bỏ `undefined`/`null`** khỏi mảng mà kiểu cũng được thu hẹp theo:

```ts
const present = values.filter((v): v is string => v !== undefined);   // string[]
```

Trách nhiệm của bạn: phần thân hàm phải **thật sự** kiểm tra đúng. TypeScript tin lời hàm; nếu hàm nói dối, lỗi sẽ xuất hiện lúc chạy.

## Cú pháp

```ts
function isT(x: unknown): x is T {
  return /* các kiểm tra thật */;
}

const isT = (x: unknown): x is T => ...;

if (isT(data)) { /* data: T */ }
list.filter((x): x is T => ...)      // mảng kết quả có kiểu T[]
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
interface Order { id: string; quantity: number }

function isOrder(x: unknown): x is Order {
  return (
    typeof x === 'object' && x !== null &&
    'id' in x && typeof x.id === 'string' &&
    'quantity' in x && typeof x.quantity === 'number'
  );
}

const inputs: unknown[] = [
  JSON.parse('{"id":"SO-1","quantity":12}'),
  JSON.parse('{"id":"SO-2","quantity":"12"}'),   // quantity là chuỗi: không hợp lệ
  null,
];

for (const data of inputs) {
  if (isOrder(data)) {
    console.log('order', data.id, data.quantity + 1);   // data: Order
  } else {
    console.log('rejected', JSON.stringify(data));
  }
}
```

Lọc bỏ `undefined` mà kiểu cũng theo:

```ts try
const cells: (string | undefined)[] = ['P100', undefined, 'P200', undefined];

const plain = cells.filter((c) => c !== undefined);                 // kiểu vẫn có thể là (string | undefined)[] với TypeScript cũ
const typed = cells.filter((c): c is string => c !== undefined);    // string[]

console.log(typed.map((c) => c.toLowerCase()));
console.log(plain.length, typed.length);
```

Kiểm tra một giá trị có thuộc union literal không:

```ts try
const KINDS = ['SO', 'PO'] as const;
type Kind = (typeof KINDS)[number];

const isKind = (x: string): x is Kind => (KINDS as readonly string[]).includes(x);

for (const text of ['SO', 'XX']) {
  console.log(text, isKind(text) ? 'is a Kind' : 'not a Kind');
}
```

## Lỗi hay gặp

- **Viết `: boolean` thay vì `: x is T`**: hàm chạy đúng nhưng TypeScript không thu hẹp kiểu; bạn vẫn bị báo lỗi khi dùng `data.id`.
- **Kiểm tra thiếu**: guard chỉ kiểm tra `'id' in x` nhưng tuyên bố `x is Order` → TypeScript tin là có `quantity`, lúc chạy ra `undefined`. Kiểm tra **mọi** thuộc tính bạn sẽ dùng.
- **Quên `x !== null`**: `typeof null === 'object'`, nên `typeof x === 'object'` một mình để lọt `null`.
- **Tên tham số trong `x is T` không khớp**: phải là đúng tên tham số của hàm (`(data: unknown): data is Order`).
- **Dùng `as Order` thay cho guard**: ép kiểu không kiểm tra gì cả. Với dữ liệu bên ngoài, luôn kiểm tra.
