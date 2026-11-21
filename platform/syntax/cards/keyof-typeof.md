---
id: keyof-typeof
title: typeof value (vị trí kiểu) / keyof T / T[K] — kiểu sinh ra từ kiểu và giá trị
cat: A
summary: Trong vị trí kiểu, typeof x lấy kiểu của biến x; keyof T là union các tên thuộc tính của T; T[K] là kiểu của thuộc tính K. Ghép lại: keyof typeof OBJ.
related: as-const, ts-record, ts-union-literal, typeof, ts-enum, property-access
---

## Là gì

Ba công cụ để **suy ra kiểu** thay vì viết tay (để kiểu không bao giờ lệch khỏi dữ liệu):

| Viết | Đọc là | Ví dụ với `const COLUMNS = { id: 'Order', plant: 'Plant' } as const` |
|---|---|---|
| `typeof COLUMNS` (ở vị trí kiểu) | "kiểu của biến COLUMNS" | `{ readonly id: 'Order'; readonly plant: 'Plant' }` |
| `keyof T` | "union tên các thuộc tính của T" | `keyof typeof COLUMNS` → `'id' \| 'plant'` |
| `T[K]` | "kiểu của thuộc tính K trong T" (indexed access) | `(typeof COLUMNS)['id']` → `'Order'` |
| `T[keyof T]` | "kiểu của mọi giá trị" | → `'Order' \| 'Plant'` |

**Cẩn thận: có hai `typeof`.** Trong **code chạy** (`typeof x === 'string'`), [`typeof`](#/syntax/typeof) trả về một **chuỗi** lúc chạy. Trong **vị trí kiểu** (sau `:`, trong `type X = ...`), `typeof x` là "kiểu của x" lúc biên dịch. Cùng chữ, hai việc khác nhau.

Ứng dụng: hàm nhận **tên cột** chỉ chấp nhận đúng các tên có trong object cấu hình; thêm cột vào object là kiểu tự cập nhật.

## Cú pháp

```ts
const OBJ = { a: 1, b: 'x' } as const;

type ObjType = typeof OBJ;           // kiểu của biến
type Key = keyof typeof OBJ;         // 'a' | 'b'
type ValueOfA = (typeof OBJ)['a'];   // 1
type AnyValue = (typeof OBJ)[Key];   // 1 | 'x'

interface Order { id: string; qty: number }
type OrderKey = keyof Order;         // 'id' | 'qty'
type Qty = Order['qty'];             // number

function get<K extends keyof Order>(o: Order, k: K): Order[K] { return o[k]; }
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const COLUMNS = {
  id: 'Order',
  plant: 'Plant',
  status: 'Status',
} as const;

type ColumnKey = keyof typeof COLUMNS;               // 'id' | 'plant' | 'status'
type ColumnHeader = (typeof COLUMNS)[ColumnKey];     // 'Order' | 'Plant' | 'Status'

function headerOf(key: ColumnKey): ColumnHeader {
  return COLUMNS[key];
}

const keys = Object.keys(COLUMNS) as ColumnKey[];    // Object.keys trả string[], ép về ColumnKey[]
console.log(keys.map(headerOf));                     // [ 'Order', 'Plant', 'Status' ]
// headerOf('qty');   // tsc: Argument of type '"qty"' is not assignable to parameter of type 'ColumnKey'
```

`keyof` và `T[K]` với interface: hàm đọc thuộc tính có kiểu chính xác:

```ts try
interface Order { id: string; quantity: number; urgent: boolean }

function read<K extends keyof Order>(order: Order, key: K): Order[K] {
  return order[key];
}

const o: Order = { id: 'SO-1', quantity: 12, urgent: true };
const q = read(o, 'quantity');   // kiểu: number
const u = read(o, 'urgent');     // kiểu: boolean
console.log(q + 1, !u);
// read(o, 'plant');             // tsc: '"plant"' is not assignable to '"id" | "quantity" | "urgent"'
```

`typeof` hai nghĩa đứng cạnh nhau:

```ts try
const config = { retries: 3, baseUrl: 'http://localhost' };
type Config = typeof config;          // vị trí KIỂU: { retries: number; baseUrl: string }

const copy: Config = { retries: 1, baseUrl: 'http://example.test' };
console.log(typeof copy.retries);     // vị trí GIÁ TRỊ: chuỗi 'number' lúc chạy
```

## Lỗi hay gặp

- **Viết `keyof COLUMNS`** (thiếu `typeof`): `keyof` cần một **kiểu**, `COLUMNS` là một **giá trị**. Lỗi `'COLUMNS' refers to a value, but is being used as a type`. Viết `keyof typeof COLUMNS`.
- **Quên ngoặc**: `typeof COLUMNS[ColumnKey]` có thể bị hiểu sai; viết `(typeof COLUMNS)[ColumnKey]`.
- **Không có `as const`**: `keyof typeof` vẫn ra tên khóa đúng, nhưng các **giá trị** chỉ là `string`, không phải literal.
- **Tin `Object.keys` trả về `keyof T`**: nó trả `string[]` (vì object lúc chạy có thể có thêm khóa). Ép kiểu có chủ đích như ví dụ, chỉ khi bạn kiểm soát object đó.
- **Nhầm `T[K]` (kiểu) với `obj[key]` (giá trị)**: cái đầu dùng sau `:` hoặc trong `type`, cái sau là code chạy.
