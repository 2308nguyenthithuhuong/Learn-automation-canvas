---
id: set
title: new Set(list) — tập hợp không trùng lặp
cat: A
summary: Set chứa mỗi giá trị đúng một lần; dùng để loại trùng, đếm số giá trị khác nhau, và kiểm tra "có trong tập không" bằng .has.
related: map, spread, array-includes, for-of
---

## Là gì

**`Set`** (tập hợp) là một danh sách mà **mỗi giá trị chỉ xuất hiện một lần**. Thêm một giá trị đã có thì không có gì xảy ra.

Tester dùng Set để:
- **loại trùng**: các nhà máy xuất hiện trong bảng (`[...new Set(plants)]`);
- **đếm số giá trị khác nhau**: `new Set(ids).size`;
- **phát hiện trùng lặp**: nếu `new Set(ids).size !== ids.length` thì có mã bị lặp;
- **kiểm tra nhanh "đã gặp chưa"**: `seen.has(x)`.

| Thao tác | Làm gì |
|---|---|
| `new Set()` / `new Set(mảng)` | tạo tập rỗng / từ mảng (tự loại trùng) |
| `s.add(x)` | thêm |
| `s.has(x)` | có không? |
| `s.delete(x)` | xóa |
| `s.size` | số phần tử (thuộc tính) |
| `[...s]` | đổi về mảng |

## Cú pháp

```ts
const s = new Set<string>();
s.add('P100');
s.has('P100');                 // true
const unique = [...new Set(list)];
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
const plants = ['P100', 'P200', 'P100', 'P300', 'P200'];
const unique = new Set(plants);

console.log(unique.size);     // 3
console.log([...unique]);     // [ 'P100', 'P200', 'P300' ]
console.log(unique.has('P200'), unique.has('P999'));   // true false
```

Phát hiện mã bị trùng:

```ts try
const ids = ['SO-1', 'SO-2', 'SO-1', 'SO-3', 'SO-2'];

console.log(new Set(ids).size === ids.length ? 'no duplicates' : 'has duplicates');

const seen = new Set<string>();
const duplicates = new Set<string>();
for (const id of ids) {
  if (seen.has(id)) duplicates.add(id);
  seen.add(id);
}
console.log([...duplicates]);   // [ 'SO-1', 'SO-2' ]
```

Đếm số ô có màu khác nhau, kết hợp `Math.floor` để gom tọa độ:

```ts try
const ys = [101, 104, 126, 129, 151];        // tọa độ y của các điểm vẽ
const rows = new Set(ys.map((y) => Math.floor(y / 25)));
console.log(rows.size);                      // 3 hàng khác nhau
```

So sánh hai danh sách không quan tâm thứ tự và số lần lặp:

```ts try
const expected = new Set(['LATE', 'PEND-CONF']);
const actual = new Set(['PEND-CONF', 'LATE', 'LATE']);
const same = expected.size === actual.size && [...expected].every((x) => actual.has(x));
console.log(same);   // true
```

## Lỗi hay gặp

- **Truy cập theo chỉ số**: `s[0]` là `undefined`. Set không có chỉ số; đổi sang mảng: `[...s][0]`.
- **`s.length`**: không có. Dùng `s.size`.
- **Set các object**: hai object có cùng nội dung vẫn là hai phần tử khác nhau. Set loại trùng tốt với chuỗi và số; với object, dùng một khóa chuỗi (ví dụ `id`).
- **`new Set('P100')`** (truyền chuỗi): tạo tập các **ký tự** `{'P','1','0'}`. Truyền mảng: `new Set(['P100'])`.
- **Dùng `push`**: Set dùng `add`.
