---
id: array-literal
title: [a, b, c] — mảng, list[i] và .length
cat: A
summary: Mảng là một danh sách giá trị có thứ tự; đọc phần tử bằng list[i] (đếm từ 0) và đếm bằng .length.
related: array-push-splice, for-of, array-map, array-isarray, array-includes, spread
---

## Là gì

Khi làm việc với bảng, bạn hiếm khi có *một* giá trị: bạn có **nhiều** mã đơn, **nhiều** cảnh báo, **nhiều** hàng. **Mảng** (array) là một **danh sách có thứ tự**, viết trong ngoặc vuông, các phần tử cách nhau bởi dấu phẩy.

- Mỗi phần tử có một **chỉ số** (index), là vị trí của nó, **đếm từ 0**: phần tử đầu là `list[0]`, thứ hai là `list[1]`…
- **`.length`** cho biết mảng có bao nhiêu phần tử. Phần tử cuối là `list[list.length - 1]`.
- Đọc một vị trí không có phần tử → [`undefined`](#/syntax/null-undefined), không báo lỗi.

## Cú pháp

```ts
const tên = [giáTrị1, giáTrị2, giáTrị3];
const rỗng: string[] = [];            // mảng rỗng, ghi rõ kiểu phần tử

tên[0]                 // phần tử đầu tiên
tên[tên.length - 1]    // phần tử cuối
tên.at(-1)             // cũng là phần tử cuối (cách mới)
tên.length             // số phần tử
tên[1] = giáTrịMới     // thay phần tử ở vị trí 1
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orders = ['SO-1', 'SO-2', 'SO-3'];

console.log(orders[0]);                  // SO-1
console.log(orders[2]);                  // SO-3
console.log(orders.length);              // 3
console.log(orders[orders.length - 1]);  // SO-3 (phần tử cuối)
console.log(orders[3]);                  // undefined: không có vị trí 3
```

Mảng chứa object: dữ liệu một bảng nhỏ:

```ts try
const rows = [
  { id: 'SO-1', plant: 'P100' },
  { id: 'SO-2', plant: 'P200' },
];
console.log(rows[1].plant);    // P200
console.log(rows.length);      // 2
```

`.length` của chuỗi cũng có (số ký tự), và mảng rỗng có length 0:

```ts try
const alerts: string[] = [];
console.log(alerts.length === 0 ? 'no alerts' : 'has alerts');
console.log('SO-10001'.length);   // 8
```

## Lỗi hay gặp

- **Đếm từ 1**: phần tử đầu là `list[0]`, không phải `list[1]`. Phần tử cuối là `list[list.length - 1]`, **không phải** `list[list.length]` (cái đó luôn là `undefined`).
- **Viết `.length()`**: `length` là một thuộc tính, không phải hàm, không có ngoặc.
- **Đọc phần tử của mảng có thể rỗng**: `rows[0].plant` khi `rows` rỗng → lỗi `Cannot read properties of undefined`. Kiểm tra `rows.length` trước, hoặc `rows[0]?.plant`.
- **Dùng `typeof` để kiểm tra mảng**: ra `'object'`. Dùng [`Array.isArray`](#/syntax/array-isarray).
- **So sánh hai mảng bằng `===`**: so sánh "có phải cùng một mảng", không phải nội dung.
