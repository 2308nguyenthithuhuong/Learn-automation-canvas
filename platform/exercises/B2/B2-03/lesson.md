# B2-03 — `getByRole` với `name` và `exact`

CSS selector phụ thuộc vào cấu trúc HTML; chỉ cần dev đổi class là test gãy. Cách Playwright khuyên dùng là tìm phần tử **giống người dùng nhìn thấy**: theo **role** (vai trò trong cây accessibility — cây mà trình đọc màn hình dùng) và **accessible name** (tên mà người dùng đọc được).

## Khái niệm

[B] `page.getByRole(role, { name })`:

- `role`: `'button'`, `'link'`, `'heading'`, `'textbox'`, `'checkbox'`, `'dialog'`… `<button>` có role `button`, `<h1>`…`<h6>` có role `heading`.
- `name`: chữ trên nút, hoặc `aria-label` nếu có.

**Cẩn thận:** khi `name` là chuỗi, Playwright so khớp **một phần và không phân biệt hoa thường**. `name: 'Actions'` khớp cả nút "Actions" **lẫn** "Row actions"! [B] Thêm `exact: true` để chỉ khớp tên **đúng y nguyên**:

```ts
page.getByRole('button', { name: 'Save' });                 // "Save", "Save as…", "Autosave"
page.getByRole('button', { name: 'Save', exact: true });    // only "Save"
page.getByRole('heading', { name: 'Settings' });
```

Nếu locator khớp nhiều hơn một phần tử mà bạn lại `click()`, Playwright báo **strict mode violation** (vi phạm chế độ nghiêm ngặt: một hành động chỉ được nhắm vào đúng một phần tử).

## Đề bài

Trên dashboard:

1. Kiểm tra heading **"Order Management"** hiển thị (`toBeVisible()`).
2. Bấm nút **"Actions"** của thanh công cụ — **không** phải nút "Row actions".

Chỉ dùng `getByRole`.

## Kiểm tra ẩn

- Luật: có `getByRole('heading'…)`, `getByRole('button'…)`, `exact: true`; không dùng `.locator()` hay `.first()/.nth()`.
- App ghi nhận nút "Actions" được bấm đúng một lần.
