---
id: const
title: const — đặt tên cho một giá trị không đổi
cat: A
summary: Khai báo một biến (một cái tên gắn với một giá trị) mà sau đó không gán lại được.
related: let, string-number-boolean, console-log, as-const
---

## Là gì

Khi viết test, bạn liên tục phải "nhớ" một thứ để dùng lại: mã đơn hàng `'SO-10001'`, số lượng `12`, tên một cột trong bảng… **Biến** (variable) là một cái **tên** bạn đặt cho một giá trị, giống như dán nhãn lên một chiếc hộp. Lần sau chỉ cần gọi tên, không cần gõ lại giá trị.

**`const`** (viết tắt của *constant*, "hằng số") tạo ra một biến **không gán lại được**: một khi nhãn `orderId` đã dán vào hộp chứa `'SO-10001'`, bạn không thể dán nó sang hộp khác. Đó chính là điều ta muốn trong hầu hết trường hợp: một giá trị đọc được từ màn hình, một mã đơn vừa tạo… không nên bị thay đổi "vô tình" ở dòng nào đó phía dưới.

Quy tắc của người viết test chuyên nghiệp: **luôn dùng `const`**, chỉ đổi sang [`let`](#/syntax/let) khi bạn thật sự cần gán lại.

## Cú pháp

```ts
const tênBiến = giáTrị;
const tênBiến: KiểuDữLiệu = giáTrị;   // TypeScript: ghi rõ kiểu (tùy chọn)
```

- Tên biến viết kiểu **camelCase**: chữ đầu thường, mỗi từ sau viết hoa chữ đầu (`orderId`, `expectedQuantity`).
- Tên không được có dấu cách, không bắt đầu bằng số.
- Dấu `;` cuối dòng không bắt buộc, nhưng bộ test thường viết cho thống nhất.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orderId = 'SO-10001';
const quantity = 12;
const isUrgent = true;

console.log(orderId);    // SO-10001
console.log(quantity);   // 12
console.log(isUrgent);   // true
```

Một biến có thể được tính từ biến khác:

```ts try
const price = 25;
const quantity = 4;
const total = price * quantity;   // 100

console.log('Total:', total);
```

## const với mảng và object: "không gán lại" ≠ "không sửa bên trong"

`const` chỉ khóa **cái nhãn**, không khóa **đồ trong hộp**. Với một [mảng](#/syntax/array-literal) hay một [object](#/syntax/object-literal), bạn vẫn thêm/sửa phần tử bên trong được:

```ts try
const codes = ['LATE'];
codes.push('PEND-CONF');          // được: sửa nội dung mảng
console.log(codes);               // [ 'LATE', 'PEND-CONF' ]

const order = { id: 'SO-1', status: 'Open' };
order.status = 'Closed';          // được: sửa thuộc tính
console.log(order.status);        // Closed

// codes = [];                    // KHÔNG được: gán lại cả biến → lỗi
```

## Lỗi hay gặp

- **Gán lại một `const`**: `const count = 0; count = 1;` → lỗi `Assignment to constant variable` (lúc chạy) hoặc `TS2588: Cannot assign to 'count' because it is a constant` (lúc biên dịch). Nếu bạn thật sự cần đổi giá trị (ví dụ một bộ đếm), dùng [`let`](#/syntax/let).
- **Khai báo `const` mà không gán giá trị**: `const orderId;` → lỗi. `const` bắt buộc có `= giáTrị` ngay trên dòng khai báo.
- **Khai báo trùng tên hai lần** trong cùng một khối: `const id = 1; const id = 2;` → lỗi `Cannot redeclare block-scoped variable`. Đặt tên khác (`firstId`, `secondId`).
- **Dùng biến trước khi khai báo**: dòng `console.log(id)` nằm *trên* dòng `const id = ...` → lỗi `Cannot access 'id' before initialization`. Code chạy từ trên xuống dưới.
