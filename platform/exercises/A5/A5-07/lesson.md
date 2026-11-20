# A5-07 — Type guard `x is T`: lọc mà TypeScript vẫn hiểu

Dữ liệu đọc từ giao diện hay feed thường **thiếu chỗ**: một hàng không có `documentId` (`undefined` hoặc `null`). Ta lọc bỏ chúng:

```ts
const ids = rows.map((r) => r.documentId).filter((id) => !!id);
// type is still (string | null | undefined)[]
```

TypeScript không "đọc hiểu" thân hàm lọc, nên nó vẫn nghĩ mảng có thể chứa `null`. Người mới hay vá bằng **ép kiểu** `as string[]`. Nhưng `as` chỉ là lời *khẳng định* — TypeScript tin bạn và **không kiểm tra gì cả**. Nếu bộ lọc viết sai, `as` che luôn lỗi đó.

[A] **Type guard** — một hàm trả về `boolean` có kiểu trả về đặc biệt **`x is T`**: "nếu hàm trả `true` thì `x` là `T`":

```ts
const ids = rows.map((r) => r.documentId).filter((id): id is string => !!id);
// type: string[]  — and the check really runs
```

Type guard cũng dùng được với `if`:

```ts
function isUser(value: unknown): value is User {
  return typeof value === 'object' && value !== null && 'name' in value && typeof value.name === 'string';
}
if (isUser(data)) data.name;   // ok: data is a User here
```

`unknown` (khác `any`) là "chưa biết gì": phải kiểm tra trước khi dùng. Các phép kiểm tra `typeof x === 'string'`, `x !== null`, `'key' in x` đều **thu hẹp kiểu** (narrowing), nên viết được type guard mà không cần `as`.

## Đề bài

`work.ts` biên dịch được nhưng **trả kết quả sai**: các phép `as` đang che lỗi. Chạy thử, xem kết quả, rồi:

1. `documentIds(rows)` — các `documentId` có giá trị (không `undefined`, không `null`, không chuỗi rỗng), theo thứ tự. Dùng `.filter((id): id is string => ...)`.
2. `isOrderRow(value)` — type guard `value is OrderRow`: `value` là object khác `null`, có `id` kiểu string và `status` kiểu string.
3. `orderRows(values)` — chỉ giữ những phần tử là `OrderRow`, dùng `isOrderRow`.

Không còn `as` nào trong file.

## Kiểm tra ẩn

- Dữ liệu có `null`, `undefined`, chuỗi rỗng, object thiếu trường, trường sai kiểu, và cả giá trị không phải object.
- Trình biên dịch phải hiểu `isOrderRow` là type guard (sau `if (isOrderRow(x))` đọc được `x.id`).
