---
id: let
title: let — biến có thể gán lại
cat: A
summary: Khai báo một biến mà giá trị của nó được phép thay đổi về sau, ví dụ một bộ đếm.
related: const, for-loop, while-loop
---

## Là gì

**`let`** cũng tạo ra một biến như [`const`](#/syntax/const), nhưng cho phép **gán lại** (đổi sang giá trị khác) sau đó. Bạn cần nó khi giá trị *thật sự* thay đổi theo thời gian:

- một **bộ đếm**: đếm bao nhiêu hàng có cảnh báo;
- một **kết quả tạm**: số lần thử lại, lần đọc trước đó của một con số;
- biến chạy `i` trong vòng lặp [`for`](#/syntax/for-loop) cổ điển.

Nếu giá trị không đổi, hãy dùng `const`. Thấy chữ `let` là người đọc biết ngay: "biến này sẽ đổi ở đâu đó phía dưới, phải để ý".

## Cú pháp

```ts
let tênBiến = giáTrịBanĐầu;
tênBiến = giáTrịMới;          // gán lại: KHÔNG viết let lần nữa

let tênBiến: KiểuDữLiệu;      // khai báo trước, gán sau (giá trị lúc đầu là undefined)
```

Các cách viết tắt hay dùng với số:

| Viết tắt | Nghĩa |
|---|---|
| `count++` | `count = count + 1` |
| `count--` | `count = count - 1` |
| `total += 5` | `total = total + 5` |
| `total -= 5` | `total = total - 5` |

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
let status = 'Open';
console.log(status);     // Open

status = 'Closed';       // gán lại, không có chữ let
console.log(status);     // Closed
```

Đếm số đơn bị trễ:

```ts try
const delays = [0, 3, 0, 7, 1];
let lateCount = 0;

for (const days of delays) {
  if (days > 0) lateCount++;
}
console.log('Late orders:', lateCount);   // 3
```

Khai báo trước, gán sau:

```ts try
let message: string;
const quantity = 0;

if (quantity === 0) {
  message = 'Nothing to ship';
} else {
  message = `Ship ${quantity} pcs`;
}
console.log(message);
```

## Lỗi hay gặp

- **Viết `let` lại khi gán**: `let count = 0; let count = 1;` → lỗi khai báo trùng. Lần thứ hai chỉ viết `count = 1;`.
- **Dùng `let` cho mọi thứ "cho chắc"**: code vẫn chạy, nhưng mất đi tín hiệu "biến này có đổi". Mặc định dùng `const`.
- **Khai báo trong một khối rồi dùng bên ngoài**: biến `let`/`const` chỉ sống trong cặp `{ }` nơi nó được khai báo (gọi là *phạm vi khối*, block scope).

```ts try
let result = 'unknown';
if (true) {
  let inner = 'only inside';    // chỉ tồn tại trong { }
  result = inner;               // gán cho biến bên ngoài: được
}
console.log(result);            // only inside
// console.log(inner);          // lỗi: inner is not defined
```

- **Dùng `var`**: bạn sẽ thấy `var` trong code cũ trên mạng. Nó có phạm vi lạ, dễ gây bug. Trong code mới, chỉ dùng `const` và `let`.
