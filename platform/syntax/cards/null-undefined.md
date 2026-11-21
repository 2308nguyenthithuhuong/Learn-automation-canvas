---
id: null-undefined
title: null / undefined — "không có giá trị"
cat: A
summary: Hai giá trị đặc biệt nghĩa là "trống": undefined là chưa từng có giá trị, null là cố ý để trống.
related: typeof, optional-chaining, nullish-coalescing, ts-nullable, ts-optional-property
---

## Là gì

Không phải lúc nào dữ liệu cũng có mặt: một đơn hàng chưa có ngày giao, một cột trống, một thuộc tính bị thiếu. JavaScript có **hai** giá trị để nói "không có gì":

| Giá trị | Nghĩa | Thường xuất hiện khi |
|---|---|---|
| **`undefined`** | "chưa từng có giá trị" | biến khai báo mà chưa gán; đọc một thuộc tính không tồn tại; hàm không `return` gì; `list.find(...)` không tìm thấy |
| **`null`** | "cố ý để trống" | dữ liệu trả về nói rõ "ô này rỗng", ví dụ `{ deliveryDate: null }` |

Với người viết test, đây là nguồn bug số một: bạn tưởng có giá trị, nhưng thật ra nó là `undefined`, và dòng tiếp theo bị lỗi `Cannot read properties of undefined`.

## Cú pháp

```ts
let x;                          // x là undefined
const empty = null;             // gán null rõ ràng

value === undefined             // có phải undefined không
value === null                  // có phải null không
value == null                   // ĐÚNG khi là null HOẶC undefined (trường hợp hiếm hoi dùng ==)
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
let notAssigned;
const order = { id: 'SO-1', deliveryDate: null };

console.log(notAssigned);            // undefined
console.log(order.deliveryDate);     // null  (cố ý để trống)
console.log((order as any).plant);   // undefined (không có thuộc tính này)
console.log(['A', 'B'].find((x) => x === 'Z'));  // undefined (không tìm thấy)
```

`typeof` của hai giá trị này:

```ts try
console.log(typeof undefined);   // 'undefined'
console.log(typeof null);        // 'object'  ← bẫy lịch sử, xem thẻ typeof
console.log(null === undefined); // false: hai giá trị khác nhau
console.log(null == undefined);  // true: == coi chúng "gần bằng nhau"
```

Kiểm tra trước khi dùng:

```ts try
const rows = [{ id: 'SO-1', plant: 'P100' }];
const row = rows.find((r) => r.id === 'SO-9');   // không có → undefined

if (row === undefined) {
  console.log('Row SO-9 not found');
} else {
  console.log(row.plant);
}

// Cách ngắn: ?. và ??
console.log(row?.plant ?? '(no plant)');
```

## Lỗi hay gặp

- **Đọc thuộc tính của undefined/null**: `row.plant` khi `row` là `undefined` → `TypeError: Cannot read properties of undefined (reading 'plant')`. Kiểm tra trước, hoặc dùng [`?.`](#/syntax/optional-chaining).
- **Kiểm tra bằng `if (!value)`**: điều này cũng coi `0`, `''` và `false` là "trống". Số lượng `0` là một giá trị hợp lệ! Muốn bắt đúng null/undefined, dùng `value == null` hoặc [`??`](#/syntax/nullish-coalescing).
- **Viết `'undefined'` có nháy**: `x === 'undefined'` so sánh với một chuỗi, không phải giá trị `undefined`. Chỉ `typeof x === 'undefined'` mới dùng chuỗi.
- **Nghĩ `typeof null` là `'null'`**: kết quả là `'object'`. Dùng `value === null`.
