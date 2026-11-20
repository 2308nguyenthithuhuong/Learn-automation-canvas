# A1-03 — Ghép chuỗi bằng template literal

Khi viết test, ta liên tục phải **ghép chuỗi**: tên dữ liệu test, thông điệp lỗi, đường dẫn… Cách gọn và dễ đọc nhất là [A] **template literal**:

- viết chuỗi trong dấu **backtick** `` ` `` (phím bên trái số 1), không phải dấu nháy `'`;
- chèn giá trị vào bằng `${...}`. Bên trong `${}` có thể là biến, số hay cả một biểu thức.

```ts
const user = 'planner';
const count = 3;
const message = `User ${user} has ${count} open orders`;   // 'User planner has 3 open orders'
const next = `Row ${count + 1}`;                           // 'Row 4'
```

So với cách cũ `'User ' + user + ' has ' + count + ' open orders'`, template literal ít lỗi thiếu dấu cách hơn nhiều.

Một **hàm** (function) nhận **tham số** (parameter) và **trả về** (return) một kết quả. Trong TypeScript, kiểu của từng tham số và của kết quả được ghi rõ:

```ts
export function greet(name: string): string {
  return `Hello ${name}`;
}
```

## Đề bài

Trong các bộ test thật, dữ liệu do test tạo ra thường mang **mã lượt chạy** để dễ tìm lại và dọn dẹp. Quy ước ở đây: mã đơn bán hàng test = mã lượt chạy + số thứ tự + `SOTST`.

Viết `salesOrderNumber(run, index)` trong `work.ts`:

| run | index | kết quả |
|---|---|---|
| `'RUN7Q'` | `1` | `'RUN7Q1SOTST'` |
| `'RUN7Q'` | `12` | `'RUN7Q12SOTST'` |

Không có dấu cách, không có gạch nối.

## Kiểm tra ẩn

- 5 cặp `run`/`index` khác với ví dụ trên (nên viết cứng kết quả sẽ không qua).
- Phải dùng template literal; không ghép bằng `+` hay `.concat`.
