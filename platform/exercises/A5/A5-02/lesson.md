# A5-02 — `type` / `interface` và thuộc tính optional `?`

Khi một object xuất hiện ở nhiều chỗ (một quy tắc lọc, một cột của bảng…), ta **đặt tên cho hình dạng** của nó một lần rồi dùng lại.

[A] **`interface`** — mô tả hình dạng một object:

```ts
interface User {
  name: string;
  role: string;
  email?: string;      // optional: may be missing
}
```

[A] **`type`** — đặt tên cho *bất kỳ* kiểu nào, kể cả object:

```ts
type Widget = { title: string; height?: number };
```

Với object, hai cách gần như tương đương. Trong code test thực tế bạn sẽ gặp cả hai; quy ước phổ biến: `interface` cho object "công khai", `type` cho mọi thứ khác (union, alias…, xem A5-03).

[A] **Thuộc tính optional `?`** — `email?: string` nghĩa là "có thể không có". Khi đọc, kiểu của nó là `string | undefined`, nên phải xử lý trường hợp thiếu:

```ts
const label = user.email ?? 'no e-mail';
```

TypeScript cũng **bắt lỗi gõ sai tên thuộc tính** và **thiếu thuộc tính bắt buộc** khi bạn tạo object có kiểu:

```ts
const u: User = { name: 'Linh' };                       // error: 'role' is missing
const v: User = { name: 'Linh', role: 'x', mail: '' };  // error: 'mail' does not exist
```

## Đề bài

Trong `work.ts`, một bảng dữ liệu được lọc bằng các **quy tắc lọc** và hiển thị các **cột**.

1. Hoàn thành `interface FilterRule`: `column` (string), `operator` (string, ví dụ `'equals'`), `value` (string), và `negate` **optional** (boolean).
2. Khai báo `type Column = { ... }`: `name` (string), `visible` **optional** (boolean).
3. `describeRule(rule)` → `Status equals "Open"`; nếu `negate` là `true` → `Status not equals "Open"`.
4. `visibleColumns(columns)` → tên các cột đang hiện. Cột **không có** `visible` được coi là đang hiện; chỉ `visible: false` mới là ẩn.

## Kiểm tra ẩn

- Nhiều quy tắc và cột khác, có và không có thuộc tính optional.
- Trình biên dịch phải chấp nhận quy tắc không có `negate`, và từ chối quy tắc thiếu `value`, `negate` không phải boolean, hoặc thuộc tính lạ.
