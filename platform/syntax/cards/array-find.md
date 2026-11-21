---
id: array-find
title: list.find(x => ...) — tìm phần tử ĐẦU TIÊN thỏa điều kiện
cat: A
summary: Trả về phần tử đầu tiên mà hàm điều kiện trả về true, hoặc undefined nếu không có; findIndex trả về vị trí.
related: array-filter, array-some-every, null-undefined, optional-chaining, object-entries
---

## Là gì

**`.find(hàmĐiềuKiện)`** duyệt mảng từ đầu và **dừng ở phần tử đầu tiên** thỏa điều kiện, trả về chính phần tử đó. Nếu không phần tử nào thỏa, nó trả về **[`undefined`](#/syntax/null-undefined)**.

Trong test: tìm **hàng** có mã `SO-2`, tìm **cột** có tiêu đề `Plant`, tìm **khóa** của object có giá trị cần tìm.

Anh em của nó:

| Phương thức | Trả về |
|---|---|
| `.find(fn)` | phần tử đầu tiên khớp, hoặc `undefined` |
| `.findIndex(fn)` | **vị trí** của phần tử đầu tiên khớp, hoặc `-1` |
| `.filter(fn)` | **mảng** mọi phần tử khớp |
| `.some(fn)` | `true/false`: có phần tử nào khớp không |

## Cú pháp

```ts
const phầnTử = mảng.find((x) => điềuKiện);      // Kiểu | undefined
const viTrí = mảng.findIndex((x) => điềuKiện);  // số, -1 nếu không có

if (phầnTử === undefined) throw new Error('...');   // luôn xử lý trường hợp không thấy
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const rows = [
  { id: 'SO-1', plant: 'P100' },
  { id: 'SO-2', plant: 'P200' },
  { id: 'SO-3', plant: 'P200' },
];

const row = rows.find((r) => r.plant === 'P200');
console.log(row);                                  // { id: 'SO-2', ... } (chỉ cái ĐẦU)
console.log(rows.find((r) => r.id === 'SO-9'));    // undefined
console.log(rows.findIndex((r) => r.id === 'SO-3'));   // 2
```

Luôn xử lý trường hợp "không tìm thấy", với thông điệp lỗi rõ:

```ts try
function rowById(rows: { id: string; plant: string }[], id: string) {
  const row = rows.find((r) => r.id === id);
  if (!row) {
    throw new Error(`Row ${id} not found; rows: ${rows.map((r) => r.id).join(', ')}`);
  }
  return row;
}

const rows = [{ id: 'SO-1', plant: 'P100' }];
console.log(rowById(rows, 'SO-1').plant);
try {
  rowById(rows, 'SO-7');
} catch (e) {
  console.log((e as Error).message);
}
```

Tìm khóa theo giá trị bằng `Object.keys(...).find(...)`:

```ts try
const headers: Record<string, string> = { col1: 'Order', col2: 'Plant', col3: 'Status' };
const key = Object.keys(headers).find((k) => headers[k] === 'Plant');
console.log(key);   // col2
```

## Lỗi hay gặp

- **Dùng kết quả mà không kiểm tra `undefined`**: `rows.find(...).plant` → lỗi `Cannot read properties of undefined` khi không thấy. TypeScript cũng cảnh báo (`Object is possibly 'undefined'`, TS18048/TS2532).
- **Mong nhận tất cả kết quả**: `find` chỉ trả **một**. Muốn tất cả: [`filter`](#/syntax/array-filter).
- **Kiểm tra `findIndex` bằng truthy**: `if (rows.findIndex(...))` sai khi vị trí là `0` (falsy) hoặc `-1` (truthy!). So sánh `!== -1`.
- **Quên `return` khi dùng `{ }`**: như `map`/`filter`.
