---
id: object-literal
title: { key: value } — object, gom nhiều thông tin thành một
cat: A
summary: Object là một "phiếu thông tin" gồm nhiều cặp tên: giá trị; viết tắt { label, value } khi tên biến trùng tên thuộc tính.
related: property-access, destructuring, spread, ts-interface, object-entries, json
---

## Là gì

Một đơn hàng không chỉ là một con số: nó có mã, nhà máy, số lượng, trạng thái, danh sách cảnh báo… **Object** (đối tượng) gom tất cả thông tin đó vào **một** giá trị, giống một tấm phiếu có nhiều ô. Mỗi ô là một **thuộc tính** (property) gồm:

- **key** (khóa, tên thuộc tính): `id`, `plant`, `quantity`;
- **value** (giá trị): `'SO-1'`, `'P100'`, `12`. Giá trị có thể là bất cứ thứ gì, kể cả mảng hay object khác.

Trong test, object có mặt ở khắp nơi: dữ liệu một hàng trong bảng, cấu hình (`{ timeout: 5000 }`), dữ liệu gửi lên/nhận về từ API.

## Cú pháp

```ts
const tên = {
  key1: giáTrị1,
  key2: giáTrị2,     // dấu phẩy giữa các thuộc tính (dấu phẩy cuối được phép)
};

const empty = {};                       // object rỗng
const o = { 'Sold-To': '1020' };        // key có ký tự đặc biệt: đặt trong nháy

// Viết tắt (shorthand): khi biến trùng tên thuộc tính
const label = 'Plant';
const value = 'P100';
const row = { label, value };           // = { label: label, value: value }
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const order = {
  id: 'SO-10001',
  plant: 'P100',
  quantity: 12,
  urgent: false,
  alerts: ['LATE'],
  customer: { name: 'ACME', country: 'DE' },   // object lồng nhau
};

console.log(order.id);                 // SO-10001
console.log(order.customer.country);   // DE
console.log(order.alerts.length);      // 1
console.log(order);
```

Shorthand rất hay dùng khi tạo object từ các biến:

```ts try
function detailRow(label: string, value: string) {
  return { label, value };    // thay cho { label: label, value: value }
}
console.log(detailRow('Status', 'Open'));
```

Thêm, sửa, xóa thuộc tính:

```ts try
const order: Record<string, unknown> = { id: 'SO-1' };
order.status = 'Open';        // thêm
order.status = 'Closed';      // sửa
order.note = 'temp';
delete order.note;            // xóa
console.log(order);           // { id: 'SO-1', status: 'Closed' }
```

## Lỗi hay gặp

- **Dùng `=` thay cho `:`**: `{ id = 'SO-1' }` → lỗi cú pháp. Bên trong object luôn là `key: value`.
- **Quên dấu phẩy** giữa hai thuộc tính → lỗi `',' expected`.
- **Dùng `;` thay dấu phẩy**: `;` chỉ dùng trong khai báo `interface`/`type`, không dùng trong object.
- **Key có dấu gạch ngang không đặt trong nháy**: `{ sold-to: '1' }` lỗi. Viết `{ 'sold-to': '1' }` và đọc bằng `o['sold-to']`.
- **In object trong chuỗi**: `` `${order}` `` ra `[object Object]`. Dùng `JSON.stringify(order)`.
- **So sánh object bằng `===`**: hai object có nội dung giống nhau vẫn khác nhau. Xem [===](#/syntax/strict-equality).
