# A5-06 — `as const` và `keyof typeof`: để `tsc` bắt mã alert gõ sai

Code test hay có một **catalogue**: một object liệt kê mọi mã alert cùng mức độ (level) và câu chữ. Mục tiêu: chỉ khai báo danh sách **một lần**, và mọi chỗ dùng mã alert đều được trình biên dịch kiểm tra.

[A] **`typeof value`** đặt ở vị trí *kiểu* = "kiểu của giá trị này". [A] **`keyof T`** = union các **tên khóa** của `T`. Ghép lại:

```ts
const SIZE = { S: 36, M: 40, L: 44 };
type Size = keyof typeof SIZE;     // 'S' | 'M' | 'L'
```

Vấn đề: TypeScript tự "nới" kiểu các giá trị bên trong. `SIZE.S` có kiểu `number`, và một object `{ level: 'High' }` có `level` kiểu `string` — không phải `'High'`.

[A] **`as const`** sau một object nói "giá trị này không đổi": mọi thuộc tính thành `readonly` và giữ **đúng literal**:

```ts
const LEVEL = { a: { level: 'High' } } as const;
// LEVEL.a.level has type 'High', not string
```

[A] **`T[K]`** (indexed access) lấy kiểu của một thuộc tính: `(typeof LEVEL)['a']['level']` là `'High'`. Với `K` là một union, kết quả cũng là union.

## Đề bài

`work.ts` hiện **không biên dịch được**. Chạy thử và đọc lỗi `tsc`: khi `AlertCode` chỉ là `string`, TypeScript không cho dùng `ALERT[code]` (một chuỗi bất kỳ chưa chắc là khóa của `ALERT`).

1. Thêm `as const` cho `ALERT`.
2. `type AlertCode = keyof typeof ALERT`.
3. `type AlertLevel` = union các level có trong catalogue, **suy ra** từ `ALERT` (không gõ tay `'High' | ...`). Gợi ý: `(typeof ALERT)[AlertCode]['level']`.
4. Chạy lại. Trình biên dịch giờ sẽ chỉ ra **một mã alert gõ sai** đang nằm sẵn trong file (đó là lỗi thật mà kiểu `string` đã che đi). Đọc thông điệp, sửa nó: danh sách theo dõi phải là alert *bị chặn giao hàng* và alert *lệch số lượng*. Thông điệp có thể kèm gợi ý `Did you mean ...?` — gợi ý đó chỉ dựa trên chữ gần giống, hãy đối chiếu với catalogue rồi mới sửa.

Hàm `describeAlert` và `codesWithLevel` đã viết sẵn — chỉ cần sửa kiểu.

## Kiểm tra ẩn

- `describeAlert`, `codesWithLevel` và `WATCHED_ALERTS` cho kết quả đúng.
- Trình biên dịch phải từ chối mã không có trong catalogue (ví dụ `'BOGUS99'`) và level không có (ví dụ `'Urgent'`), và `ALERT` phải là `readonly`.
