---
id: ts-nullable
title: T | null | undefined — kiểu "có thể không có"
cat: A
summary: Union với null/undefined nói rõ một giá trị có thể vắng; TypeScript (strict) bắt bạn xử lý trường hợp đó trước khi dùng.
related: null-undefined, optional-chaining, nullish-coalescing, ts-narrowing, ts-type-guard, ts-optional-property
---

## Là gì

Nhiều hàm **có thể không có kết quả**: `list.find(...)` không tìm thấy → `undefined`; một ô trong dữ liệu API được ghi `null`; `regex.exec(...)` không khớp → `null`; một phần tử chưa vẽ thì không có tọa độ. TypeScript ghi điều đó vào kiểu bằng một [union](#/syntax/ts-union-literal):

```ts
Order | undefined          // find
RegExpExecArray | null     // exec
string | null | undefined  // dữ liệu có thể trống theo cả hai cách
```

Với chế độ `strict` (luôn bật trong dự án test nghiêm túc), TypeScript **không cho** dùng giá trị đó như thể nó chắc chắn có: `row.plant` khi `row: Row | undefined` → lỗi `TS18048: 'row' is possibly 'undefined'`. Bạn phải chọn một cách xử lý:

| Cách | Khi nào |
|---|---|
| `if (!row) throw new Error('...')` | giá trị **bắt buộc** phải có: fail sớm, thông điệp rõ |
| `row?.plant` | vắng mặt là bình thường, chấp nhận `undefined` |
| `row?.plant ?? '-'` | vắng mặt thì dùng giá trị dự phòng |
| `if (row) { ... }` | chỉ làm khi có |
| `row!.plant` | ⚠️ "tin tôi đi", tắt kiểm tra: tránh |

## Cú pháp

```ts
function find(id: string): Order | undefined { ... }
let selected: string | null = null;

function label(x: string | null | undefined): string {
  if (x == null) return '-';      // == null bắt cả null lẫn undefined
  return x.trim();                // x: string
}
```

## Ví dụ — sửa và bấm ▶ Thử ngay

```ts try
interface Row { id: string; plant: string }
const rows: Row[] = [{ id: 'SO-1', plant: 'P100' }];

function plantOf(id: string): string {
  const row = rows.find((r) => r.id === id);     // Row | undefined
  // return row.plant;                            // tsc: TS18048 'row' is possibly 'undefined'
  if (!row) throw new Error(`Row ${id} not found`);
  return row.plant;                              // row: Row
}

console.log(plantOf('SO-1'));
try { plantOf('SO-9'); } catch (e) { console.log((e as Error).message); }
```

Một hàm nhận "có thể trống" theo cả hai kiểu:

```ts try
function cellLabel(value: string | null | undefined): string {
  if (value == null) return '(empty)';   // null hoặc undefined
  return value.trim() || '(blank)';
}
console.log([cellLabel(null), cellLabel(undefined), cellLabel('  '), cellLabel(' P100 ')]);
```

Chọn cách xử lý theo nghĩa của dữ liệu:

```ts try
interface Order { id: string; deliveryDate: string | null; note?: string }
const o: Order = { id: 'SO-1', deliveryDate: null };

console.log(o.deliveryDate ?? 'not planned yet');   // vắng là bình thường
console.log(o.note?.toUpperCase());                 // undefined, không lỗi
const box: { x: number; y: number } | null = { x: 10, y: 40 };
if (box) console.log('click at', box.x + 5, box.y + 15);
```

## Lỗi hay gặp

- **Dùng `!` để tắt lỗi**: `row!.plant` biên dịch được, nhưng nếu `row` thật sự là `undefined`, bạn nhận `TypeError` khó hiểu lúc chạy. Kiểm tra và throw với thông điệp rõ.
- **Chỉ kiểm tra `null` mà quên `undefined`** (hoặc ngược lại): `x === null` không bắt `undefined`. Dùng `x == null` khi muốn bắt cả hai.
- **Kiểm tra bằng `if (x)` khi `0`/`''` hợp lệ**: loại luôn chúng.
- **Khai báo kiểu quá rộng "cho chắc"**: nếu giá trị luôn có, đừng thêm `| undefined`; mỗi `| undefined` buộc người dùng xử lý thêm một trường hợp.
- **Kiểm tra xong nhưng dùng biến khác**: thu hẹp chỉ áp dụng cho **đúng biến** đã kiểm tra.
