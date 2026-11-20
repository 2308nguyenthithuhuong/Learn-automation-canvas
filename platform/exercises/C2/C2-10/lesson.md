# C2-10 — Tự viết `openGridRow`

Bạn đã có đủ các mảnh ghép:

| Mảnh | Bài |
|---|---|
| Toạ độ `box.x + 120, box.y + 15 + row * 25` | C2-03 |
| Không click vào tâm canvas | C2-02 |
| Xác minh qua tiêu đề details panel | C2-04 |
| Retry vì canvas vẽ trễ | C2-05 |
| Chờ grid ổn định: đã vẽ / rỗng / không có | C2-06 |

Giờ ghép chúng thành **một helper dùng lại được**. Đây chính là hình dạng của helper mở hàng trong framework thật: spec chỉ cần một dòng `await openGridRow(page, grid, 3)`.

## Hình dạng gợi ý

```ts
async function openGridRow(page: Page, scope: Locator, row = 0): Promise<void> {
  const canvas = scope.locator('canvas').first();
  await expect(async () => {
    // 1. the grid must have painted (no skeleton, a canvas)
    // 2. read the bounding box (fail clearly when it is null)
    // 3. double-click the row
    // 4. expect.poll the panel header until it names a row: /^(?!please select|loading)./i  (short timeout)
  }).toPass({ timeout: 20_000 });
}
```

Chú ý: helper chỉ đảm bảo **có một hàng được mở**. Test phải tự kiểm tra **đúng hàng** bằng mã đơn.

## Đề bài

1. Viết `openGridRow` trong file.
2. Dùng nó mở **hàng 3** và kiểm tra `SO-10004`, rồi mở **hàng 0** và kiểm tra `SO-10001`.

Grid của bài này vẽ chậm: có skeleton khoảng 0,9 giây, rồi canvas trống khoảng 1,8 giây.

## Kiểm tra ẩn

- Hàng 3 và hàng 0 đều đã được mở.
