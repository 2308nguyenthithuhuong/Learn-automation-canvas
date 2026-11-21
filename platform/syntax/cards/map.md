---
id: map
title: new Map() — .get / .set / .has, bảng tra cứu theo khóa
cat: A
summary: Map lưu các cặp khóa → giá trị với các thao tác set (ghi), get (đọc), has (có không), delete; tra cứu nhanh theo khóa, ví dụ theo mã đơn.
related: set, ts-record, spread, ts-generics, object-entries, for-of
---

## Là gì

Giả sử bạn có 500 hàng và cần, với mỗi đơn hàng, nhanh chóng lấy ra thông tin theo **mã đơn**. Duyệt cả mảng bằng `find` mỗi lần thì chậm và dài. **`Map`** là một **bảng tra cứu**: bạn `set` (ghi) một giá trị dưới một **khóa**, sau đó `get` (đọc) lại bằng đúng khóa đó.

| Thao tác | Làm gì |
|---|---|
| `new Map()` | tạo bảng rỗng |
| `new Map([[k1, v1], [k2, v2]])` | tạo từ danh sách cặp |
| `map.set(k, v)` | ghi (ghi đè nếu khóa đã có) |
| `map.get(k)` | đọc; **`undefined`** nếu không có |
| `map.has(k)` | có khóa này không? (`true/false`) |
| `map.delete(k)` | xóa |
| `map.size` | số cặp (thuộc tính, không có ngoặc) |
| `map.keys()` / `.values()` / `.entries()` | duyệt; dùng `[...map.values()]` để có mảng |

So với object thường: khóa của Map có thể là **bất kỳ kiểu** nào (số, object…), Map giữ đúng **thứ tự thêm vào**, và có sẵn `.size`, `.has`. Trong TypeScript ghi kiểu là `Map<KiểuKhóa, KiểuGiáTrị>`.

## Cú pháp

```ts
const tên = new Map<string, number>();
tên.set('SO-1', 5);
tên.get('SO-1');        // 5
tên.has('SO-9');        // false
tên.get('SO-9') ?? 0;   // giá trị dự phòng khi không có

for (const [key, value] of tên) { ... }
const values = [...tên.values()];
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const status = new Map<string, string>();
status.set('SO-1', 'Open');
status.set('SO-2', 'Closed');
status.set('SO-1', 'In Transit');   // ghi đè

console.log(status.get('SO-1'));   // In Transit
console.log(status.has('SO-3'));    // false
console.log(status.get('SO-3'));    // undefined
console.log(status.size);           // 2
```

Gom (group) các hàng theo một khóa, ví dụ theo mã tài liệu:

```ts try
const events = [
  { documentId: 'D1', step: 'created' },
  { documentId: 'D2', step: 'created' },
  { documentId: 'D1', step: 'approved' },
];

const byDoc = new Map<string, string[]>();
for (const e of events) {
  const steps = byDoc.get(e.documentId) ?? [];
  steps.push(e.step);
  byDoc.set(e.documentId, steps);
}

console.log(byDoc.get('D1'));          // [ 'created', 'approved' ]
console.log([...byDoc.keys()]);        // [ 'D1', 'D2' ]
for (const [doc, steps] of byDoc) console.log(doc, steps.join(' → '));
```

Tạo Map từ mảng và tra cứu nhanh:

```ts try
const rows = [
  { id: 'SO-1', plant: 'P100' },
  { id: 'SO-2', plant: 'P200' },
];
const byId = new Map(rows.map((r) => [r.id, r]));
console.log(byId.get('SO-2')?.plant);   // P200
console.log([...byId.values()].length); // 2
```

## Lỗi hay gặp

- **Đọc/ghi bằng ngoặc vuông**: `map['SO-1'] = 5` gán một thuộc tính lạ lên object Map, **không** vào bảng; `map.get('SO-1')` vẫn `undefined`. Luôn dùng `.set` / `.get`.
- **`map.size()`** có ngoặc: lỗi. `size` là thuộc tính: `map.size`.
- **Dùng object làm khóa rồi tra bằng object khác có cùng nội dung**: `map.get({ id: 1 })` không tìm thấy, vì hai object khác nhau. Dùng chuỗi/số làm khóa.
- **Quên rằng `get` có thể trả `undefined`**: TypeScript báo `possibly 'undefined'`. Dùng `?? giáTrịMặcĐịnh` hoặc kiểm tra `has` trước.
- **`JSON.stringify(map)`** cho ra `{}`. Đổi sang object trước: `Object.fromEntries(map)`.
