---
id: ts-type-alias
title: type X = { ... } — đặt tên cho một kiểu bất kỳ
cat: A
summary: type đặt tên cho mọi loại kiểu: object, union 'A' | 'B', kiểu hàm, mảng; dùng lại như interface.
related: ts-interface, ts-union-literal, ts-function-type, ts-type-annotation, keyof-typeof
---

## Là gì

**`type Tên = ...`** tạo một **bí danh kiểu** (type alias): một cái tên ngắn cho một kiểu, có thể dài. Khác với [`interface`](#/syntax/ts-interface) chỉ dành cho object, `type` đặt tên được cho **mọi** kiểu:

| Ví dụ | Mô tả |
|---|---|
| `type Order = { id: string; qty: number }` | hình dạng object |
| `type Status = 'Open' \| 'Closed'` | một trong vài giá trị ([union](#/syntax/ts-union-literal)) |
| `type Predicate = (rows: Row[]) => boolean` | [kiểu hàm](#/syntax/ts-function-type) |
| `type Pair = [string, number]` | tuple: mảng đúng 2 phần tử, kiểu cố định |
| `type Ids = string[]` | mảng |
| `type MaybeOrder = Order \| undefined` | có thể vắng mặt |

Giống interface, `type` chỉ tồn tại lúc biên dịch; khi chạy nó biến mất.

## Cú pháp

```ts
type TênKiểu = KiểuBấtKỳ;

type Order = {
  id: string;
  status: Status;          // dùng type khác
  note?: string;           // tùy chọn
};

type UrgentOrder = Order & { dueDate: string };   // & : ghép hai kiểu (giao)
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
type Status = 'Open' | 'In Transit' | 'Delivered';
type Order = { id: string; status: Status; quantity: number };
type OrderCheck = (order: Order) => boolean;

const isOpen: OrderCheck = (o) => o.status === 'Open';
const isBig: OrderCheck = (o) => o.quantity >= 10;

const orders: Order[] = [
  { id: 'SO-1', status: 'Open', quantity: 12 },
  { id: 'SO-2', status: 'Delivered', quantity: 3 },
  // { id: 'SO-3', status: 'Lost', quantity: 1 },   // tsc: '"Lost"' is not assignable to type 'Status'
];

console.log(orders.filter(isOpen).map((o) => o.id));
console.log(orders.filter(isBig).map((o) => o.id));
```

Tuple và ghép kiểu bằng `&`:

```ts try
type Cell = [label: string, value: string];   // tuple có tên cho từng vị trí
const cells: Cell[] = [['Plant', 'P100'], ['Status', 'Open']];
for (const [label, value] of cells) console.log(`${label} = ${value}`);

type Base = { id: string };
type WithDue = Base & { dueDate: string };
const o: WithDue = { id: 'SO-9', dueDate: '2026-04-01' };
console.log(o);
```

## So sánh với `interface`

- Mô tả **object**: cả hai đều được. Chọn một cách và dùng thống nhất.
- **Union, kiểu hàm, tuple**: chỉ `type`.
- **Mở rộng**: interface dùng `extends`, type dùng `&`.
- **Bổ sung cho kiểu có sẵn** (khai báo lại cùng tên để thêm thuộc tính): chỉ `interface`.

## Lỗi hay gặp

- **Quên dấu `=`**: `type Order { ... }` sai; phải `type Order = { ... }`.
- **Khai báo trùng tên hai lần**: `type` không gộp được, báo `Duplicate identifier`.
- **Dùng type như giá trị**: `Status.Open` hay `console.log(Status)` → lỗi, type không tồn tại lúc chạy. Cần giá trị lúc chạy thì dùng [`as const`](#/syntax/as-const) hoặc [`enum`](#/syntax/ts-enum).
- **Đặt tên viết thường**: được, nhưng quy ước là **PascalCase** cho kiểu (`OrderLine`), camelCase cho biến (`orderLine`).
