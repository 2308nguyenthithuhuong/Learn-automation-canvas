---
id: canvas-details-panel-only-dom
title: Details panel — nơi duy nhất giá trị của một hàng canvas là DOM thật
cat: C
summary: Muốn đọc giá trị của một hàng canvas, mở hàng để details panel hiện ra rồi đọc các cặp nhãn/giá trị HTML của panel; panel không tự làm mới nên phải mở lại hàng mỗi lần đọc.
related: kit-details-panel, kit-row-detail-value, kit-open-details-tab, kit-panel-when, canvas-feed-projection, canvas-verify-dom, pw-text-content
---

## Là gì

Ô dữ liệu trên canvas là pixel, không đọc được thành chữ. Nhưng khi bạn **double-click** một hàng, app mở **details panel** (bảng chi tiết) bên cạnh grid, và panel này là **HTML thật**: mỗi trường là một dòng `<tr>` với nhãn trong `<th>` và giá trị trong `<td>`. Đó là nơi duy nhất trên màn hình bạn đọc được giá trị của một hàng bằng locator.

Cấu trúc panel của app luyện tập:

| Phần | Selector | Ghi chú |
|---|---|---|
| Tiêu đề | `.details-panel__header > span` | `Please select a row`, rồi mã hàng |
| Tab | `span.detail-tabs-area__tabs--title` | Details / Alerts / Comments, tab đang mở có class `selected` |
| Nhóm trường | `.panel.card` + `.accordion-toggle[aria-expanded]` | "Supply" và "Prioritization" **đóng sẵn** (`display:none`) |
| Một trường | `tr` → `th` (nhãn) + `td` (giá trị) | |
| Cảnh báo | `.alert-area__alert-card` | trên tab Alerts; rỗng thì `.noAlerts` |

Ba tính chất quan trọng:

1. Thân panel tải **sau** tiêu đề (khoảng 0,5 s).
2. Panel **không bao giờ tự làm mới**: dữ liệu đổi trên server, panel vẫn hiện giá trị cũ. Muốn đọc giá trị mới, **mở lại hàng**.
3. Panel chỉ chứa những trường app chọn hiện; một thuộc tính có trong dữ liệu chưa chắc có trên panel.

## Cú pháp

```ts
// Read every field in ONE pass, hidden (collapsed) sections included
const values = await page.locator('.details-panel tr').evaluateAll((rows) =>
  Object.fromEntries(rows.map((r) => [
    (r.querySelector('th')?.textContent ?? '').trim(),
    (r.querySelector('td')?.textContent ?? '').trim(),
  ])),
);
values['Active Stage'];   // 'Order Confirmed'
```

Trong spec, dùng helper: [`rowDetailValue(page, label)`](#/syntax/kit-row-detail-value), [`rowDetailValues(page)`](#/syntax/kit-row-detail-value), [`openDetailsTab`](#/syntax/kit-open-details-tab), [`panelWhen`](#/syntax/kit-panel-when).

## Ví dụ

```ts
await openGridRow(page, grid, 0);
await expect(detailsPanelSubject(page)).toHaveText('SO-10001');
expect(await rowDetailValue(page, 'Active Stage'), 'SO-10001 should still be Pending Confirmation').toBe('Pending Confirmation');
```

Vì sao `evaluateAll` đọc được cả trường bị ẩn, còn `innerText` thì không: `textContent` trả chữ của mọi nút, kể cả nút `display:none`; `innerText` chỉ trả chữ **đang hiển thị**. Mô phỏng:

```ts try
const rows = [
  { label: 'Active Stage', value: 'Order Confirmed', hidden: false },
  { label: 'Linked Purchase Order', value: 'PO-20003', hidden: true },   // in the collapsed "Supply" section
];
const byTextContent = Object.fromEntries(rows.map((r) => [r.label, r.value]));
const byInnerText = Object.fromEntries(rows.filter((r) => !r.hidden).map((r) => [r.label, r.value]));
console.log('textContent:', byTextContent);
console.log('innerText  :', byInnerText);   // the collapsed field is missing
```

## Lỗi hay gặp

- **Tìm giá trị trên canvas** bằng `getByText` → không bao giờ thấy.
- **Đọc panel một lần rồi chờ nó đổi** → nó không đổi. Mở lại hàng trong một vòng thử lại ([`panelWhen`](#/syntax/kit-panel-when)).
- **Dùng `innerText` / `toHaveText` cho trường trong nhóm đang đóng** → rỗng hoặc "không hiển thị". Đọc bằng `textContent`, hoặc mở nhóm trước (cho ảnh chụp).
- **Đọc khi panel đang ở tab Alerts** → không có trường nào của tab Details. Mở lại tab Details.
- **Đọc ngay khi tiêu đề vừa đổi** → thân panel chưa tải, `tr` chưa có. Chờ `tr` đầu tiên `toBeAttached()`.
- **Nghĩ rằng panel hiện mọi thuộc tính** → một số chỉ có trong feed ([canvas-feed-projection](#/syntax/canvas-feed-projection)).
