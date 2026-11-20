# B2-04 — `getByText` và `getByPlaceholder`

Không phải phần tử nào cũng có role rõ ràng. Tiêu đề modal ở đây chỉ là một `<span>`; ô nhập liệu không có `<label>`. Hai locator sau xử lý những trường hợp đó.

## Khái niệm

[B] `page.getByText(text)` tìm phần tử theo **chữ hiển thị**. Giống `getByRole`, chuỗi được so khớp **một phần, không phân biệt hoa thường** và bỏ qua khoảng trắng thừa; thêm `{ exact: true }` để so khớp đúng y nguyên.

[B] `page.getByPlaceholder(text)` tìm `<input>`/`<textarea>` theo **placeholder** (chữ mờ gợi ý bên trong ô trống). Cũng so khớp một phần — rất tiện khi placeholder có ký tự lạ ở cuối như dấu `…`.

```ts
await expect(page.getByText('Welcome to Mini Ops')).toBeVisible();

const email = page.getByPlaceholder('Your e-mail');
await email.fill('someone@example.com');
await expect(email).toHaveValue('someone@example.com');
```

[B] `expect(input).toHaveValue(v)` kiểm tra **giá trị** của ô nhập (khác với `toHaveText`, vốn đọc chữ bên trong phần tử).

## Đề bài

Trên dashboard:

1. Ô tìm kiếm cạnh nút "Search" có placeholder `Search orders…` (dấu ba chấm là **một** ký tự `…`). Tìm nó bằng `getByPlaceholder('Search orders')`, điền `SO-10003` và kiểm tra giá trị.
2. Bấm nút **"Search"** (dùng `getByRole('button', { name: 'Search' })`).
3. Một modal mở ra. Kiểm tra tiêu đề **"Global Search"** hiển thị bằng `getByText`.
4. Trong modal có ô placeholder `Order number`. Tìm nó bằng `getByPlaceholder`, điền `SO-10003` và kiểm tra giá trị.

## Kiểm tra ẩn

- Luật: dùng `getByText('Global Search')`, `getByPlaceholder('Search orders…')`, `getByPlaceholder('Order number')`, `toHaveValue`; không dùng `.locator()`.
- Test của bạn phải pass: các `expect` bạn viết chính là phép kiểm tra.
