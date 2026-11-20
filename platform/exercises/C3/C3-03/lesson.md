# C3-03 — Section thu gọn: đọc được mà không cần mở

Details panel chia trường thành các **section** dạng accordion (khối gập/mở): `General Information`, `Quantities`, `Supply`, `Prioritization`. Hai section **Supply** và **Prioritization** mặc định **thu gọn**: phần thân có `style="display:none"`.

```html
<div class="panel card">
  <button class="accordion-toggle" aria-expanded="false">Supply</button>
  <div class="panel-collapse" style="display:none">
    <table><tr><th>Linked Purchase Order</th><td>PO-20004</td></tr></table>
  </div>
</div>
```

## Hai cách hiểu khác nhau về "có trên trang"

- **Visible** (nhìn thấy được): `toBeVisible()`, `click()`, `getByText(...)` kèm kiểm tra hiển thị. Phần tử trong khối `display:none` **không** visible, nên `expect(…).toBeVisible()` fail.
- **Có trong DOM**: `textContent` đọc được chữ của phần tử kể cả khi nó bị ẩn. [C] `rowDetailValues` / `rowDetailValue` đọc bằng `textContent`, nên đọc được **mọi** trường, kể cả trong section thu gọn.

Vậy để **đọc** giá trị thì không cần mở section. Bấm mở accordion chỉ thêm bước thừa, mà bước thừa nào cũng có thể fail.

Chỉ khi cần **chụp bằng chứng** cho người xem thì mới mở hết: [C] `expandRowDetailSections(page)` bấm mọi `.accordion-toggle[aria-expanded="false"]` của panel (best-effort: nút nào lỗi thì bỏ qua).

```ts
const linked = await rowDetailValue(page, 'Linked Purchase Order');   // đọc trường bị ẩn
await expandRowDetailSections(page);                                  // chỉ để chụp
await attachStepShot(page, 1, 'all sections expanded');
```

## Đề bài

Đơn SO-10004 (hàng 3 của grid `SO`) có purchase order liên kết và được ưu tiên. File mẫu cố tìm giá trị bằng `toBeVisible()`. Chạy thử và đọc lỗi.

1. Đọc `Linked Purchase Order` và `Prioritized Reason` bằng `rowDetailValue`, **không** mở section. In ra `linked: <po>, reason: <reason>`.
2. Mở hết các section bằng `expandRowDetailSections`, rồi chụp `attachStepShot(page, 1, …)`.

## Kiểm tra ẩn

- Log có `linked: PO-20004, reason: Tender`.
- Có screenshot step 1; không tự bấm `accordion-toggle`.
