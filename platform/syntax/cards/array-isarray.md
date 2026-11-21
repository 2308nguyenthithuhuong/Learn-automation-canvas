---
id: array-isarray
title: Array.isArray(...) — có phải là mảng không?
cat: A
summary: Hàm trả về true nếu giá trị là một mảng, false nếu không. Dùng thay cho typeof (typeof [] là 'object').
related: typeof, array-literal, null-undefined
---

## Là gì

**Mảng** (array) là một danh sách giá trị có thứ tự, viết trong ngoặc vuông: `['SO-1', 'SO-2']`. Vì `typeof` trả về `'object'` cho mảng (xem [typeof](#/syntax/typeof)), JavaScript cung cấp riêng hàm **`Array.isArray(value)`** để hỏi "đây có phải mảng không?". Kết quả là `true` hoặc `false` (kiểu `boolean`).

## Cú pháp

```ts
Array.isArray(giáTrị)   // → true hoặc false
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
console.log(Array.isArray(['A301', 'A310']));  // true
console.log(Array.isArray([]));                // true  (mảng rỗng vẫn là mảng)
console.log(Array.isArray('A301'));            // false (chuỗi)
console.log(Array.isArray({ length: 2 }));     // false (object giả dạng mảng)
console.log(typeof ['A301']);                  // 'object' ← vì vậy mới cần isArray
```

## Dùng trong điều kiện

```ts try
function describeValue(value: string | string[]): string {
  if (Array.isArray(value)) return value.join(', ');   // nhiều giá trị
  return value;                                         // một giá trị
}
console.log(describeValue(['A301', 'A310']));
console.log(describeValue('1020'));
```

## Lỗi hay gặp

- Viết `value.isArray()`: sai. `isArray` không phải phương thức của giá trị, mà là hàm của `Array`. Phải viết `Array.isArray(value)`.
- Viết `typeof value === 'array'`: không bao giờ đúng, vì typeof không bao giờ trả về `'array'`.
