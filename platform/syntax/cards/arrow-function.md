---
id: arrow-function
title: (a, b) => ... — hàm mũi tên
cat: A
summary: Cách viết hàm ngắn gọn bằng dấu =>, thường gán vào một const hoặc truyền thẳng vào hàm khác như map/filter.
related: function, array-map, array-filter, higher-order-function, ts-function-type
---

## Là gì

**Hàm mũi tên** (arrow function) là cách viết [hàm](#/syntax/function) ngắn hơn, dùng ký hiệu `=>` (dấu bằng + dấu lớn hơn, đọc là "cho ra"). Trong code test hiện đại bạn sẽ thấy nó ở khắp nơi:

- truyền vào [`.map`](#/syntax/array-map), [`.filter`](#/syntax/array-filter), `.find`… : `rows.filter((r) => r.plant === 'P100')`;
- gán vào một biến: `const formatId = (n) => ...` (cách viết `const f = ...`);
- trong Playwright: `test('name', async ({ page }) => { ... })`.

Trong JavaScript, hàm là một **giá trị** như số hay chuỗi: gán vào biến được, truyền vào hàm khác được.

## Cú pháp

```ts
// dạng đầy đủ: thân hàm trong { }, cần return
const tên = (a: Kiểu, b: Kiểu): KiểuTrảVề => {
  return kếtQuả;
};

// dạng rút gọn: một biểu thức, TỰ ĐỘNG return, không có { }
const tên = (a: Kiểu, b: Kiểu) => kếtQuả;

// một tham số (JavaScript cho bỏ ngoặc, nhưng giữ ngoặc thì dễ thêm kiểu)
const tên = (x) => x * 2;

// không tham số
const tên = () => giáTrị;

// trả về một object ở dạng rút gọn: bọc trong ( )
const tên = (id: string) => ({ id, status: 'Open' });
```

## Ví dụ — sửa và bấm ▶ Thử ngay

So sánh ba cách viết cùng một hàm:

```ts try
function double1(n: number): number {
  return n * 2;
}
const double2 = (n: number): number => {
  return n * 2;
};
const double3 = (n: number) => n * 2;

console.log(double1(4), double2(4), double3(4));   // 8 8 8
```

Truyền thẳng vào hàm khác:

```ts try
const quantities = [3, 0, 12, 5];

const positives = quantities.filter((q) => q > 0);
const labels = quantities.map((q) => `${q} pcs`);

console.log(positives);   // [3, 12, 5]
console.log(labels);
```

Trả về object: nhớ dấu ngoặc tròn:

```ts try
const makeOrder = (id: string) => ({ id, status: 'Open' });
const broken = (id: string) => { id };   // { } bị hiểu là THÂN hàm → trả undefined

console.log(makeOrder('SO-1'));   // { id: 'SO-1', status: 'Open' }
console.log(broken('SO-1'));      // undefined
```

## Lỗi hay gặp

- **Có `{ }` mà quên `return`**: `(n) => { n * 2 }` trả `undefined`. Hoặc bỏ `{ }` (`(n) => n * 2`), hoặc thêm `return`.
- **Trả về object mà thiếu ngoặc tròn**: `() => { id: 1 }` trả `undefined`. Viết `() => ({ id: 1 })`.
- **Dùng hàm trước khi khai báo**: `const f = () => ...` chỉ có sau dòng khai báo. (Hàm viết bằng `function` thì gọi trước được, nhưng đừng dựa vào điều đó.)
- **Viết `=>` thành `->` hoặc `= >`**: lỗi cú pháp.
- **Quên `async`** khi thân hàm có `await`: `async () => { await ... }`. Xem [async / await](#/syntax/async-await).
