---
id: array-map
title: list.map(x => ...) — biến đổi từng phần tử thành mảng mới
cat: A
summary: Tạo một mảng MỚI cùng độ dài, mỗi phần tử là kết quả của hàm bạn truyền vào áp lên phần tử gốc.
related: array-filter, arrow-function, array-find, array-some-every, promise-all
---

## Là gì

**`.map(hàm)`** đi qua từng phần tử của mảng, gọi `hàm(phầnTử)` và gom các **kết quả** vào một mảng **mới**. Mảng mới luôn có **cùng số phần tử** với mảng gốc; mảng gốc không bị thay đổi.

Hình dung một băng chuyền: mỗi món đi qua máy, ra một món đã được biến đổi.

Ví dụ trong test:
- từ danh sách hàng, lấy ra **chỉ cột mã**: `rows.map((r) => r.id)`;
- **làm sạch** chữ đọc từ màn hình: `texts.map((t) => t.trim())`;
- đổi chuỗi thành số: `cells.map(Number)`;
- từ danh sách mã, tạo danh sách **lời gọi API** để chạy song song với [`Promise.all`](#/syntax/promise-all).

## Cú pháp

```ts
const mảngMới = mảng.map((phầnTử) => giáTrịMới);
const mảngMới = mảng.map((phầnTử, chỉSố) => ...);   // có thêm vị trí
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const rows = [
  { id: 'SO-1', quantity: 5 },
  { id: 'SO-2', quantity: 12 },
];

const ids = rows.map((r) => r.id);
const doubled = rows.map((r) => r.quantity * 2);

console.log(ids);       // [ 'SO-1', 'SO-2' ]
console.log(doubled);   // [ 10, 24 ]
console.log(rows);      // mảng gốc KHÔNG đổi
```

Làm sạch chữ đọc từ màn hình:

```ts try
const texts = ['  Open ', 'In   Transit', '\nClosed'];
const clean = texts.map((t) => t.trim().replace(/\s+/g, ' '));
console.log(clean);   // [ 'Open', 'In Transit', 'Closed' ]
```

Đổi sang dạng khác: từ chuỗi thành object, có dùng chỉ số:

```ts try
const codes = ['LATE', 'PEND-CONF'];
const items = codes.map((code, i) => ({ position: i + 1, code }));
console.log(items);

const numbers = ['3', '10', '7'].map(Number);
console.log(numbers);   // [ 3, 10, 7 ]
```

## Lỗi hay gặp

- **Có `{ }` mà quên `return`**: `list.map((x) => { x * 2 })` cho ra `[undefined, undefined, ...]`. Bỏ `{ }` hoặc thêm `return`.
- **Dùng `map` để lọc**: `map` không bỏ phần tử nào; bỏ phần tử phải dùng [`filter`](#/syntax/array-filter). Ví dụ `rows.map((r) => r.qty > 0 ? r : undefined)` để lại các `undefined`.
- **Dùng `map` chỉ để chạy việc gì đó mà không cần kết quả**: dùng `for...of`.
- **`map` với `async`**: `ids.map(async (id) => ...)` cho ra mảng **Promise**, không phải kết quả. Bọc bằng `await Promise.all(...)`.
- **Trả về object ở dạng rút gọn mà thiếu ngoặc tròn**: `(c) => { code: c }` sai, phải là `(c) => ({ code: c })`.
