---
id: ts-interface
title: interface X { ... } — đặt tên cho hình dạng của một object
cat: A
summary: interface mô tả một object có những thuộc tính nào, kiểu gì; dùng lại cho tham số, biến và giá trị trả về.
related: ts-type-alias, ts-optional-property, ts-type-annotation, object-literal, declare-global
---

## Là gì

Thay vì viết đi viết lại `{ id: string; plant: string; quantity: number }` ở mọi hàm, bạn **đặt tên** cho hình dạng đó một lần bằng **`interface`**:

```ts
interface OrderLine {
  id: string;
  plant: string;
  quantity: number;
}
```

Từ đó, `OrderLine` là một **kiểu** dùng được ở mọi nơi: `function openQuantity(line: OrderLine)`, `const lines: OrderLine[]`. Nếu một object thiếu thuộc tính, thừa thuộc tính lạ, hay sai kiểu, TypeScript báo ngay. Và khi gõ `line.` trình soạn thảo gợi ý đúng các thuộc tính.

Interface chỉ là **kiểu**: nó biến mất hoàn toàn khi chạy, không tạo ra giá trị nào.

## Cú pháp

```ts
interface TênKiểu {
  thuộcTính1: Kiểu1;
  thuộcTính2?: Kiểu2;                // dấu ? = tùy chọn (optional)
  readonly id: string;               // không được gán lại
  alerts: string[];
  customer: { name: string };        // object lồng
  label(): string;                   // phương thức
}

interface UrgentOrder extends OrderLine {   // mở rộng interface khác
  dueDate: string;
}
```

Tên interface viết **PascalCase** (mỗi từ viết hoa chữ đầu): `OrderLine`, `AppConfig`.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
interface OrderLine {
  id: string;
  material: string;
  quantity: number;
  confirmed?: number;     // có thể chưa có
}

function openQuantity(line: OrderLine): number {
  return line.quantity - (line.confirmed ?? 0);
}

const lines: OrderLine[] = [
  { id: 'L1', material: 'M-77', quantity: 10, confirmed: 4 },
  { id: 'L2', material: 'M-12', quantity: 5 },
  // { id: 'L3', material: 'M-1' },          // tsc: Property 'quantity' is missing
  // { id: 'L4', materail: 'M-1', quantity: 1 },  // tsc: 'materail' does not exist... Did you mean 'material'?
];

for (const line of lines) console.log(line.id, openQuantity(line));
```

`extends`: kế thừa thuộc tính từ interface khác:

```ts try
interface Order {
  id: string;
  status: 'Open' | 'Closed';
}
interface PurchaseOrder extends Order {
  supplier: string;
}

const po: PurchaseOrder = { id: 'PO-1', status: 'Open', supplier: 'ACME' };
function describe(o: Order): string {
  return `${o.id} (${o.status})`;
}
console.log(describe(po));   // PurchaseOrder dùng được ở chỗ cần Order
```

## So sánh với `type`

`interface X { ... }` và [`type X = { ... }`](#/syntax/ts-type-alias) gần như thay thế được cho nhau khi mô tả object. Khác biệt chính:
- `type` đặt tên được cho **mọi** kiểu: union `'A' | 'B'`, kiểu hàm, tuple. `interface` chỉ cho object.
- `interface` **gộp được** khi khai báo nhiều lần cùng tên (dùng để bổ sung cho kiểu có sẵn, ví dụ [`declare global { interface Window { ... } }`](#/syntax/declare-global)).

Quy ước đơn giản: object dùng `interface` (hoặc `type`, miễn là thống nhất trong dự án); mọi thứ khác dùng `type`.

## Lỗi hay gặp

- **Dùng `=` hoặc `,` sai chỗ**: `interface X = { ... }` sai (đó là cú pháp của `type`). Bên trong, ngăn cách bằng `;` hoặc xuống dòng.
- **Dùng interface như một giá trị**: `console.log(OrderLine)` hay `new OrderLine()` → lỗi; interface không tồn tại lúc chạy.
- **Gõ sai tên thuộc tính trong object literal**: TypeScript báo "Object literal may only specify known properties". Đọc gợi ý "Did you mean".
- **Thuộc tính optional nhưng dùng như bắt buộc**: `line.confirmed + 1` → lỗi `possibly 'undefined'` (TS18048). Dùng `?? 0`. Xem [thuộc tính optional](#/syntax/ts-optional-property).
- **Sao chép interface sang nhiều file**: các bản sao không tự cập nhật. Khai báo một lần, `export`, rồi `import type` ở nơi dùng.
