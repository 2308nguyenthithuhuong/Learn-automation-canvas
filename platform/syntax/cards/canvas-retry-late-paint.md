---
id: canvas-retry-late-paint
title: Thử lại cú bấm vì canvas vẽ muộn — toPass quanh "bấm + kiểm tra"
cat: C
summary: Canvas đã "visible" trước khi vẽ hàng, và grid tự vẽ lại làm mất menu; cách chắc chắn là đặt cả cú bấm lẫn kiểm tra vào một khối thử lại toPass.
related: pw-to-pass, canvas-verify-dom, canvas-coordinates, kit-open-grid-row, kit-open-row-context-actions, kit-wait-for-grid-body, pw-auto-waiting
---

## Là gì

Một grid canvas tải theo ba giai đoạn:

1. **Skeleton**: sọc xám giữ chỗ (`.data-table__skeleton`).
2. **Canvas đã có trên trang nhưng còn trống**. Với Playwright nó đã `visible`.
3. **Canvas đã vẽ các hàng**. Không có tín hiệu DOM nào báo "vẽ xong".

Nếu bạn chờ `toBeVisible()` rồi double-click ngay, cú bấm rơi vào giai đoạn 2: app coi là bấm vào chỗ trống và **không tự mở lại**. Chờ thêm cũng vô ích, vì cú bấm đã mất.

Bẫy thứ hai: grid "sống" nhận dữ liệu mới liên tục (ví dụ mỗi giây) và mỗi lần **vẽ lại thì đóng context menu** đang mở. Chuột phải ở lần vẽ này, bấm "Show Actions" ở lần vẽ sau → link đã biến mất.

Cách chữa chung: **làm lại cả thao tác**, không chỉ chờ lâu hơn. Đặt "bấm + kiểm tra tác dụng" vào [`expect(async () => {…}).toPass()`](#/syntax/pw-to-pass): kiểm tra fail → cả khối chạy lại, tức là bấm lại.

## Cú pháp

```ts
await expect(async () => {
  const box = await canvas.boundingBox();                 // đo lại mỗi lần thử
  if (!box) throw new Error('the grid canvas has no bounding box');
  await page.mouse.dblclick(box.x + 120, box.y + 15 + row * 25);
  await expect(subject, 'the details panel never named a row')
    .toHaveText(/^(?!please select|loading)./i, { timeout: 3_000 });   // NGẮN: mỗi lần thử
}).toPass({ timeout: 30_000 });                                         // DÀI: tổng mọi lần thử
```

## Ví dụ

Context menu bị đóng bởi lần vẽ lại: bấm link **trong cùng** khối thử lại.

```ts
await expect(async () => {
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the grid canvas has no bounding box');
  await page.mouse.click(box.x + 120, box.y + 15 + row * 25, { button: 'right' });
  const showActions = page.getByRole('link', { name: 'Show Actions' });
  await expect(showActions, `right-click never opened the context menu on row ${row}`).toBeVisible({ timeout: 3_000 });
  await showActions.click({ timeout: 3_000 });      // short: if the menu vanished, retry the whole thing
  await expect(page.locator('.action-menu'), 'the action menu did not open').toBeVisible({ timeout: 3_000 });
}).toPass({ timeout: 30_000 });
```

Đó chính là bên trong [`openGridRow`](#/syntax/kit-open-grid-row) và [`openRowContextActions`](#/syntax/kit-open-row-context-actions). Trong spec, dùng helper.

Mô phỏng vì sao "thử lại" thắng "chờ lâu hơn":

```ts try
// The canvas paints its rows at t = 1500 ms. A click before that is lost for good.
const paintedAt = 1500;
const clickLands = (t: number) => t >= paintedAt;

// Strategy A: click once at t = 300 ms, then wait 10 s for the panel.
console.log('click once :', clickLands(300) ? 'opened' : 'never opens (the click was lost)');

// Strategy B: click + check every 700 ms until it works.
let t = 300;
while (!clickLands(t)) t += 700;
console.log('retry block: opened at t =', t, 'ms');
```

## Lỗi hay gặp

- **Chỉ tăng timeout của assertion** sau một cú bấm duy nhất → vẫn fail, vì cú bấm đã mất.
- **Timeout bên trong dài bằng timeout ngoài** (`toHaveText(..., { timeout: 30_000 })` trong `toPass({ timeout: 30_000 })`) → chỉ có **một** lần thử. Bên trong phải ngắn (2–3 s).
- **Quên `timeout` của `toPass`**: mặc định là 0 = không giới hạn; test chạy tới hết thời gian của cả test với thông báo khó hiểu.
- **Đo `boundingBox()` ngoài khối**: nếu bố cục đổi giữa các lần thử, mọi lần thử bấm cùng một điểm sai. Đo trong khối.
- **Retry cả grid rỗng**: grid "No results were found" không bao giờ mở được hàng. Kiểm tra trước ([`waitForGridBody`](#/syntax/kit-wait-for-grid-body)) và ném lỗi rõ ràng "the grid is empty".
- **Thử lại hành động có tác dụng phụ không lặp lại được** (submit một form): `toPass` chỉ dành cho thao tác lặp lại vô hại như mở hàng, mở menu.
