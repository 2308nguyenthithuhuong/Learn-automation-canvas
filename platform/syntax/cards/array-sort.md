---
id: array-sort
title: .sort((a, b) => ...) — sắp xếp mảng
cat: A
summary: Sắp xếp mảng tại chỗ theo hàm so sánh: trả số âm nếu a đứng trước b, số dương nếu a đứng sau, 0 nếu ngang nhau.
related: array-map, spread, arrow-function, string-number-boolean
---

## Là gì

Bạn thường cần sắp xếp: các mã đơn theo thứ tự để so sánh hai danh sách, các hàng theo ngày, các con số từ nhỏ đến lớn. **`.sort(hàmSoSánh)`** sắp xếp mảng.

Hàm so sánh nhận **hai phần tử** `a` và `b`, và trả về **một con số**:
- **âm** (< 0): `a` đứng **trước** `b`;
- **dương** (> 0): `a` đứng **sau** `b`;
- **0**: giữ nguyên thứ tự giữa hai phần tử.

Hai điều quan trọng:
1. `sort` **sửa trực tiếp** mảng gốc (và trả về chính mảng đó). Muốn giữ mảng gốc: sắp xếp một bản sao `[...list].sort(...)` hoặc dùng `list.toSorted(...)`.
2. **Không có** hàm so sánh, `sort` so sánh mọi thứ **như chuỗi**, nên `[10, 9, 1]` thành `[1, 10, 9]`!

## Cú pháp

```ts
nums.sort((a, b) => a - b);                    // số tăng dần
nums.sort((a, b) => b - a);                    // số giảm dần
words.sort((a, b) => a.localeCompare(b));      // chuỗi theo bảng chữ cái
rows.sort((a, b) => a.qty - b.qty);            // object theo một thuộc tính
const sorted = [...list].sort(...);            // không đụng mảng gốc
```

## Ví dụ — sửa và bấm ▶ Thử ngay

Bẫy sắp xếp số không có hàm so sánh:

```ts try
const nums = [10, 9, 1, 100];
console.log([...nums].sort());                  // [ 1, 10, 100, 9 ] ← so như chuỗi!
console.log([...nums].sort((a, b) => a - b));   // [ 1, 9, 10, 100 ]
console.log([...nums].sort((a, b) => b - a));   // [ 100, 10, 9, 1 ]
```

Sắp xếp object theo thuộc tính, không làm hỏng mảng gốc:

```ts try
const rows = [
  { id: 'SO-3', qty: 7 },
  { id: 'SO-1', qty: 2 },
  { id: 'SO-2', qty: 7 },
];

const byQty = [...rows].sort((a, b) => a.qty - b.qty);
const byId = [...rows].sort((a, b) => a.id.localeCompare(b.id));

console.log(byQty.map((r) => r.id));   // [ 'SO-1', 'SO-3', 'SO-2' ]
console.log(byId.map((r) => r.id));    // [ 'SO-1', 'SO-2', 'SO-3' ]
console.log(rows.map((r) => r.id));    // gốc giữ nguyên: [ 'SO-3', 'SO-1', 'SO-2' ]
```

Sắp xếp theo hai tiêu chí (số lượng giảm dần, cùng số lượng thì theo mã):

```ts try
const rows = [
  { id: 'SO-3', qty: 7 },
  { id: 'SO-1', qty: 2 },
  { id: 'SO-2', qty: 7 },
];
rows.sort((a, b) => b.qty - a.qty || a.id.localeCompare(b.id));
console.log(rows.map((r) => `${r.id}:${r.qty}`));
```

So sánh hai danh sách không quan tâm thứ tự:

```ts try
const expected = ['LATE', 'PEND-CONF'];
const actual = ['PEND-CONF', 'LATE'];
const same = JSON.stringify([...expected].sort()) === JSON.stringify([...actual].sort());
console.log(same);   // true
```

## Lỗi hay gặp

- **Sắp xếp số mà không có hàm so sánh**: kết quả theo kiểu chữ (`10` trước `9`).
- **Hàm so sánh trả về boolean**: `(a, b) => a > b` không đúng chuẩn (cần số âm/dương/0), kết quả thất thường. Dùng `a - b`.
- **Quên rằng `sort` sửa mảng gốc**: sắp xếp dữ liệu mong đợi xong làm hỏng một test khác dùng chung mảng. Sao chép trước: `[...list].sort(...)`.
- **Trừ hai chuỗi**: `a.id - b.id` ra `NaN`. Chuỗi dùng `localeCompare`.
- **Số dạng chuỗi** (`'10'`, `'9'`) từ màn hình: đổi sang số trước: `(a, b) => Number(a) - Number(b)`.
