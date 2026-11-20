# A1-01 — Biến `const` và `let`

Một **biến** (variable) là một cái tên gắn với một giá trị, để dùng lại về sau. Trong TypeScript có hai cách khai báo biến mà bạn sẽ gặp hằng ngày:

- [A] `const` — **hằng** (constant): gán một lần, không bao giờ gán lại được. Dùng cho hầu hết mọi thứ.
- [A] `let` — biến **có thể gán lại**. Dùng khi giá trị thật sự phải thay đổi, ví dụ một bộ đếm.
- [A] `console.log(...)` — in giá trị ra màn hình (stdout). Rất hữu ích khi muốn xem một biến đang chứa gì.

(Bạn có thể gặp `var` trong code cũ — đừng dùng nó nữa.)

```ts
const site = 'practice';     // không đổi
let attempt = 1;             // sẽ đổi
attempt = attempt + 1;       // gán lại: bây giờ attempt là 2
console.log(site, attempt);  // in: practice 2

// site = 'other';           // lỗi TS2588: Cannot assign to 'site' because it is a constant
```

Từ khoá `export` đặt trước khai báo cho phép file khác (ở đây là file test) đọc được biến đó.

## Đề bài

Trong các bộ test thật, mỗi lượt chạy có một **mã lượt chạy** (run id) cố định, và một **số thứ tự** tăng dần cho từng dữ liệu được tạo ra.

Trong `work.ts`:

1. Khai báo `run` bằng `const` với giá trị `'RUN7Q'`.
2. Khai báo `index` bằng `let` với giá trị `1`.
3. Gán lại `index` để nó tăng thêm 1 (kết quả là `2`).
4. In cả hai ra bằng `console.log`.

Giữ nguyên chữ `export` trước mỗi khai báo.

## Kiểm tra ẩn

- `run` là chuỗi `'RUN7Q'`, `index` cuối cùng là số `2` (kiểu `number`, không phải chuỗi `'2'`).
- `run` khai báo bằng `const`, `index` bằng `let` và thật sự được gán lại; có `console.log`; không có `var`.
- Câu hỏi: vì sao gán lại một `const` lại báo lỗi.
