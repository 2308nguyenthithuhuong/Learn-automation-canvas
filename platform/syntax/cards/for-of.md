---
id: for-of
title: for (const x of list) — duyệt qua từng phần tử
cat: A
summary: Vòng lặp chạy một khối code cho mỗi phần tử của mảng (hoặc chuỗi, Map, Set), lần lượt từ đầu đến cuối.
related: for-loop, break-continue, array-literal, await-pitfalls, array-map
---

## Là gì

**Vòng lặp** (loop) lặp lại một đoạn code nhiều lần. **`for...of`** là vòng lặp dễ đọc nhất: "**với mỗi** phần tử `x` **trong** danh sách, làm việc này". Bạn không cần quan tâm chỉ số (`0, 1, 2…`), JavaScript tự đưa từng phần tử cho bạn.

Trong test, bạn dùng nó để: kiểm tra từng hàng của bảng, tạo từng đơn hàng trong danh sách dữ liệu, gom các lỗi tìm được, và (ở Playwright) tạo nhiều test từ một bảng dữ liệu.

## Cú pháp

```ts
for (const phầnTử of danhSách) {
  // dùng phầnTử
}

// cần cả chỉ số: dùng .entries()
for (const [i, phầnTử] of danhSách.entries()) { ... }
```

Mỗi vòng, `phầnTử` là một biến **mới**, nên dùng `const` được.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orders = ['SO-1', 'SO-2', 'SO-3'];
for (const id of orders) {
  console.log('Checking', id);
}
```

Duyệt mảng object, tính tổng:

```ts try
const rows = [
  { id: 'SO-1', quantity: 5 },
  { id: 'SO-2', quantity: 0 },
  { id: 'SO-3', quantity: 12 },
];

let total = 0;
const empty: string[] = [];
for (const row of rows) {
  total += row.quantity;
  if (row.quantity === 0) empty.push(row.id);
}
console.log('Total:', total);          // 17
console.log('Empty rows:', empty);     // [ 'SO-2' ]
```

Cần biết vị trí? Dùng `.entries()` kết hợp [destructuring](#/syntax/destructuring):

```ts try
const alerts = ['LATE', 'PEND-CONF'];
for (const [i, code] of alerts.entries()) {
  console.log(`#${i + 1}: ${code}`);
}
```

`for...of` cũng chạy trên chuỗi (từng ký tự) và trên `Map`/`Set`:

```ts try
for (const ch of 'SO1') console.log(ch);

const stock = new Map([['P100', 5], ['P200', 0]]);
for (const [plant, qty] of stock) console.log(plant, qty);
```

## Lỗi hay gặp

- **Nhầm `of` với `in`**: `for (const x in list)` cho ra **chỉ số dạng chuỗi** (`'0'`, `'1'`…), không phải phần tử. Với mảng, luôn dùng `of`.

```ts try
const list = ['A', 'B'];
for (const x in list) console.log('in →', x);   // '0', '1'
for (const x of list) console.log('of →', x);   // 'A', 'B'
```

- **Duyệt một object thường bằng `for...of`**: lỗi `is not iterable`. Object không duyệt trực tiếp được; dùng [`Object.entries(obj)`](#/syntax/object-entries).
- **Sửa mảng trong lúc duyệt** (push/splice chính mảng đó): kết quả khó đoán. Gom kết quả vào một mảng khác.
- **Dùng `.forEach` với `await` bên trong**: không chờ được. Khi có `await`, dùng `for...of`, xem [lỗi với await](#/syntax/await-pitfalls).
