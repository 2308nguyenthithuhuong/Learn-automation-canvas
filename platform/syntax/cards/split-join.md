---
id: split-join
title: .split(...) / .join(', ') — chuỗi thành mảng, mảng thành chuỗi
cat: A
summary: split cắt một chuỗi thành mảng theo dấu phân cách; join nối các phần tử mảng thành một chuỗi.
related: string-methods, array-literal, array-map, json
---

## Là gì

Dữ liệu hay đi qua lại giữa hai dạng:

- **Chuỗi → mảng** bằng **`.split(dấuPhânCách)`**: một ô trong bảng hiển thị `"LATE, PEND-CONF"`, bạn muốn có mảng `['LATE', 'PEND-CONF']` để kiểm tra từng mã. Hoặc một file nhiều dòng, cắt theo `'\n'` (ký tự xuống dòng).
- **Mảng → chuỗi** bằng **`.join(dấuNối)`**: bạn có mảng mã lỗi và muốn in thành một dòng `"SO-1, SO-4"` trong thông điệp lỗi.

## Cú pháp

```ts
chuỗi.split(',')        // cắt tại mỗi dấu phẩy
chuỗi.split('\n')       // cắt theo dòng
chuỗi.split('')         // cắt thành từng ký tự
chuỗi.split(/\s*,\s*/)  // cắt theo regex: dấu phẩy và mọi khoảng trắng quanh nó

mảng.join(', ')         // nối, chen ', ' giữa các phần tử
mảng.join('')           // nối liền
mảng.join()             // không truyền gì: mặc định là ','
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const cell = 'LATE, PEND-CONF, NO-STOCK';
const codes = cell.split(', ');
console.log(codes);          // [ 'LATE', 'PEND-CONF', 'NO-STOCK' ]
console.log(codes.length);   // 3

console.log(codes.join(' | '));   // LATE | PEND-CONF | NO-STOCK
```

Dữ liệu "bẩn" (khoảng trắng không đều): split rồi trim từng phần:

```ts try
const cell = ' LATE ,PEND-CONF ,  NO-STOCK ';
const codes = cell.split(',').map((c) => c.trim());
console.log(codes);   // [ 'LATE', 'PEND-CONF', 'NO-STOCK' ]
```

Cắt một văn bản nhiều dòng, bỏ dòng trống:

```ts try
const text = 'SO-1;Open\nSO-2;Closed\n\nSO-3;Open\n';
const lines = text.split('\n').filter((line) => line !== '');
for (const line of lines) {
  const [id, status] = line.split(';');
  console.log(id, '→', status);
}
```

Thông điệp lỗi có danh sách:

```ts try
const missing = ['SO-1', 'SO-4'];
console.log(`Missing rows: ${missing.join(', ')}`);
console.log(`Missing rows: ${missing}`);   // không join: dấu phẩy KHÔNG có dấu cách
```

## Lỗi hay gặp

- **Chuỗi rỗng `''.split(',')`** cho ra `['']` (một phần tử rỗng), **không phải** `[]`. Lọc lại: `.filter((x) => x !== '')`.
- **Dấu phân cách không khớp**: `'A, B'.split(',')` cho `['A', ' B']` (có dấu cách thừa ở `' B'`). Thêm `.map((x) => x.trim())`.
- **Gọi `join` trên chuỗi** hoặc `split` trên mảng: `split` là của chuỗi, `join` là của mảng.
- **File từ Windows** có dòng kết thúc bằng `\r\n`: `split('\n')` để lại `\r` ở cuối mỗi dòng. Dùng `split(/\r?\n/)`.
- **`join` mảng object** cho ra `[object Object],[object Object]`. Dùng `.map` lấy ra chuỗi trước: `rows.map((r) => r.id).join(', ')`.
