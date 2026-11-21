---
id: typeof
title: typeof — hỏi "giá trị này thuộc kiểu gì?"
cat: A
summary: Toán tử trả về tên kiểu của một giá trị dưới dạng chuỗi, ví dụ 'string', 'number'.
related: string-number-boolean, null-undefined, array-isarray
---

## Là gì

Mỗi giá trị trong JavaScript đều có một **kiểu** (type): chữ là `string`, số là `number`, đúng/sai là `boolean`… Toán tử **`typeof`** trả lời câu hỏi "giá trị này thuộc kiểu gì?". Câu trả lời luôn là **một chuỗi** (string), ví dụ `'number'`.

Trong test, bạn dùng `typeof` để kiểm tra một giá trị đọc được có đúng kiểu không (ví dụ số lượng phải là số, không phải chữ `"12"`).

## Cú pháp

```ts
typeof giáTrị        // không cần dấu ngoặc
typeof (giáTrị)      // có ngoặc cũng được
```

## Bảng kết quả — học thuộc bảng này

| Giá trị | `typeof` trả về | Ghi chú |
|---|---|---|
| `'SO-10001'` | `'string'` | chữ, trong dấu nháy |
| `12`, `3.5`, `NaN` | `'number'` | mọi con số, kể cả NaN |
| `true`, `false` | `'boolean'` | |
| `undefined` | `'undefined'` | biến chưa có giá trị |
| `null` | **`'object'`** ⚠️ | **bẫy!** không phải `'null'` |
| `[1, 2, 3]` | **`'object'`** ⚠️ | **bẫy!** mảng cũng là `'object'` |
| `{ id: 1 }` | `'object'` | |
| `function () {}` | `'function'` | |

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = 'SO-10001';
const quantity = 12;
const comment = null;
const items = ['A', 'B'];

console.log(typeof orderId);   // string
console.log(typeof quantity);  // number
console.log(typeof comment);   // object  ← bẫy
console.log(typeof items);     // object  ← bẫy
```

## Lỗi hay gặp

- **Đoán `typeof null` là `'null'`** → sai, kết quả là `'object'`. Đây là một lỗi lịch sử của JavaScript, không sửa được nữa. Muốn biết có phải `null` không, hãy so sánh trực tiếp: `value === null`.
- **Đoán `typeof []` là `'array'`** → sai, kết quả là `'object'`. Muốn biết có phải mảng không, dùng [`Array.isArray(value)`](#/syntax/array-isarray).
- **So sánh với kiểu không có dấu nháy**: `typeof x === string` là sai (string ở đây là một tên biến không tồn tại). Phải viết `typeof x === 'string'`.

## Mẹo kiểm tra "đúng kiểu" an toàn

```ts try
function kindOf(value: unknown): string {
  if (value === null) return 'null';          // kiểm tra null TRƯỚC
  if (Array.isArray(value)) return 'array';   // rồi tới mảng
  return typeof value;                        // còn lại typeof trả đúng
}
console.log(kindOf(null), kindOf([1]), kindOf('a'), kindOf(5));
```
