# B4-10 — Section thu gọn: `getByRole` không thấy hàng bị `display:none`

Details panel chia các trường thành **section**. Section **Logistics** mặc định **thu gọn**: các hàng của nó vẫn nằm trong DOM, nhưng bảng chứa chúng có `style="display:none"`.

```html
<div class="details-section" data-section="logistics">
  <button class="details-section__toggle" aria-expanded="false">▸ Logistics</button>
  <table style="display:none">
    <tr><th>Incoterms</th><td>FCA</td></tr>
  </table>
</div>
```

## Vì sao `getByRole` không thấy

`getByRole` tìm trong **accessibility tree**: cây mà trình đọc màn hình dùng. Phần tử `display:none` **không có** trong cây đó. Vì vậy:

```ts
page.getByRole('row', { name: /Incoterms/ });   // khớp 0 phần tử khi section thu gọn
```

Còn **CSS locator** đọc thẳng DOM, nên vẫn thấy hàng ẩn:

```ts
const row = page.locator('.details-section tr', { has: page.locator('th', { hasText: /^Incoterms$/ }) });
await expect(row).toBeAttached();                 // [B] có trong DOM
await expect(row).toBeHidden();                   // [B] nhưng không hiển thị
await expect(row.locator('td')).toHaveText('FCA'); // toHaveText đọc được cả chữ bị ẩn
```

Trong các bộ test doanh nghiệp thật, helper đọc details panel thường dùng CSS (`tr:has(th:text-is("…")) td`) chứ không dùng `getByRole`. Lý do chính là cái bẫy này.

## Đề bài

1. Chạy starter. `getByRole('row', …)` chờ hết 5 giây rồi fail. Đọc log: `waiting for getByRole('row', …)` và không có dòng "locator resolved".
2. Đọc hàng **Incoterms** bằng CSS locator: khẳng định nó `toBeAttached()`, `toBeHidden()`, và ô `td` có chữ `FCA`.
3. Mở section bằng cách bấm nút `Logistics` (`page.getByRole('button', { name: /Logistics/ })`).
4. Bây giờ `getByRole('row', { name: /Incoterms/ })` đã thấy hàng: khẳng định nó `toBeVisible()`.

## Kiểm tra ẩn

- Luật: có `toBeAttached(`, `toBeHidden(`, và `getByRole('row'`.
- Section Logistics đã được mở ra.
