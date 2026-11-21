---
id: property-access
title: obj.key / obj[key] — đọc thuộc tính của object
cat: A
summary: Đọc giá trị của một thuộc tính bằng dấu chấm (tên cố định) hoặc ngoặc vuông (tên nằm trong một biến).
related: object-literal, optional-chaining, ts-record, keyof-typeof, object-entries
---

## Là gì

Sau khi có một [object](#/syntax/object-literal), bạn cần **lấy ra** từng ô của nó. Có hai cách:

- **Dấu chấm** `order.plant`: khi bạn **biết tên** thuộc tính lúc viết code. Ngắn gọn, dùng 90% thời gian.
- **Ngoặc vuông** `order[key]`: khi tên thuộc tính **nằm trong một biến** (chỉ biết lúc chạy), hoặc tên có ký tự đặc biệt (`order['Sold-To']`).

Ví dụ thực tế: bạn có danh sách tên cột `['plant', 'status']` và muốn đọc từng cột của một hàng. Tên cột nằm trong biến, nên phải dùng `row[column]`.

Đọc một thuộc tính **không tồn tại** không báo lỗi, mà cho ra [`undefined`](#/syntax/null-undefined).

## Cú pháp

```ts
obj.tênThuộcTính          // tên cố định
obj['tên thuộc tính']     // tên là một chuỗi
obj[biến]                 // tên lấy từ biến
obj.a.b.c                 // đi sâu vào object lồng nhau
obj.key = giáTrị          // gán (cả hai cách đều gán được)
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const order = { id: 'SO-1', plant: 'P100', 'Sold-To': '1020' };

console.log(order.plant);        // P100
console.log(order['plant']);     // P100 (giống hệt)
console.log(order['Sold-To']);   // 1020 (bắt buộc ngoặc vuông vì có dấu -)
console.log((order as any).status);  // undefined: không có thuộc tính này
```

Tên thuộc tính nằm trong biến:

```ts try
const row: Record<string, string> = { plant: 'P100', status: 'Open', material: 'M-77' };
const columns = ['plant', 'status'];

for (const column of columns) {
  console.log(column, '=', row[column]);   // phải dùng [ ], không phải row.column
}
console.log(row.column);   // undefined: tìm thuộc tính TÊN LÀ "column"
```

Gán bằng ngoặc vuông, ví dụ đếm số lần xuất hiện:

```ts try
const alerts = ['LATE', 'PEND-CONF', 'LATE'];
const counts: Record<string, number> = {};
for (const code of alerts) {
  counts[code] = (counts[code] ?? 0) + 1;
}
console.log(counts);   // { LATE: 2, 'PEND-CONF': 1 }
```

## Lỗi hay gặp

- **Dùng dấu chấm với biến**: `row.column` đọc thuộc tính tên "column", không phải giá trị của biến `column`. Dùng `row[column]`.
- **Quên nháy trong ngoặc vuông**: `order[plant]` tìm biến `plant` (có thể không tồn tại). Tên cố định viết `order['plant']` hoặc `order.plant`.
- **Đọc sâu khi tầng giữa là undefined**: `order.customer.name` khi không có `customer` → `Cannot read properties of undefined`. Dùng [`order.customer?.name`](#/syntax/optional-chaining).
- **Gõ sai tên**: `order.materail` cho ra `undefined` (JavaScript) hoặc lỗi `TS2551 ... Did you mean 'material'?` (TypeScript). Đọc kỹ gợi ý của TypeScript.
- **Chữ hoa/thường**: `order.Plant` khác `order.plant`.
