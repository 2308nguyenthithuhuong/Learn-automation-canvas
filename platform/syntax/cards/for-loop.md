---
id: for-loop
title: for (let i = ...; ...; i++) — vòng lặp có bộ đếm
cat: A
summary: Vòng lặp cổ điển với biến đếm i; dùng khi cần chỉ số, cần chạy ngược, hoặc lặp đúng N lần.
related: for-of, let, break-continue, array-push-splice, while-loop
---

## Là gì

Vòng lặp `for` cổ điển điều khiển bằng một **biến đếm** (thường tên là `i`). Nó có ba phần, cách nhau bằng dấu `;`:

1. **khởi tạo**: chạy một lần trước khi bắt đầu, ví dụ `let i = 0`;
2. **điều kiện**: kiểm tra *trước mỗi vòng*; còn đúng thì chạy tiếp, sai thì dừng, ví dụ `i < list.length`;
3. **bước nhảy**: chạy *sau mỗi vòng*, ví dụ `i++` (tăng 1) hoặc `i--` (giảm 1).

Phần lớn thời gian [`for...of`](#/syntax/for-of) dễ đọc hơn. Dùng `for` cổ điển khi:
- cần **chạy ngược** (từ cuối về đầu), ví dụ khi xóa phần tử bằng [`splice`](#/syntax/array-push-splice);
- cần **lặp đúng N lần** (tạo 5 đơn hàng thử);
- cần **chỉ số** để đọc phần tử ở vị trí khác (`list[i + 1]`).

## Cú pháp

```ts
for (let i = 0; i < list.length; i++) {          // xuôi: 0 → length-1
  list[i];
}

for (let i = list.length - 1; i >= 0; i--) {     // ngược: length-1 → 0
  list[i];
}

for (let i = 1; i <= n; i++) { ... }              // lặp n lần, i từ 1 đến n
```

Biến đếm phải là `let` (vì nó thay đổi), không phải `const`.

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const orders = ['SO-1', 'SO-2', 'SO-3'];
for (let i = 0; i < orders.length; i++) {
  console.log(i, orders[i]);
}
```

Lặp đúng N lần, ví dụ tạo mã đơn thử:

```ts try
const ids: string[] = [];
for (let n = 1; n <= 4; n++) {
  ids.push(`TEST-${n}`);
}
console.log(ids);   // [ 'TEST-1', 'TEST-2', 'TEST-3', 'TEST-4' ]
```

Chạy ngược để xóa an toàn:

```ts try
const codes = ['LATE', 'OBSOLETE', 'PEND-CONF', 'OBSOLETE'];
for (let i = codes.length - 1; i >= 0; i--) {
  if (codes[i] === 'OBSOLETE') codes.splice(i, 1);
}
console.log(codes);   // [ 'LATE', 'PEND-CONF' ]
```

So sánh từng cặp phần tử liền nhau (cần chỉ số):

```ts try
const dates = ['2026-01-03', '2026-01-05', '2026-01-04'];
for (let i = 1; i < dates.length; i++) {
  if (dates[i] < dates[i - 1]) console.log(`Not sorted at position ${i}`);
}
```

## Lỗi hay gặp

- **`<=` thay vì `<`**: `for (let i = 0; i <= list.length; i++)` chạy thêm một vòng với `list[list.length]` là `undefined` (lỗi "lệch một", off-by-one).
- **Chạy ngược mà bắt đầu từ `list.length`**: phải là `list.length - 1`, và điều kiện là `i >= 0`.
- **Dùng `const i`**: `i++` sẽ lỗi vì không gán lại được `const`.
- **Dấu phẩy thay dấu chấm phẩy**: `for (let i = 0, i < n, i++)` sai. Ba phần cách nhau bằng `;`.
- **Quên bước nhảy** hoặc nhảy sai chiều (`i++` khi chạy ngược): vòng lặp chạy mãi, trình duyệt treo.
