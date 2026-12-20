# B3-08 — `dblclick()`, chuột phải và `hover()`

Ba thao tác chuột thường gặp ngoài cú click trái:

| Thao tác | Lệnh [B] | Trên dashboard Mini Ops |
|---|---|---|
| Double-click | `locator.dblclick({ position })` | mở một hàng của lưới, details panel bên phải hiện hàng đó, `#row-detail` hiện `Opened <mã>` |
| Chuột phải | `locator.click({ button: 'right', position })` | mở **context menu** (menu ngữ cảnh) với link "Show Actions" |
| Rê chuột lên | `locator.hover()` | hiện **tooltip** (chú thích nhỏ) cạnh nút funnel |

Cả ba đều có auto-wait giống `click()`: chờ phần tử duy nhất, hiển thị, đứng yên, nhận được chuột.

Các bảng trên dashboard là **lưới vẽ bằng canvas**: tiêu đề cột là DOM, còn các hàng chỉ là điểm ảnh. Không có `tr` nào để tìm theo chữ, nên ta trỏ tới hàng bằng **vị trí trong canvas**: `position: { x, y }` tính từ góc trên-trái của canvas. Mỗi hàng cao 25 px, nên tâm hàng thứ `i` (đếm từ 0) nằm ở `y = i * 25 + 12.5`.

```ts
const grid = page.locator('app-widget-container').filter({ hasText: 'Inventory' }).locator('canvas');
await grid.dblclick({ position: { x: 40, y: 2 * 25 + 12.5 } }); // hàng thứ 3
await grid.click({ button: 'right', position: { x: 40, y: 12.5 } }); // hàng đầu
await page.getByRole('link', { name: 'Open' }).click();

await page.getByRole('button', { name: 'Help' }).hover();
await expect(page.getByRole('tooltip')).toHaveText('Open the help center');
```

> `hover()` chỉ **di chuột tới**. Tooltip biến mất khi chuột rời đi — nên kiểm tra tooltip **ngay sau** `hover()`, trước khi làm thao tác khác.

## Đề bài

Trên dashboard (thứ tự widget mặc định):

1. **Double-click** hàng `SO-10002` (hàng thứ 2) trên canvas của widget "Sales Orders" và kiểm tra `#row-detail` có chữ `Opened SO-10002`.
2. **Chuột phải** vào hàng `PO-20001` (hàng đầu, widget "Purchase Orders"), rồi bấm link **"Show Actions"** trong context menu.
3. **Hover** nút funnel của widget "Sales Orders Archive" và kiểm tra tooltip (`getByRole('tooltip')`) có chữ `Advanced filter for Sales Orders Archive`.

Gợi ý: tìm widget theo tiêu đề như ở B2, rồi `.locator('canvas')` bên trong nó. Starter đã có sẵn hàm `row(i)` trả về `{ position }` cho hàng thứ `i`.

## Kiểm tra ẩn

- Luật: có `.dblclick(`, `button: 'right'`, `.hover(`; không dùng `dispatchEvent` hay `page.mouse`.
- App ghi nhận: SO-10002 được mở; context menu mở trên PO-20001 và "Show Actions" được bấm; tooltip của funnel Archive đã hiện.
