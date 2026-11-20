# A3-09 — Regex có neo `^ $` và escape

**Regex** (regular expression, biểu thức chính quy) mô tả một **mẫu** chữ. Trong Playwright bạn sẽ dùng regex rất nhiều để tìm phần tử theo tên: `getByRole('tab', { name: /Open Orders/ })`.

Vấn đề: một regex **không neo** khớp với *bất kỳ đoạn con nào*.

```ts
/Open Orders/.test('Open Orders');           // true
/Open Orders/.test('Open Orders Archive');   // true  ← chọn nhầm tab!
```

Các ký hiệu cơ bản:

| ký hiệu | nghĩa |
|---|---|
| [A] `^` | đầu chuỗi |
| [A] `$` | cuối chuỗi |
| [A] `\s*` | không hoặc nhiều khoảng trắng |
| [A] `\d+` | một hoặc nhiều chữ số |
| `[A-Z0-9]+` | một hoặc nhiều ký tự trong tập: chữ hoa hoặc chữ số |
| `(SO\|PO)` | `SO` hoặc `PO` |

```ts
/^\s*Open Orders\s*$/.test('  Open Orders ');        // true  — cho phép khoảng trắng hai đầu
/^\s*Open Orders\s*$/.test('Open Orders Archive');   // false — đã neo
```

[A] `regex.test(text)` trả `true` / `false`.

### Tạo regex từ một chuỗi

Khi tiêu đề nằm trong biến, dùng [A] `new RegExp(chuỗi)`. Trong chuỗi, dấu `\` phải viết **hai lần** (`'\\s*'`), vì bản thân chuỗi cũng dùng `\` để escape.

Bẫy: những ký tự như `( ) . + $ [ ]` có nghĩa đặc biệt trong regex. Tiêu đề `Orders (EU)` ghép thẳng vào regex sẽ thành "nhóm EU", không khớp với dấu ngoặc thật. Phải **escape** (thêm `\` trước) chúng trước. Hàm `escapeRegex` trong `work.ts` đã làm sẵn việc này.

```ts
escapeRegex('Orders (EU)');                  // 'Orders \\(EU\\)'
new RegExp(`^\\s*${escapeRegex(title)}\\s*$`);
```

## Đề bài

Trong `work.ts`:

1. `exactTitle(title)` — trả về một `RegExp` khớp đúng `title`, cho phép khoảng trắng (cả xuống dòng) ở hai đầu, **không** khớp khi có thêm chữ khác. Phải escape `title`.
2. `isTestOrder(n)` — `true` khi `n` đúng mẫu mã đơn test của module A1: mã lượt chạy (chữ hoa / chữ số) + số thứ tự + `SO`/`PO`/`PR`/`ST` + `TST`, không có gì thừa ở hai đầu. Ví dụ `'RUN7Q1SOTST'` → `true`, `'4500012'` → `false`.

## Kiểm tra ẩn

- Tiêu đề có `(`, `)`, `+`, `$`, `[`, `.`; tiêu đề là đoạn đầu hoặc đoạn cuối của một tiêu đề dài hơn; khác hoa thường.
- Mã đơn có khoảng trắng thừa, chữ thường, thiếu số thứ tự, hậu tố lạ.
- Có `new RegExp`, `escapeRegex(title)`, `.test(`; không dùng `startsWith`, `includes`…
