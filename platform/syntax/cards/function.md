---
id: function
title: function / return — đóng gói một việc để dùng lại
cat: A
summary: Hàm là một đoạn code có tên, nhận đầu vào (tham số) và trả kết quả bằng return.
related: arrow-function, default-parameter, ts-type-annotation, higher-order-function, async-await
---

## Là gì

Một **hàm** (function) giống một chiếc máy nhỏ: bạn đưa vào **nguyên liệu** (gọi là *tham số*, parameter), máy làm một việc và đưa ra **kết quả** (gọi là *giá trị trả về*, return value).

Trong test, bạn lặp lại một việc rất nhiều lần: định dạng mã đơn, tính số lượng còn mở, kiểm tra một hàng có cảnh báo không… Viết việc đó **một lần** thành hàm, rồi **gọi** (call) hàm ở mọi nơi cần. Sửa một chỗ, mọi nơi được sửa theo.

- **Khai báo** hàm (định nghĩa chiếc máy) chưa chạy gì cả.
- **Gọi** hàm `tênHàm(...)` mới thật sự chạy code bên trong.
- **`return`** trả kết quả ra ngoài **và kết thúc hàm ngay lập tức**; các dòng phía sau `return` không chạy.

## Cú pháp

```ts
function tênHàm(thamSố1: Kiểu1, thamSố2: Kiểu2): KiểuTrảVề {
  // thân hàm
  return kếtQuả;
}

const kếtQuả = tênHàm(giáTrị1, giáTrị2);   // gọi hàm
```

- Hàm không có `return` (hoặc `return;` trống) trả về `undefined`. Kiểu trả về của nó ghi là `void`.
- Các phần `: Kiểu` là của TypeScript, xem [chú thích kiểu](#/syntax/ts-type-annotation).

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
function openQuantity(quantity: number, confirmed: number): number {
  return quantity - confirmed;
}

console.log(openQuantity(10, 4));   // 6
console.log(openQuantity(5, 5));    // 0
```

`return` dừng hàm ngay (gọi là "return sớm", early return):

```ts try
function statusLabel(delayDays: number): string {
  if (delayDays <= 0) return 'On time';     // dừng ở đây nếu đúng
  if (delayDays < 7) return 'Late';
  return 'Very late';
}

console.log(statusLabel(0), statusLabel(3), statusLabel(10));
```

Hàm gọi hàm, và hàm không trả về gì:

```ts try
function formatId(prefix: string, n: number): string {
  return `${prefix}-${n}`;
}

function printOrder(n: number): void {
  console.log('Order:', formatId('SO', n));   // không return → trả undefined
}

printOrder(1);
const result = printOrder(2);
console.log(result);   // undefined
```

## Lỗi hay gặp

- **Quên `return`**: hàm tính đúng nhưng không trả ra, nên người gọi nhận `undefined`.

```ts try
function totalWrong(a: number, b: number) {
  a + b;                 // tính xong rồi... bỏ đi
}
function totalRight(a: number, b: number) {
  return a + b;
}
console.log(totalWrong(2, 3), totalRight(2, 3));   // undefined 5
```

- **Xuống dòng ngay sau `return`**: `return` rồi Enter, giá trị ở dòng sau → JavaScript hiểu là `return;` (trả `undefined`). Giữ giá trị (hoặc dấu mở ngoặc) cùng dòng với `return`.
- **Quên dấu `()` khi gọi**: `formatId` (không ngoặc) là *bản thân chiếc máy*, không phải kết quả. Phải viết `formatId('SO', 1)`.
- **Truyền sai số lượng tham số**: TypeScript báo `TS2554: Expected 2 arguments, but got 1`.
- **Viết code sau `return` và mong nó chạy**: không bao giờ chạy.
