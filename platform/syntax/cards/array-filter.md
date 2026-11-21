---
id: array-filter
title: list.filter(x => ...) — giữ lại các phần tử thỏa điều kiện
cat: A
summary: Tạo một mảng MỚI chỉ gồm những phần tử mà hàm điều kiện trả về true; mảng gốc không đổi.
related: array-map, array-find, array-some-every, arrow-function, ts-type-guard
---

## Là gì

**`.filter(hàmĐiềuKiện)`** giống một cái **rây**: đi qua từng phần tử, hỏi hàm điều kiện "giữ hay bỏ?". Phần tử nào hàm trả về `true` (hoặc giá trị truthy) thì được giữ trong mảng **mới**. Mảng gốc không bị thay đổi.

Hàm trả về `true/false` như vậy gọi là **predicate** (hàm điều kiện).

Trong test: lấy các đơn **đang mở**, các hàng thuộc **nhà máy P100**, các cảnh báo **mức cao**, các dòng log **không nằm trong danh sách bỏ qua**…

## Cú pháp

```ts
const mảngMới = mảng.filter((phầnTử) => điềuKiện);
const sốLượng = mảng.filter((phầnTử) => điềuKiện).length;   // đếm
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const rows = [
  { id: 'SO-1', plant: 'P100', status: 'Open' },
  { id: 'SO-2', plant: 'P200', status: 'Closed' },
  { id: 'SO-3', plant: 'P100', status: 'Closed' },
];

const inP100 = rows.filter((r) => r.plant === 'P100');
const openInP100 = rows.filter((r) => r.plant === 'P100' && r.status === 'Open');

console.log(inP100.map((r) => r.id));       // [ 'SO-1', 'SO-3' ]
console.log(openInP100.map((r) => r.id));   // [ 'SO-1' ]
console.log(rows.filter((r) => r.status === 'Closed').length);   // 2
```

Kết hợp `filter` với `map`: lọc trước, biến đổi sau:

```ts try
const quantities = [5, 0, 12, 0, 3];
const labels = quantities
  .filter((q) => q > 0)
  .map((q) => `${q} pcs`);
console.log(labels);   // [ '5 pcs', '12 pcs', '3 pcs' ]
```

Bỏ các phần tử khớp một danh sách mẫu (regex) cần bỏ qua:

```ts try
const IGNORED: RegExp[] = [/favicon/, /^\[HMR\]/];
const entries = ['GET /favicon.ico 404', '[HMR] connected', 'TypeError: x is undefined'];

const real = entries.filter((e) => !IGNORED.some((p) => p.test(e)));
console.log(real);   // [ 'TypeError: x is undefined' ]
```

Bỏ các giá trị rỗng:

```ts try
const cells = ['P100', '', 'P200', ''];
console.log(cells.filter((c) => c !== ''));   // [ 'P100', 'P200' ]
```

## Lỗi hay gặp

- **Có `{ }` mà quên `return`**: `filter((r) => { r.plant === 'P100' })` luôn trả `undefined` → mảng rỗng. Bỏ `{ }` hoặc thêm `return`.
- **Mong `filter` trả về một phần tử**: nó luôn trả về **mảng** (có thể rỗng). Chỉ cần phần tử đầu tiên: dùng [`.find`](#/syntax/array-find).
- **Kiểm tra kết quả bằng `if (result)`**: mảng rỗng `[]` vẫn là truthy! Kiểm tra `result.length > 0`.
- **Dùng `=` trong điều kiện**: `filter((r) => r.plant = 'P100')` gán chứ không so sánh.
- **Lọc chuỗi đọc từ màn hình mà không trim**: `'Open '` không bằng `'Open'`.
