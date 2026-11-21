---
id: pw-get-by-text
title: getByText(text) — tìm phần tử theo chữ hiển thị
cat: B
summary: Tìm phần tử chứa một đoạn chữ; mặc định khớp một phần và không phân biệt hoa thường, { exact: true } để khớp nguyên văn.
related: pw-get-by-role, pw-get-by-placeholder, pw-strict-mode, pw-filter, regexp
---

## Là gì

Nhiều thứ trên màn hình không phải nút hay link mà chỉ là **chữ**: tiêu đề một widget, một nhãn trạng thái, một dòng thông báo. **`getByText(text)`** tìm phần tử nhỏ nhất chứa đoạn chữ đó.

Quy tắc so khớp mặc định là **lỏng**: khớp **một phần** (substring), **không phân biệt hoa/thường**, gộp nhiều khoảng trắng thành một. Muốn chặt thì thêm `{ exact: true }`.

## Cú pháp

```ts
page.getByText('Sales Orders')                    // chứa "sales orders" (không phân biệt hoa thường)
page.getByText('Sales Orders', { exact: true })   // đúng nguyên văn "Sales Orders"
page.getByText(/^Sales Orders$/)                  // regex: bạn tự quyết định độ chặt
scope.getByText('Complete')                       // chỉ tìm trong scope
```

## Ví dụ

Trang có hai widget: "Sales Orders" và "Sales Orders Archive". Chữ thường khớp **cả hai**:

```ts
const loose = page.getByText('Sales Orders');                    // 2 phần tử → click() báo strict mode violation
const title = page.getByText('Sales Orders', { exact: true });   // chỉ 1
await expect(title).toBeVisible();
await expect(title).toHaveText('Sales Orders');
```

Mô phỏng ba cách so khớp (chạy được):

```ts try
const texts = ['Sales Orders', 'Sales Orders Archive', 'sales orders'];
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

console.log(texts.filter((t) => norm(t).toLowerCase().includes('sales orders')));  // mặc định: 3
console.log(texts.filter((t) => norm(t) === 'Sales Orders'));                       // exact: 1
console.log(texts.filter((t) => /^Sales Orders$/i.test(t)));                         // regex có cờ i: 2
```

## getByText hay getByRole?

- Phần tử **tương tác** (nút, link, checkbox, ô nhập) → dùng [getByRole](#/syntax/pw-get-by-role): nó kiểm tra cả vai trò.
- **Chữ tĩnh** (tiêu đề, nhãn, thông báo) → `getByText` hợp lý.
- Lọc một **dòng / thẻ** theo chữ bên trong → dùng [`filter({ hasText })`](#/syntax/pw-filter) thay vì getByText.

## Lỗi hay gặp

- **Khớp một phần nên ra nhiều phần tử** → *strict mode violation* (xem [pw-strict-mode](#/syntax/pw-strict-mode)). Thêm `{ exact: true }`.
- **`exact: true` nhưng phần tử chứa thêm chữ khác** (ví dụ "Sales Orders (12)") → không khớp. Dùng regex `/^Sales Orders \(\d+\)$/` hoặc bỏ exact và thu hẹp bằng scope.
- **Chữ bị tách thành nhiều thẻ** (`<b>SO</b>-10001`): getByText vẫn tìm được theo nội dung chữ của phần tử cha, nhưng sẽ trả phần tử **nhỏ nhất** chứa đủ chữ — có thể không phải phần tử bạn định bấm.
- **Regex quên neo**: `/Sales Orders/` vẫn khớp "Sales Orders Archive". Viết `/^Sales Orders$/`.
- **Phụ thuộc vào câu chữ dễ đổi** (chuỗi dịch, số đếm). Chọn đoạn chữ ổn định nhất.
