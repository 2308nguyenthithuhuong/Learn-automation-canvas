# A3-07 — `Object.entries` và `Object.fromEntries`

Một **details panel** (khung chi tiết của một dòng) thường hiện danh sách nhãn và giá trị:

```
Order Number   RUN7Q1SOTST
Stage          In Transit
Plant          P100
```

Code test đọc nó ra thành một mảng các cặp `[label, value]`. Nhưng để kiểm tra thì một **object** tiện hơn nhiều: `record['Stage']` thay vì phải tìm trong mảng.

- [A] `Object.fromEntries(pairs)` — mảng các cặp `[key, value]` → object.
- [A] `Object.entries(obj)` — ngược lại: object → mảng các cặp `[key, value]`, theo thứ tự các property.

```ts
const pairs: [string, string][] = [['Stage', 'In Transit'], ['Plant', 'P100']];
const record = Object.fromEntries(pairs);   // { Stage: 'In Transit', Plant: 'P100' }
record['Plant'];                            // 'P100'

Object.entries(record);                     // [['Stage', 'In Transit'], ['Plant', 'P100']]
```

Nếu một key xuất hiện hai lần trong `pairs`, cặp **sau** thắng.

[A] `Record<string, string>` là kiểu "object có key là chuỗi bất kỳ, value là chuỗi".

`Object.entries` kết hợp rất tốt với `filter` / `map` và destructuring (A3-04):

```ts
Object.entries(record)
  .filter(([label, value]) => value === '')
  .map(([label]) => label);        // các nhãn đang trống
```

## Đề bài

Trong `work.ts`:

1. `toRecord(pairs)` — các cặp → object (cặp sau thắng nếu trùng nhãn).
2. `toPairs(record)` — object → các cặp, giữ thứ tự.
3. `changedFields(before, after)` — các nhãn của `after` mà giá trị **khác** với `before` (kể cả nhãn chưa có trong `before`), theo thứ tự của `after`. Dùng để kiểm tra "sau thao tác này, chỉ trường Stage được đổi".

## Kiểm tra ẩn

- Cặp trùng nhãn, mảng rỗng, object rỗng.
- `changedFields` khi không có gì đổi, khi có nhãn mới, khi giá trị đổi thành `''`.
- Có `Object.fromEntries` và `Object.entries`; không lặp tay.
