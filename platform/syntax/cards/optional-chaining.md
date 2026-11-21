---
id: optional-chaining
title: a?.b / a?.[i] — đọc an toàn khi có thể là null/undefined
cat: A
summary: Nếu phần bên trái là null hoặc undefined thì dừng và cho ra undefined thay vì báo lỗi; còn lại đọc bình thường.
related: nullish-coalescing, null-undefined, property-access, ts-nullable, ts-optional-property
---

## Là gì

Lỗi phổ biến nhất của người mới: `TypeError: Cannot read properties of undefined`. Nó xảy ra khi bạn đọc `row.plant` mà `row` lại là `undefined` (ví dụ `find` không tìm thấy hàng), hoặc `order.customer.name` khi đơn không có `customer`.

**Optional chaining** (`?.`, "chuỗi tùy chọn") nói: "nếu thứ bên trái là `null` hoặc `undefined` thì **dừng lại và cho ra `undefined`**, đừng báo lỗi; nếu không thì đọc tiếp như bình thường".

Thường đi kèm với [`??`](#/syntax/nullish-coalescing) để thay `undefined` bằng một giá trị dự phòng: `row?.plant ?? '(none)'`.

## Cú pháp

```ts
a?.b          // thuộc tính
a?.[i]        // phần tử mảng / khóa trong biến
a?.b?.c       // nhiều tầng
a?.method()   // gọi phương thức nếu a tồn tại
fn?.()        // gọi hàm nếu fn tồn tại
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
type Order = { id: string; customer?: { name: string } };

const withCustomer: Order = { id: 'SO-1', customer: { name: 'ACME' } };
const without: Order = { id: 'SO-2' };

console.log(withCustomer.customer?.name);   // ACME
console.log(without.customer?.name);        // undefined (không lỗi)
// console.log(without.customer.name);      // TypeError!
```

Với kết quả của `find` và với mảng:

```ts try
const rows = [{ id: 'SO-1', alerts: ['LATE'] }];

const hit = rows.find((r) => r.id === 'SO-1');
const miss = rows.find((r) => r.id === 'SO-9');

console.log(hit?.alerts?.[0]);    // LATE
console.log(miss?.alerts?.[0]);   // undefined
console.log(miss?.alerts.length ?? 0);   // 0  (kết hợp với ??)
```

Gọi phương thức tùy chọn:

```ts try
const cell: string | undefined = undefined;
console.log(cell?.trim());               // undefined, không lỗi
console.log(cell?.trim() ?? '(empty)');  // (empty)
```

## Khi nào dùng / khi nào không

- **Dùng** khi giá trị **được phép** vắng mặt (thuộc tính optional, cột có thể trống).
- **Không dùng** để "che" lỗi: nếu hàng **bắt buộc phải có** mà lại không có, test nên **fail rõ ràng** với thông điệp tốt, thay vì âm thầm ra `undefined` rồi fail khó hiểu ở chỗ khác. Lúc đó hãy kiểm tra và [`throw`](#/syntax/throw-error).

## Lỗi hay gặp

- **Viết `a?[0]`** (thiếu dấu chấm): với mảng phải là `a?.[0]`.
- **Đặt `?.` sai chỗ**: `order?.customer.name` vẫn lỗi khi `customer` vắng mặt, vì `?.` chỉ bảo vệ `order`. Đặt ở chỗ có thể trống: `order.customer?.name`.
- **Gán qua `?.`**: `order?.status = 'x'` là lỗi cú pháp; `?.` chỉ để đọc.
- **Rải `?.` khắp nơi**: giấu bug. Chỉ dùng nơi giá trị thật sự có thể vắng.
