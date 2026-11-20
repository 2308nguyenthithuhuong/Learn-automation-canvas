# B2-07 — `filter({ has })`: widget **có** tiêu đề đúng tên

Ở B2-06 ta tìm được **tiêu đề**. Nhưng thứ ta cần bấm là nút funnel (biểu tượng phễu, mở bộ lọc nâng cao) — nút này nằm **cạnh** tiêu đề, trong cùng một widget. Ta cần đi từ "tiêu đề" lên "cả widget".

## Khái niệm

[B] `locator.filter({ has: inner })` giữ những phần tử **chứa bên trong** ít nhất một phần tử khớp `inner`:

```ts
// every card that contains an <h2> reading exactly "Billing"
const billing = page.locator('.card').filter({
  has: page.locator('h2').filter({ hasText: /^Billing$/ }),
});
await billing.locator('button.edit').click();   // the edit button INSIDE that card
```

- Locator truyền vào `has` được tìm **bên trong** từng phần tử ứng viên (dù bạn viết nó bắt đầu bằng `page.`).
- [B] `outer.locator(css)` tìm **bên trong** `outer` — gọi là "scope" (phạm vi), sẽ học kỹ ở B2-08.

So sánh với `filter({ hasText: 'Sales Orders' })` trên container: chữ của **cả widget** gồm tiêu đề, bảng, phân trang… nên rất khó viết regex đúng. `has` cho phép đặt điều kiện lên **đúng phần tử tiêu đề**.

## Đề bài

1. Tạo locator `salesOrders`: phần tử `app-widget-container` **có** một `.widget-header__title` khớp **đúng** `Sales Orders` (dùng regex có neo).
2. Kiểm tra `salesOrders` khớp đúng **1** widget.
3. Bấm nút funnel `.widget__filter-button` **bên trong** widget đó.

Không dùng helper `widget()` có sẵn trong `@utils/grid` — bài này bạn tự viết đúng điều helper đó làm.

## Kiểm tra ẩn

- Luật: có `.filter({ has: ... })`; không dùng `.first()/.nth()`, không import `@utils/grid`.
- App ghi nhận funnel của "Sales Orders" đã mở, funnel của "Sales Orders Archive" không bị bấm.
