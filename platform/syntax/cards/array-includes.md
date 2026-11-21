---
id: array-includes
title: .includes(x) — danh sách (hoặc chuỗi) có chứa x không?
cat: A
summary: Trả về true nếu mảng có phần tử bằng x (hoặc chuỗi chứa đoạn chữ x), false nếu không.
related: array-some-every, array-find, array-literal, string-methods, set
---

## Là gì

Câu hỏi rất hay gặp trong test: "danh sách cảnh báo có chứa `'LATE'` không?", "trạng thái có nằm trong các trạng thái cho phép không?". **`.includes(x)`** trả lời bằng `true` hoặc `false`.

- Với **mảng**: có phần tử nào **bằng đúng** (`===`) `x` không.
- Với **chuỗi**: chuỗi có chứa **đoạn chữ** `x` ở đâu đó không.

## Cú pháp

```ts
mảng.includes(giáTrị)          // true / false
chuỗi.includes('đoạn chữ')     // true / false
!mảng.includes(giáTrị)         // "KHÔNG chứa"
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const alerts = ['LATE', 'PEND-CONF'];

console.log(alerts.includes('LATE'));      // true
console.log(alerts.includes('late'));      // false: khác hoa/thường
console.log(alerts.includes('LAT'));       // false: phải bằng TRỌN phần tử
console.log(!alerts.includes('NO-STOCK')); // true: không có
```

Kiểm tra "giá trị có nằm trong danh sách cho phép":

```ts try
const ALLOWED = ['Open', 'In Transit', 'Delivered'];
const statuses = ['Open', 'Lost', 'Delivered'];

for (const s of statuses) {
  console.log(s, ALLOWED.includes(s) ? 'ok' : 'NOT ALLOWED');
}
```

Với chuỗi, `includes` tìm một đoạn chữ:

```ts try
const message = 'Order SO-10001 was confirmed';
console.log(message.includes('SO-10001'));   // true
console.log(message.includes('Confirmed'));  // false: chữ C hoa
console.log(message.toLowerCase().includes('confirmed'));  // true
```

## Lỗi hay gặp

- **Mong `includes` tìm một phần của phần tử mảng**: `['SO-10001'].includes('SO-1')` là `false`. Muốn tìm "có phần tử nào chứa đoạn này", dùng [`.some`](#/syntax/array-some-every): `list.some((x) => x.includes('SO-1'))`.
- **Dùng `includes` để tìm object**: `rows.includes({ id: 'SO-1' })` luôn `false` vì hai object khác nhau. Dùng `rows.some((r) => r.id === 'SO-1')`.
- **Hoa/thường**: `'Open'` khác `'open'`. Chuẩn hóa bằng `.toLowerCase()` cả hai phía nếu cần.
- **Dấu cách thừa** từ dữ liệu màn hình: `'Open '` không bằng `'Open'`. Dùng `.trim()` trước.
- **Gọi trên `undefined`**: `row.alerts.includes(...)` khi không có `alerts` → lỗi. Dùng `row.alerts?.includes(...)`.
