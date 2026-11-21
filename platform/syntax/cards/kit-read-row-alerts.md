---
id: kit-read-row-alerts
title: readRowAlerts(page) — mọi cảnh báo trên tab Alerts, dạng dữ liệu
cat: C
summary: Chờ tab Alerts vẽ xong (có thẻ cảnh báo hoặc trạng thái rỗng .noAlerts), rồi trả về mảng { code, description, severity } — mảng rỗng khi hàng không có cảnh báo.
related: kit-open-details-tab, kit-expect-alert, kit-state-when, kit-details-panel, pw-locator-or, pw-evaluate, ts-interface, array-map
---

## Là gì

Tab **Alerts** của details panel liệt kê các **cảnh báo** (alert) của một đơn hàng, mỗi cái một thẻ `.alert-area__alert-card` với mã (`DUE-SOON`), mô tả và mức độ (`Medium`). Hàng không có cảnh báo hiện một khối rỗng `.noAlerts`.

**`readRowAlerts(page)`** biến các thẻ đó thành **dữ liệu**:

```ts
interface RowAlert { code: string; description: string; severity: string }
```

để bạn assert bằng `toEqual`, tìm bằng `find`, hay đưa vào [expectAlert / has](#/syntax/kit-expect-alert).

Nó **không** chuyển tab: panel phải đang ở Alerts ([openDetailsTab](#/syntax/kit-open-details-tab)).

## Cú pháp

```ts
import { readRowAlerts, type RowAlert } from '@utils/grid';

readRowAlerts(page: Page): Promise<RowAlert[]>

await openDetailsTab(page, 'Alerts');
const alerts = await readRowAlerts(page);     // [] when the order has none
```

## Bên trong — từng bước

1. `panel = detailsPanel(page)`.
2. `expect(panel.locator('.alert-area__alert-card, .noAlerts').first(), 'the Alerts tab painted nothing').toBeVisible({ timeout: 15_000 })` — chờ **một trong hai**: có thẻ, hoặc có trạng thái rỗng. (Dấu phẩy trong CSS = "hoặc", giống [or](#/syntax/pw-locator-or).)
3. `panel.evaluate(root => …)` ([evaluate](#/syntax/pw-evaluate)) — trong trình duyệt, với mỗi thẻ đọc `textContent` của `.alert-area__alert-card__alert-information--title`, `--description`, `--severity--title`, `trim()`.
4. Trả mảng (rỗng khi chỉ có `.noAlerts`).

Bước 2 là quan trọng nhất: nếu chỉ đọc ngay, một tab **chưa vẽ xong** cũng trả `[]` — trông y hệt "không có cảnh báo".

## Ví dụ

```ts
await openGridRow(page, grid, 3);
await openDetailsTab(page, 'Alerts');
expect(await readRowAlerts(page), 'SO-10004 alerts').toEqual([
  { code: 'DUE-SOON', description: 'Requested delivery date is less than one month away', severity: 'Medium' },
  { code: 'PRIORITIZED', description: 'The order is prioritized', severity: 'Info' },
]);

await openGridRow(page, grid, 4);
await expect(detailsPanelSubject(page)).toHaveText('SO-10005');   // make sure the panel moved on
expect(await readRowAlerts(page), 'a delivered order carries no alert').toEqual([]);
```

Chỉ lấy các mã:

```ts
const codes = (await readRowAlerts(page)).map((a) => a.code);
expect(codes, 'SO-10004 should be due soon').toContain('DUE-SOON');
```

## Bẫy nó chặn giúp bạn

- **"Chưa vẽ" trông như "không có cảnh báo"**: chờ thẻ hoặc trạng thái rỗng trước khi đọc.
- **Thẻ có cấu trúc lồng nhau**: một lần `evaluate` đọc đủ ba phần của mọi thẻ, không cần ba locator cho từng thẻ.

## Lỗi hay gặp

- **Quên chuyển sang tab Alerts** → chờ 15 s rồi "the Alerts tab painted nothing". Gọi `openDetailsTab(page, 'Alerts')` trước.
- **Đọc ngay sau khi mở hàng khác mà không kiểm tra tiêu đề panel**: có thể đọc trúng cảnh báo của hàng **cũ** (thân panel tải sau tiêu đề). `await expect(detailsPanelSubject(page)).toHaveText(key)` trước.
- **Dùng `[]` để chứng minh một cảnh báo đã biến mất**: một lần đọc rỗng chỉ chứng minh "lúc này". Cảnh báo có thể chưa kịp xuất hiện. Xem [expectNoAlert](#/syntax/kit-expect-alert) và [holdsFor](#/syntax/kit-holds-for).
- **Đọc trường sau đó mà không quay lại Details**: panel vẫn ở Alerts; `rowDetailValue` không thấy trường nào.
- **`toEqual` với thứ tự khác**: `toEqual` so cả thứ tự phần tử. Nếu thứ tự không quan trọng, so các mã đã sắp xếp hoặc dùng `expect.arrayContaining`.
