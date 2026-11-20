# B3-08 — `dblclick()`, chuột phải và `hover()`

Ba thao tác chuột thường gặp ngoài cú click trái:

| Thao tác | Lệnh [B] | Trên dashboard Mini Ops |
|---|---|---|
| Double-click | `locator.dblclick()` | mở một hàng, `#row-detail` hiện `Opened <mã>` |
| Chuột phải | `locator.click({ button: 'right' })` | mở **context menu** (menu ngữ cảnh) với link "Show Actions" |
| Rê chuột lên | `locator.hover()` | hiện **tooltip** (chú thích nhỏ) cạnh nút funnel |

Cả ba đều có auto-wait giống `click()`: chờ phần tử duy nhất, hiển thị, đứng yên, nhận được chuột.

```ts
const row = page.locator('tr.row').filter({ hasText: 'INV-7' });
await row.dblclick();
await row.click({ button: 'right' });
await page.getByRole('link', { name: 'Open' }).click();

await page.getByRole('button', { name: 'Help' }).hover();
await expect(page.getByRole('tooltip')).toHaveText('Open the help center');
```

> `hover()` chỉ **di chuột tới**. Tooltip biến mất khi chuột rời đi — nên kiểm tra tooltip **ngay sau** `hover()`, trước khi làm thao tác khác.

## Đề bài

Trên dashboard (thứ tự widget mặc định):

1. **Double-click** hàng `SO-10002` của widget "Sales Orders" và kiểm tra `#row-detail` có chữ `Opened SO-10002`.
2. **Chuột phải** vào hàng `PO-20001` (widget "Purchase Orders"), rồi bấm link **"Show Actions"** trong context menu.
3. **Hover** nút funnel của widget "Sales Orders Archive" và kiểm tra tooltip (`getByRole('tooltip')`) có chữ `Advanced filter for Sales Orders Archive`.

Gợi ý: mã đơn hàng là duy nhất, nên `page.locator('tr.row').filter({ hasText: 'SO-10002' })` đủ để chọn hàng. Widget Archive: tìm theo tên như ở B2.

## Kiểm tra ẩn

- Luật: có `.dblclick(`, `button: 'right'`, `.hover(`; không dùng `dispatchEvent` hay `page.mouse`.
- App ghi nhận: SO-10002 được mở; context menu mở trên PO-20001 và "Show Actions" được bấm; tooltip của funnel Archive đã hiện.
