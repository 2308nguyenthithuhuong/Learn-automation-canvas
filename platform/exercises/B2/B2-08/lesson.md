# B2-08 — Locator lồng nhau (scope)

Trên dashboard có **ba** nút funnel giống hệt nhau (cùng class, cùng `aria-label="Advanced filter"`) và **ba** dòng phân trang. `page.locator('.widget__filter-button')` khớp cả 3 → strict mode violation. Cách đúng: tìm **widget** trước, rồi tìm **bên trong** nó.

## Khái niệm

Mọi locator đều có các hàm tìm kiếm giống `page`: `locator()`, `getByRole()`, `getByText()`… [B] Gọi chúng trên một locator thì việc tìm chỉ diễn ra **bên trong** phần tử đó — gọi là **scope** (phạm vi):

```ts
const billing = page.locator('.card').filter({ has: page.getByText('Billing', { exact: true }) });

await billing.getByRole('button', { name: 'Edit' }).click();   // only the Edit button of this card
await expect(billing.locator('.card__total')).toHaveText('Total: 42');
```

Chuỗi locator đọc từ trái qua phải như một **đường dẫn**: "card Billing → nút Edit".

**Vì sao không dùng `.nth(1)` ("widget thứ hai")?** Vì thứ tự widget là chuyện **trình bày**: người dùng kéo thả, dev đổi layout, dữ liệu khác… Khi đó `.nth(1)` trỏ sang widget khác và test kiểm **nhầm** mà vẫn có thể xanh. Tên widget mới là **ý nghĩa**.

[B] `expect(locator).toHaveText(text)` kiểm tra chữ của phần tử (chuỗi: khớp toàn bộ sau khi bỏ khoảng trắng thừa; regex: khớp theo regex).

## Đề bài

Widget thứ hai trên dashboard là **"Sales Orders Archive"**.

1. Tạo locator `archive` cho widget đó theo **tên** (như B2-07).
2. Kiểm tra dòng phân trang **bên trong** `archive` có chữ `Row 1 - 5 out of 230`.
3. Bấm funnel **bên trong** `archive`. Gợi ý: nút có accessible name "Advanced filter", nên có thể dùng `archive.getByRole('button', { name: 'Advanced filter' })`.

## Kiểm tra ẩn

- Luật: có `archive.locator(...)` hoặc `archive.getByRole(...)`; không dùng `.first()/.last()/.nth()`, không import `@utils/grid`.
- App ghi nhận funnel của "Sales Orders Archive" được mở, và chỉ một funnel được bấm.
