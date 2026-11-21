---
id: ts-narrowing
title: thu hẹp kiểu (narrowing) bằng === / switch / typeof / 'key' in
cat: A
summary: Sau một phép kiểm tra (===, typeof, in, instanceof, Array.isArray, switch), TypeScript biết chính xác hơn kiểu của biến trong nhánh đó.
related: ts-union-literal, ts-type-guard, typeof, ts-nullable, error-instanceof, if-else
---

## Là gì

Khi một biến có kiểu [union](#/syntax/ts-union-literal) (ví dụ `string | number`, hoặc `Order | undefined`), bạn chỉ được dùng những gì **mọi** nhánh đều có. Nhưng ngay sau một phép kiểm tra, TypeScript **suy luận** được kiểu hẹp hơn bên trong nhánh `if`. Việc này gọi là **thu hẹp kiểu** (narrowing):

```ts
function f(x: string | number) {
  if (typeof x === 'string') {
    x.toUpperCase();      // ở đây x là string
  } else {
    x.toFixed(2);         // ở đây x là number
  }
}
```

Các phép kiểm tra thu hẹp được kiểu:

| Kiểm tra | Dùng cho |
|---|---|
| `x === 'Open'`, `switch (x)` | union literal |
| `typeof x === 'string'` | kiểu cơ bản (string, number, boolean, function…) |
| `x === undefined`, `x === null`, `if (x)` | loại bỏ null/undefined |
| `Array.isArray(x)` | mảng hay không |
| `'key' in x` | object có thuộc tính `key` không |
| `x instanceof Error` | đối tượng của một lớp |
| hàm type guard `isOrder(x)` | điều kiện tự viết, xem [type guard](#/syntax/ts-type-guard) |

**`switch`** là một cách viết gọn cho nhiều `if (x === ...)`: mỗi `case` là một giá trị; nhớ `return` hoặc `break` ở cuối mỗi case.

## Cú pháp

```ts
switch (giáTrị) {
  case 'A':
    ...; return ...;      // hoặc break;
  case 'B':
  case 'C':               // gộp hai case
    ...; return ...;
  default:
    ...;                  // mọi trường hợp còn lại
}

if ('quantity' in data) { data.quantity }   // in: có thuộc tính
```

## Ví dụ — sửa và bấm ▶ Thử ngay

`switch` trên union literal, có kiểm tra "đã xử lý đủ" (exhaustive check):

```ts try
type Status = 'Open' | 'In Transit' | 'Delivered';

function badge(status: Status): string {
  switch (status) {
    case 'Open':
      return 'blue';
    case 'In Transit':
      return 'orange';
    case 'Delivered':
      return 'green';
    default: {
      // Nếu sau này thêm 'Cancelled' vào Status mà quên case, dòng này báo lỗi khi biên dịch:
      const unhandled: never = status;
      throw new Error(`Unhandled status ${unhandled}`);
    }
  }
}
console.log(badge('Open'), badge('Delivered'));
```

`typeof` và `in` với dữ liệu nhiều dạng:

```ts try
type Cell = string | number | { text: string } | null;

function cellText(cell: Cell): string {
  if (cell === null) return '';                     // loại null
  if (typeof cell === 'string') return cell.trim(); // string
  if (typeof cell === 'number') return cell.toFixed(0);  // number
  if ('text' in cell) return cell.text;             // object có text
  return '';
}

console.log([cellText('  Open '), cellText(12.4), cellText({ text: 'P100' }), cellText(null)]);
```

Loại bỏ `undefined` rồi dùng tự do:

```ts try
const rows = [{ id: 'SO-1', plant: 'P100' }];
const row = rows.find((r) => r.id === 'SO-1');   // kiểu: {...} | undefined

if (!row) throw new Error('SO-1 not found');
console.log(row.plant);   // từ đây TypeScript biết row chắc chắn tồn tại
```

## Lỗi hay gặp

- **Quên `break`/`return` trong `switch`**: code "rơi" xuống case tiếp theo (fall-through) và chạy luôn phần của nó.

```ts try
function noBreak(s: string) {
  const out: string[] = [];
  switch (s) {
    case 'Open': out.push('open');      // không break!
    case 'Closed': out.push('closed');
  }
  return out;
}
console.log(noBreak('Open'));   // [ 'open', 'closed' ] ← rơi xuống
```

- **Kiểm tra trong một hàm khác rồi mong TypeScript biết**: `if (isValid(x))` chỉ thu hẹp nếu `isValid` là một [type guard](#/syntax/ts-type-guard) (`x is T`).
- **`typeof x === 'array'` hoặc `typeof x === 'null'`**: không bao giờ đúng. Dùng `Array.isArray(x)` và `x === null`.
- **Thu hẹp bị mất sau `await`** hoặc trong callback với biến `let`: TypeScript không chắc biến không bị đổi. Gán sang một `const` sau khi kiểm tra.
- **Dùng `if (x)` để loại `undefined` khi `0` hoặc `''` hợp lệ**: nó loại luôn cả chúng. Viết `x !== undefined`.
