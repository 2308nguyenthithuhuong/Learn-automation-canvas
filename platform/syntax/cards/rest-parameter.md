---
id: rest-parameter
title: (...codes: string[]) — tham số rest, nhận bao nhiêu cũng được
cat: A
summary: Dấu ... trước tham số cuối gom mọi đối số còn lại thành một mảng, để hàm nhận số lượng tham số tùy ý.
related: spread, destructuring, function, higher-order-function
---

## Là gì

Có những hàm mà bạn không biết trước người gọi sẽ truyền bao nhiêu giá trị: "kiểm tra hàng có **các** cảnh báo `'LATE'`, `'PEND-CONF'`…" có thể là 1 mã, 2 mã, hoặc 5 mã. **Tham số rest** (`...tên`) **gom** tất cả đối số còn lại thành **một mảng**.

```ts
has('LATE')                    // codes = ['LATE']
has('LATE', 'PEND-CONF')       // codes = ['LATE', 'PEND-CONF']
has()                          // codes = []
```

Cùng dấu `...`, nhưng ngược nghĩa với [spread](#/syntax/spread): spread *trải* một mảng ra, rest *gom* nhiều giá trị lại.

Rest cũng dùng trong [destructuring](#/syntax/destructuring): `const [first, ...others] = list`, `const { id, ...rest } = order`.

## Cú pháp

```ts
function tên(...danhSách: Kiểu[]) { ... }
function tên(a: string, ...cònLại: number[]) { ... }   // rest phải đứng CUỐI
const tên = (...danhSách: string[]) => ...;

tên(...mảngCóSẵn);   // gọi với một mảng có sẵn: dùng spread để trải ra
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
function sum(...nums: number[]): number {
  let total = 0;
  for (const n of nums) total += n;
  return total;
}

console.log(sum());           // 0
console.log(sum(5));          // 5
console.log(sum(1, 2, 3, 4)); // 10
```

Tham số thường + rest:

```ts try
function logRow(id: string, ...values: string[]): void {
  console.log(`${id}: ${values.join(' | ')} (${values.length} values)`);
}
logRow('SO-1', 'P100', 'Open');
logRow('SO-2');
```

Gọi với một mảng có sẵn: trải ra bằng spread:

```ts try
function hasAll(alerts: string[], ...codes: string[]): boolean {
  return codes.every((c) => alerts.includes(c));
}
const wanted = ['LATE', 'PEND-CONF'];
console.log(hasAll(['LATE', 'PEND-CONF', 'X'], ...wanted));   // true
console.log(hasAll(['LATE'], ...wanted));                      // false
```

Rest trong destructuring object: tách một thuộc tính, giữ phần còn lại:

```ts try
const order = { id: 'SO-1', plant: 'P100', status: 'Open' };
const { id, ...details } = order;
console.log(id);        // SO-1
console.log(details);   // { plant: 'P100', status: 'Open' }
```

## Lỗi hay gặp

- **Đặt rest không ở cuối**: `function f(...a: string[], b: number)` → lỗi `A rest parameter must be last in a parameter list`.
- **Kiểu không phải mảng**: `(...codes: string)` sai; rest luôn là mảng: `(...codes: string[])`.
- **Truyền một mảng mà không trải**: `hasAll(alerts, wanted)` → `codes` là `[['LATE', 'PEND-CONF']]` (mảng lồng) và TypeScript báo lỗi kiểu. Viết `hasAll(alerts, ...wanted)`.
- **Hai tham số rest** trong một hàm: không được, chỉ một.
