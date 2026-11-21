---
id: ts-optional-property
title: thuộc tính optional `prop?: T` — có thể có, có thể không
cat: A
summary: Dấu ? sau tên thuộc tính nghĩa là thuộc tính đó có thể vắng mặt; kiểu của nó trở thành T | undefined và phải xử lý trước khi dùng.
related: ts-interface, nullish-coalescing, optional-chaining, ts-nullable, ts-partial
---

## Là gì

Không phải đơn hàng nào cũng có đủ thông tin: dòng mới tạo chưa có số lượng đã xác nhận, đơn chưa có ngày giao. Trong [interface](#/syntax/ts-interface) hay [type](#/syntax/ts-type-alias), đặt **dấu `?`** sau tên thuộc tính để nói "thuộc tính này **có thể không có**":

```ts
interface OrderLine {
  id: string;
  quantity: number;
  confirmed?: number;     // tùy chọn
}
```

Hệ quả:
- Tạo object **không cần** ghi `confirmed`.
- Khi đọc, `line.confirmed` có kiểu **`number | undefined`**. TypeScript **không cho** dùng nó như một số chắc chắn (`line.confirmed + 1` → lỗi `TS18048: 'line.confirmed' is possibly 'undefined'`). Bạn phải xử lý trường hợp vắng mặt: [`?? 0`](#/syntax/nullish-coalescing), `if (line.confirmed !== undefined)`, hoặc [`?.`](#/syntax/optional-chaining).

Đây chính là điểm mạnh: TypeScript **nhắc** bạn nghĩ đến trường hợp dữ liệu thiếu, nơi bug thường nấp.

Tham số của hàm cũng có thể tùy chọn: `function f(id: string, note?: string)`.

## Cú pháp

```ts
interface X {
  bắtBuộc: string;
  tùyChọn?: number;               // number | undefined khi đọc
}

line.tùyChọn ?? giáTrịMặcĐịnh      // cách xử lý gọn nhất
if (line.tùyChọn !== undefined) { /* ở đây là number */ }

function f(a: string, b?: number) { ... }   // tham số tùy chọn: đặt cuối
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
interface OrderLine {
  id: string;
  quantity: number;
  confirmed?: number;
  note?: string;
}

const lines: OrderLine[] = [
  { id: 'L1', quantity: 10, confirmed: 4 },
  { id: 'L2', quantity: 5 },                         // không có confirmed: hợp lệ
  { id: 'L3', quantity: 8, confirmed: 0, note: 'manual' },
];

for (const line of lines) {
  // const open = line.quantity - line.confirmed;    // tsc: TS18048 possibly 'undefined'
  const open = line.quantity - (line.confirmed ?? 0);
  console.log(line.id, 'open:', open, 'note:', line.note ?? '-');
}
```

Kiểm tra rồi dùng: bên trong `if`, TypeScript biết chắc là số:

```ts try
interface Delivery { id: string; delayDays?: number }

function describe(d: Delivery): string {
  if (d.delayDays === undefined) return `${d.id}: no estimate yet`;
  return `${d.id}: ${d.delayDays > 0 ? `${d.delayDays} days late` : 'on time'}`;
}

console.log(describe({ id: 'D1' }));
console.log(describe({ id: 'D2', delayDays: 3 }));
console.log(describe({ id: 'D3', delayDays: 0 }));
```

Tham số tùy chọn:

```ts try
function label(id: string, suffix?: string): string {
  return suffix ? `${id} (${suffix})` : id;
}
console.log(label('SO-1'), label('SO-2', 'urgent'));
```

## Lỗi hay gặp

- **Dùng thuộc tính optional như bắt buộc**: lỗi TS18048. Xử lý bằng `??`, `?.` hoặc `if`.
- **Bịt lỗi bằng dấu `!`**: `line.confirmed!` nói "tin tôi đi, nó có" và tắt kiểm tra. Nếu dữ liệu thật sự thiếu, bạn nhận `NaN` lúc chạy. Đừng dùng `!` để chữa cháy.
- **Dùng `|| 0` thay vì `?? 0`**: được trong ví dụ này, nhưng với chuỗi rỗng hoặc `false` thì `||` thay sai. Thói quen tốt: `??`.
- **Đánh dấu optional "cho dễ"** những thuộc tính thực ra luôn có: bạn sẽ phải viết `?? ...` ở khắp nơi một cách vô ích. Chỉ dùng `?` khi thuộc tính thật sự có thể vắng.
- **Nhầm `prop?: T` với `prop: T | undefined`**: cái sau bắt buộc phải **ghi** thuộc tính (dù giá trị là `undefined`); cái trước cho phép bỏ hẳn.
