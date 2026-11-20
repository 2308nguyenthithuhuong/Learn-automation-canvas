# A2-01 — Hàm, `return` và tham số mặc định

Một **hàm** (function) là một đoạn code có tên, nhận **tham số** (parameter) và **trả về** (return) một kết quả. Viết một lần, gọi bao nhiêu lần cũng được — trong bộ test thật, mọi việc lặp lại (tạo mã đơn hàng, định dạng ngày, đọc một ô trong bảng…) đều được gói thành hàm.

- [A] `function tên(thamSố: kiểu): kiểuKếtQuả { ... }` — khai báo hàm.
- [A] `return giá_trị;` — kết thúc hàm và trả giá trị về cho nơi gọi. Code sau `return` không chạy nữa.
- [A] **Tham số mặc định** (default parameter): `sep = '-'`. Nếu người gọi bỏ trống tham số đó, hàm dùng giá trị mặc định. TypeScript tự hiểu kiểu của `sep` là `string`.

```ts
export function orderLabel(order: string, prefix = 'Order'): string {
  return `${prefix} ${order}`;
}

orderLabel('RUN7Q1SOTST');            // 'Order RUN7Q1SOTST'  (dùng mặc định)
orderLabel('RUN7Q1SOTST', 'Sales');   // 'Sales RUN7Q1SOTST'
```

Một hàm có thể gọi một hàm khác. Hàm nhỏ, mỗi hàm làm một việc, dễ đọc và dễ test hơn một hàm dài.

### Đọc một ngày (`Date`)

Ô ngày tháng trên màn hình thường hiện dạng `2026-03-07`. Để tạo chuỗi đó từ một `Date`, đọc từng phần **theo giờ UTC** (để kết quả không phụ thuộc múi giờ của máy chạy test):

```ts
d.getUTCFullYear();   // 2026
d.getUTCMonth();      // 2  ← tháng đếm từ 0! (0 = tháng 1) nên phải + 1
d.getUTCDate();       // 7  (ngày trong tháng)
String(7).padStart(2, '0');   // '07' — thêm '0' bên trái cho đủ 2 ký tự
```

## Đề bài

Trong `work.ts`:

1. `pad2(n)` trả về `n` dạng chuỗi có ít nhất 2 chữ số: `pad2(7)` → `'07'`, `pad2(12)` → `'12'`.
2. `formatDate(d, sep)` trả về `năm<sep>tháng<sep>ngày`, tháng và ngày luôn 2 chữ số (dùng lại `pad2`):

   | gọi | kết quả |
   |---|---|
   | `formatDate(new Date(Date.UTC(2026, 2, 7)))` | `'2026-03-07'` |
   | `formatDate(new Date(Date.UTC(2026, 10, 30)), '/')` | `'2026/11/30'` |

   `sep` phải có **giá trị mặc định** `'-'`.

## Kiểm tra ẩn

- Nhiều ngày khác (đầu năm, cuối năm, ngày 1 chữ số, tháng 1 chữ số), có và không có `sep`, kể cả `sep` là chuỗi rỗng `''`.
- `pad2` với 0, 9, 10, 31.
- Hai hàm khai báo bằng `function`; `sep = '-'` trong danh sách tham số; không dùng `toISOString`.
