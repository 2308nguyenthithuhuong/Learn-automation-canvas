---
id: strict-equality
title: === / !== — so sánh bằng / khác (nghiêm ngặt)
cat: A
summary: So sánh hai giá trị có bằng nhau (===) hay khác nhau (!==) mà không tự đổi kiểu; kết quả là true/false.
related: logical-operators, if-else, string-number-boolean, ts-narrowing
---

## Là gì

Kiểm thử về bản chất là **so sánh**: giá trị thực tế (actual) có bằng giá trị mong đợi (expected) không? Phép so sánh cho ra một [boolean](#/syntax/string-number-boolean): `true` hoặc `false`.

- **`===`** ("bằng nghiêm ngặt"): `true` khi hai giá trị **cùng kiểu và cùng giá trị**.
- **`!==`** ("khác nghiêm ngặt"): ngược lại của `===`.

Các phép so sánh khác: `<`, `>`, `<=`, `>=`.

JavaScript còn có `==` và `!=` (hai dấu bằng). Chúng **tự đổi kiểu** trước khi so sánh, ví dụ `'12' == 12` là `true`. Điều đó che giấu bug (chữ "12" lẽ ra phải được phát hiện). **Luôn dùng `===` và `!==`.**

## Cú pháp

```ts
a === b      // bằng
a !== b      // khác
a < b, a > b, a <= b, a >= b
```

Nhớ: `=` (một dấu) là **gán**, `===` (ba dấu) là **so sánh**.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const status = 'Open';
console.log(status === 'Open');     // true
console.log(status === 'open');     // false: chữ hoa/thường khác nhau
console.log(status !== 'Closed');   // true

console.log(12 === 12);             // true
console.log('12' === 12);           // false: khác kiểu
console.log('12' == 12);            // true  ← == đổi kiểu, che bug
```

So sánh số:

```ts try
const quantity = 8;
const minimum = 10;
console.log(quantity < minimum);    // true
console.log(quantity >= minimum);   // false
```

Mảng và object được so sánh theo **"cùng một cái"**, không phải theo nội dung:

```ts try
const a = ['LATE'];
const b = ['LATE'];
const c = a;
console.log(a === b);   // false: hai mảng khác nhau, dù nội dung giống
console.log(a === c);   // true: c chính là a

// So sánh nội dung: đổi sang chuỗi trước (đơn giản, đủ dùng cho dữ liệu nhỏ)
console.log(JSON.stringify(a) === JSON.stringify(b));   // true
```

## Lỗi hay gặp

- **Dùng `=` trong điều kiện**: `if (status = 'Open')` là *gán*, không phải so sánh, và luôn "đúng". TypeScript thường bắt được; luôn kiểm tra lại số dấu bằng.
- **Dùng `==`**: hoạt động "có vẻ đúng" cho tới khi gặp `'' == 0` (`true`!). Dùng `===`.
- **So sánh mảng/object bằng `===`** và mong so sánh nội dung: luôn `false` với hai mảng khác nhau.
- **So sánh chữ mà không chuẩn hóa**: `'Open ' === 'Open'` là `false` vì có dấu cách thừa. Dùng [`.trim()`](#/syntax/string-methods) với dữ liệu đọc từ màn hình.
- **So sánh với `NaN`**: luôn `false`. Dùng `Number.isNaN(x)`.
