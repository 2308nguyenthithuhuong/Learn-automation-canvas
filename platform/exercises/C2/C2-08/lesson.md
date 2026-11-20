# C2-08 — Chuột phải trên canvas → Show Actions

Các thao tác theo từng hàng (đánh dấu ưu tiên, thêm comment…) thường nằm trong **context menu**, mở bằng **chuột phải** lên hàng. Đừng vội kết luận "grid không có action" chỉ vì double-click không ra gì.

## [B] Chuột phải theo toạ độ

```ts
await page.mouse.click(box.x + 120, box.y + 15 + row * CANVAS_ROW_HEIGHT, { button: 'right' });
await page.getByRole('link', { name: 'Show Actions' }).click();
```

## Bẫy: grid tự làm mới

Grid "sống" nhận dữ liệu mới liên tục. Mỗi lần nhận, nó vẽ lại và **đóng context menu đang mở**. Ở bài này grid làm mới **mỗi giây**.

Nếu chuột phải ở một lần làm mới và bấm "Show Actions" ở lần làm mới sau, link đã biến mất và lệnh click chờ hết thời gian. Cách bền vững là coi **chuột phải + bấm link + kiểm tra menu đã mở** là một khối, rồi retry cả khối:

```ts
await expect(async () => {
  await page.mouse.click(x, y, { button: 'right' });
  const link = page.getByRole('link', { name: 'Show Actions' });
  await expect(link).toBeVisible({ timeout: 1_000 });
  await link.click({ timeout: 1_000 });
  await expect(page.locator('.action-menu')).toBeVisible({ timeout: 1_000 });
}).toPass({ timeout: 15_000 });
```

## Đề bài

1. Mở grid, lấy `boundingBox()` của canvas.
2. Chuột phải **hàng 1**, bấm **Show Actions**, đặt cả hai bước trong `toPass`.
3. Kiểm tra menu hành động đang mở và có tiêu đề `Actions for SO-10002`.

## Kiểm tra ẩn

- App ghi nhận "Show Actions" được bấm trên hàng 1.
