---
id: ts-partial
title: Partial<T> — mọi thuộc tính đều thành tùy chọn
cat: A
summary: Partial<T> tạo ra kiểu giống T nhưng mọi thuộc tính đều có dấu ?; dùng cho tham số "ghi đè" kết hợp với { ...defaults, ...overrides }.
related: spread, ts-optional-property, ts-record, ts-generics, ts-interface
---

## Là gì

Khi tạo dữ liệu thử, bạn có một bộ **giá trị mặc định** đầy đủ, và mỗi test chỉ muốn **ghi đè** vài trường. Tham số "ghi đè" đó nên chấp nhận **bất kỳ tập con nào** các thuộc tính, nhưng mỗi thuộc tính nếu có thì phải **đúng kiểu**.

**`Partial<T>`** làm đúng điều đó: nó tạo ra một kiểu mới giống hệt `T` nhưng **mọi thuộc tính đều tùy chọn** (như thể có dấu [`?`](#/syntax/ts-optional-property)). Kết hợp với [spread](#/syntax/spread):

```ts
function salesOrder(overrides: Partial<SalesOrderSpec> = {}): SalesOrderSpec {
  return { ...DEFAULTS, ...overrides };
}
salesOrder({ quantity: 3 });          // chỉ đổi quantity
salesOrder({ quantity: '3' });        // ✘ lỗi kiểu: quantity phải là số
salesOrder({ quantty: 3 });           // ✘ lỗi: không có thuộc tính quantty
```

`Partial` là một **utility type** (kiểu tiện ích) có sẵn của TypeScript, nhận một kiểu khác trong ngoặc nhọn (xem [generics](#/syntax/ts-generics)). Các anh em hay gặp:

| Utility | Nghĩa |
|---|---|
| `Partial<T>` | mọi thuộc tính tùy chọn |
| `Required<T>` | mọi thuộc tính bắt buộc |
| `Pick<T, 'a' \| 'b'>` | chỉ giữ các thuộc tính a, b |
| `Omit<T, 'id'>` | bỏ thuộc tính id |
| `Readonly<T>` | không gán lại được |

## Cú pháp

```ts
type Ghi_đè = Partial<KiểuĐầyĐủ>;
function tạo(overrides: Partial<T> = {}): T {
  return { ...MẶC_ĐỊNH, ...overrides };
}
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
interface SalesOrderSpec {
  soldTo: string;
  material: string;
  plant: string;
  quantity: number;
  urgent: boolean;
}

const DEFAULTS: SalesOrderSpec = {
  soldTo: '1020',
  material: 'M-77',
  plant: 'P100',
  quantity: 10,
  urgent: false,
};

function salesOrder(overrides: Partial<SalesOrderSpec> = {}): SalesOrderSpec {
  return { ...DEFAULTS, ...overrides };
}

console.log(salesOrder());
console.log(salesOrder({ quantity: 3 }));
console.log(salesOrder({ plant: 'P200', urgent: true }));
// salesOrder({ quantity: '3' });   // tsc: Type 'string' is not assignable to type 'number'
```

Cập nhật một phần object:

```ts try
type Settings = { language: string; pageSize: number; darkMode: boolean };

function update(current: Settings, patch: Partial<Settings>): Settings {
  return { ...current, ...patch };
}

const s: Settings = { language: 'EN', pageSize: 50, darkMode: false };
console.log(update(s, { pageSize: 100 }));
console.log(s.pageSize);   // 50: bản gốc không đổi
```

`Omit` và `Pick`:

```ts try
type Order = { id: string; plant: string; quantity: number };
type NewOrder = Omit<Order, 'id'>;            // id do hệ thống sinh
type OrderKey = Pick<Order, 'id'>;

const draft: NewOrder = { plant: 'P100', quantity: 2 };
const key: OrderKey = { id: 'SO-1' };
console.log(draft, key);
```

## Lỗi hay gặp

- **Trả về `Partial<T>` khi người gọi cần `T` đầy đủ**: người gọi phải xử lý `undefined` khắp nơi. Ghép với mặc định để trả về `T` hoàn chỉnh như ví dụ trên.
- **Sai thứ tự spread**: `{ ...overrides, ...DEFAULTS }` làm mặc định đè mất giá trị ghi đè.
- **Ghi đè bằng `undefined`**: `salesOrder({ plant: undefined })` hợp lệ về kiểu nhưng đặt `plant` thành `undefined`. Tránh truyền `undefined` tường minh.
- **Mong `Partial` áp dụng vào object lồng**: `Partial` chỉ "nông": thuộc tính bên trong một object con vẫn bắt buộc.
- **Viết `Partial(T)`** thay vì `Partial<T>`.
