# C3-04 — Tab Alerts: `openDetailsTab` và `readRowAlerts`

Details panel có ba **tab**: `Details`, `Alerts`, `Comments`. Tiêu đề tab là `span.detail-tabs-area__tabs--title`, và tab đang mở có thêm class `selected`.

Tab **Alerts** liệt kê các cảnh báo (alert) mà backend gắn cho đơn:

```html
<div class="alert-area__alert-card">
  <div class="alert-area__alert-card__alert-information--title">DUE-SOON</div>
  <div class="alert-area__alert-card__alert-information--description">Requested delivery date is less than one month away</div>
  <div class="alert-area__alert-card__alert-information--severity--title">Medium</div>
</div>
```

Đơn không có alert nào thì tab hiện `.noAlerts` ("No alerts").

## Helper [C]

- `openDetailsTab(page, name)`: bấm tab và chờ tới khi nó **thật sự** `selected`.
- `readRowAlerts(page)`: chờ tab vẽ xong (có card **hoặc** `.noAlerts`), rồi đọc mọi card thành mảng `RowAlert` gồm `{ code, description, severity }`. Tab rỗng thì trả về `[]`.

```ts
await openDetailsTab(page, 'Alerts');
const alerts = await readRowAlerts(page);
expect(alerts.map((a) => a.code)).toContain('DUE-SOON');
```

## Cái bẫy: panel nhớ tab

Tab đang mở là trạng thái của **panel**. Mở một hàng khác thì panel vẫn đứng ở tab Alerts. `rowDetailValue` đọc **tab đang mở**, mà tab Alerts không có dòng trường nào, nên nó chờ rồi fail. Trước khi đọc trường, hãy mở lại `Details`.

## Đề bài

1. Mở hàng 3 (SO-10004), mở tab Alerts, kiểm tra `readRowAlerts` **bằng đúng** hai alert, theo thứ tự:
   - `DUE-SOON` / `Requested delivery date is less than one month away` / `Medium`
   - `PRIORITIZED` / `The order is prioritized` / `Info`
2. Mở hàng 4 (SO-10005, đơn đã `Delivered`). Kiểm tra nó **không có** alert nào: `[]`.
3. Mở lại tab Details và kiểm tra `Active Stage` của SO-10005 là `Delivered`.

## Kiểm tra ẩn

- SO-10004 và SO-10005 đều được mở; có mở lại tab Details.
