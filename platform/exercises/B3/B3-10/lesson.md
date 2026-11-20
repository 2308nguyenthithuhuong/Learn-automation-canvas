# B3-10 — `isVisible()` và `isEditable()`: chỉ điền khi còn sửa được

Ở cấu hình này, sau bước username, app chuyển sang trang đăng nhập một lần (**SSO** — Single Sign-On, đăng nhập một lần cho nhiều hệ thống) tên **"Quick Access Login"**. Trên trang đó, ô username `#ssoUsername` **đã điền sẵn** và **bị khoá** (`disabled`). Chỉ có ô password `#ssoPassword` và nút **"Sign On"**.

Nếu cứ `fill()` vào ô username, Playwright chờ ô "sửa được" và hết 5 giây thì báo lỗi `element is not enabled`.

## Khái niệm

Đây là các câu **hỏi** về trạng thái, trả `true`/`false` **ngay lập tức** (không chờ, không làm test fail):

- [B] `locator.isVisible()`: phần tử có đang hiển thị không?
- [B] `locator.isEditable()`: phần tử có nhập được không (hiển thị, không disabled, không readonly)?

Chúng dùng để **rẽ nhánh** khi app có nhiều trạng thái hợp lệ:

```ts
const nickname = page.locator('#nickname');
if (await nickname.isEditable()) {
  await nickname.fill('tester');
}
```

Khác biệt quan trọng với `expect`:

| | `await x.isVisible()` | `await expect(x).toBeVisible()` |
|---|---|---|
| Chờ? | **không** | có (tới 5 giây) |
| Sai thì? | trả `false` | **test fail** |
| Dùng để | rẽ nhánh | khẳng định |

Vì không chờ, chỉ hỏi `isVisible()` **sau khi** trang đã ổn định — ví dụ sau một `expect(...).toBeVisible()` cho phần tử chắc chắn có.

[B] `expect(x).toBeDisabled()` khẳng định phần tử bị khoá.

## Đề bài

Viết hàm `fillIfEditable(field, value)`: hỏi `isEditable()`, in `username editable: <true/false>`, và chỉ `fill()` khi được.

Trong test:

1. Điền `learner`, bấm "Next" (đã viết sẵn).
2. Chờ heading **"Quick Access Login"** hiện. Dùng `isVisible()` trên heading đó để quyết định nhánh SSO (ở cấu hình này nó luôn hiện).
3. Gọi `fillIfEditable` cho `#ssoUsername`; kiểm tra ô đó có giá trị `learner` và bị khoá.
4. Điền password `practice@123` vào `#ssoPassword`, bấm **"Sign On"** (`getByRole('button', { name: 'Sign On' })` — đó là một `<input type="submit">`, role của nó vẫn là `button`).

## Kiểm tra ẩn

- Luật: có `isEditable()` và `isVisible()`; không dùng `force: true` hay `evaluate`.
- Console in `username editable: false`.
- App ghi nhận `learner` đăng nhập qua Quick Access.
