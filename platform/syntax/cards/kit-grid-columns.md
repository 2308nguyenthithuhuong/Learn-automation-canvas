---
id: kit-grid-columns
title: addGridColumn / removeGridColumn / gridColumnNames — đổi cột của grid (trạng thái dùng chung)
cat: C
summary: Thêm hoặc bỏ một cột qua hộp "Column options" và đọc tên các cột từ header DOM; layout cột được lưu trên server và dùng chung, nên luôn trả lại trong finally.
related: canvas-feed-projection, kit-capture-feed-rows, conv-cleanup-finally, kit-restore-quietly, kit-wait-for-grid-body, pw-press-sequentially, try-catch-finally, ts-generics
---

## Là gì

Grid của Ops app chỉ nhận qua feed **những thuộc tính là cột** (`$select`). Muốn đọc `Customer` từ feed mà grid không có cột Customer → phải **thêm cột** trước. Hộp **Column options** (menu `⋯` của widget) cho phép thêm/bỏ cột.

Điều quan trọng: layout cột được **lưu trên server** và **dùng chung** cho mọi người dùng, mọi test. Thêm một cột mà không bỏ đi = để lại rác cho test sau. Vì vậy mỗi `addGridColumn` phải có một `removeGridColumn` trong `finally`.

## Cú pháp

```ts
import { addGridColumn, removeGridColumn, gridColumnNames } from '@utils/grid';

await addGridColumn(page, grid, 'Customer');      // no-op if the column is already there
await removeGridColumn(page, grid, 'Customer');   // no-op if it is not there
const names: string[] = await gridColumnNames(grid);   // ['Sales Order Number', 'Active Stage', ...]
```

## Bên trong — từng bước

**`gridColumnNames(scope)`**: header là bảng HTML thật (chỉ thân là canvas) → `scope.locator('table.table-header th').allInnerTexts()`, cắt khoảng trắng.

**`addGridColumn(page, scope, property)`**:
1. Mở Column options: click `.widget-header__menu` → mục `.widget-menu .dropdown-item` có chữ "Column options" → chờ `modal-container.column-options` hiển thị.
2. Đọc tên các cột hiện có (`.column-row__name`). Đã có `property` → đóng hộp (`button.close`), xong (vì app **cho phép trùng cột**).
3. Click "Add column"; ô nhập `.column-row--new input`.
4. [`pressSequentially(property, { delay: 30 })`](#/syntax/pw-press-sequentially) — ô gợi ý (typeahead) chỉ lọc khi có **sự kiện phím thật**; `fill()` không kích hoạt nó.
5. Click đúng gợi ý có nhãn khớp **chính xác** (regex `^\s*…\s*$`).
6. Click "Apply", chờ hộp đóng (`toHaveCount(0)`).
7. Chờ header có đúng một `th` mang tên cột (15 s) — bằng chứng grid đã vẽ layout mới.

**`removeGridColumn(page, scope, property)`**:
1. Mở Column options; tìm nút `Remove column <property>` (`getByRole('button', { name, exact: true })`). Không có → đóng hộp, xong.
2. Bấm Remove **lặp lại** khi còn nút (nếu cột bị thêm trùng).
3. Apply, chờ hộp đóng, chờ header không còn cột đó, rồi [`waitForGridBody`](#/syntax/kit-wait-for-grid-body) — grid tải lại; gọi Column options lần nữa trên layout **cũ** sẽ đưa cột trở lại.

## Ví dụ — mẫu `withColumns` (tự viết)

Gói "thêm cột → làm việc → luôn bỏ cột" vào một hàm dùng lại được:

```ts
async function withColumns<T>(page: Page, grid: Locator, columns: string[], body: () => Promise<T>): Promise<T> {
  const added: string[] = [];
  try {
    for (const column of columns) {
      await addGridColumn(page, grid, column);
      added.push(column);                       // only what WAS added gets removed
    }
    return await body();
  } finally {
    for (const column of [...added].reverse()) {
      await restoreQuietly(async () => {
        await removeGridColumn(page, grid, column);
        await waitForGridBody(grid);            // next Column options must open on the NEW layout
      }, `the ${column} column`);
    }
  }
}

const row = await withColumns(page, grid, ['Customer', 'Is Prioritized'], async () => {
  // Apply re-opens the feed: rows arrive again, now with the new attributes.
  let found: FeedRow | undefined;
  await expect.poll(() => {
    found = feed.rows().find((r) => r.sales_order_number === 'SO-10004' && 'customer' in r);
    return !!found;
  }, { message: 'the feed never sent SO-10004 with the Customer column', timeout: 15_000 }).toBe(true);
  return found!;
});
```

## Bẫy nó chặn giúp bạn

- **Typeahead bỏ qua `fill()`**: dùng phím thật.
- **Cột trùng**: add là no-op khi đã có; remove xoá mọi bản trùng.
- **Layout cũ**: remove chờ grid tải lại xong, để lần mở Column options tiếp theo không ghi đè bằng layout cũ.
- **Không biết grid đã vẽ cột chưa**: add chờ `th` mới xuất hiện.

## Lỗi hay gặp

- **Không có `finally`** → test fail giữa chừng để lại cột trên grid dùng chung; test khác (và kiểm tra ẩn `ops.widgets.*.columns`) thấy layout lạ. Xem [dọn dẹp trong finally](#/syntax/conv-cleanup-finally).
- **Gỡ cột mà test chưa từng thêm** (cột vốn có sẵn) → bạn phá layout gốc. Chỉ gỡ những gì đã ghi vào `added`.
- **Đọc feed ngay sau Apply** → còn hàng của layout cũ. Chờ hàng có thuộc tính mới (`'customer' in r`).
- **Viết sai nhãn** (`'customer'` thay vì `'Customer'`) → typeahead không có gợi ý khớp chính xác, click chờ tới hết giờ.
