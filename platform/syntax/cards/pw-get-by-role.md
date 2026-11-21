---
id: pw-get-by-role
title: getByRole(role, { name }) — tìm phần tử như người dùng nhìn thấy nó
cat: B
summary: Tìm phần tử theo vai trò (button, link, checkbox, heading…) và tên hiển thị; bỏ qua phần tử bị ẩn; exact để so khớp đúng nguyên tên.
related: pw-get-by-text, pw-locator, pw-strict-mode, pw-filter, pw-to-be-attached, regexp
---

## Là gì

Người dùng không thấy `id` hay `class`; họ thấy "một **nút** tên *Login*", "một **ô đánh dấu** tên *Prioritized*", "một **tiêu đề** *Workspace*". Trình duyệt cũng mô tả trang theo cách đó cho phần mềm đọc màn hình: mỗi phần tử có một **vai trò** (role) và một **tên dễ hiểu** (accessible name). Tập hợp này gọi là **cây trợ năng** (accessibility tree).

**`getByRole(role, { name })`** tìm phần tử trong cây đó. Đây là cách tìm được khuyên dùng nhất: nó bền khi giao diện đổi class, và nó chỉ ra lỗi thật (nút không có tên thì người dùng khiếm thị cũng không dùng được).

## Cú pháp

```ts
page.getByRole(role)                                   // mọi phần tử có vai trò đó
page.getByRole(role, { name: 'Login' })                // tên CHỨA 'Login', không phân biệt hoa/thường
page.getByRole(role, { name: 'Login', exact: true })   // tên ĐÚNG BẰNG 'Login' (phân biệt hoa/thường)
page.getByRole(role, { name: /^Log(in|out)$/ })        // tên khớp regex
scope.getByRole(role, { name })                        // chỉ tìm bên trong scope
// tuỳ chọn khác: checked, disabled, expanded, selected, level (heading), includeHidden
```

Vai trò hay dùng:

| role | Phần tử | name lấy từ |
|---|---|---|
| `'button'` | `<button>`, `<input type=submit>` | chữ trên nút, `aria-label` |
| `'link'` | `<a href>` | chữ của link |
| `'checkbox'` | `<input type=checkbox>` | nhãn `<label>` gắn với nó |
| `'textbox'` | `<input>`, `<textarea>` | nhãn |
| `'heading'` | `<h1>`…`<h6>` | chữ tiêu đề |
| `'dialog'` | hộp thoại | tiêu đề hộp thoại |
| `'row'`, `'cell'`, `'table'` | bảng | nội dung / `aria-label` |
| `'tooltip'`, `'menuitem'`, `'tab'` | | |

## Ví dụ

```ts
await page.getByRole('button', { name: 'Next' }).click();
await page.getByRole('button', { name: 'Login', exact: true }).click();     // không khớp "Login with SSO"
await page.getByRole('checkbox', { name: 'Prioritized' }).check();
await page.getByRole('link', { name: 'Show Actions' }).click();
await expect(page.getByRole('heading', { name: 'Welcome, learner' })).toBeVisible();
```

**Tìm trong một vùng** — trang có nhiều nút "Advanced filter", mỗi widget một cái:

```ts
const dialog = page.getByRole('dialog', { name: 'Advanced Filter' });
await dialog.getByRole('button', { name: 'Save' }).click();   // nút Save CỦA hộp thoại
```

Cách so khớp `name` mặc định, mô phỏng bằng JavaScript (chạy được):

```ts try
const names = ['Login', 'Login with SSO', 'login'];
const substring = names.filter((n) => n.toLowerCase().includes('login'));  // mặc định
const exact = names.filter((n) => n === 'Login');                          // exact: true
console.log(substring);  // ['Login', 'Login with SSO', 'login'] → 3 phần tử: strict mode violation
console.log(exact);      // ['Login']
```

## getByRole bỏ qua phần tử ẩn

Phần tử bị ẩn (trong một mục đã thu gọn, `display: none`, `aria-hidden`) **không nằm trong cây trợ năng**, nên `getByRole` **không thấy** nó, trong khi CSS vẫn thấy.

```ts
// Mục "Logistics" đang thu gọn: dòng Incoterms có trong DOM nhưng ẩn
const row = page.locator('.details-section tr', { has: page.locator('th', { hasText: /^Incoterms$/ }) });
await expect(row).toBeAttached();   // CSS: có trong DOM
await expect(row).toBeHidden();     //       nhưng ẩn
await expect(page.getByRole('row', { name: /Incoterms/ })).toHaveCount(0);  // getByRole: không thấy

await page.getByRole('button', { name: /Logistics/ }).click();               // mở mục
await expect(page.getByRole('row', { name: /Incoterms/ })).toBeVisible();     // giờ thì thấy
```

Cần tìm cả phần tử ẩn bằng role: thêm `{ includeHidden: true }`.

## Lỗi hay gặp

- **Không có `exact` nên khớp nhiều nút** ("Login" và "Login with SSO") → *strict mode violation*. Thêm `exact: true` hoặc dùng regex neo `^...$`.
- **`exact: true` nhưng sai hoa/thường hoặc thừa khoảng trắng**: exact so đúng từng ký tự (sau khi bỏ khoảng trắng hai đầu). `'login'` ≠ `'Login'`.
- **Nhầm vai trò**: một `<a>` trông như nút vẫn có role `'link'`; một `<div>` bấm được nhưng không có `role="button"` thì `getByRole('button')` không thấy. Mở DevTools → tab Accessibility để xem role thật.
- **Tìm phần tử đang ẩn rồi chờ mãi**: getByRole không thấy phần tử ẩn → timeout. Mở vùng chứa nó trước, hoặc dùng CSS + [toBeAttached](#/syntax/pw-to-be-attached).
- **Tên lấy từ `aria-label`, không phải chữ nhìn thấy**: nút biểu tượng (icon) có `aria-label="Row actions"` thì name là `'Row actions'`.
