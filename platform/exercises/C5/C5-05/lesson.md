# C5-05 — Điền form của action: dropdown, chữ, ngày, checkbox

Form của mỗi action do **server** định nghĩa: danh sách trường, mỗi trường có **nhãn**, **kiểu** và có bắt buộc hay không (dấu `*`). Mỗi trường nằm trong `.action-field[data-label="<nhãn>"]`. Các helper điền form tìm trường **theo nhãn**, giống cách người viết test case mô tả: "chọn Reason = Customer request".

## Helper (`@utils/grid`)

| Kiểu trường | Helper | Ghi chú |
|---|---|---|
| chữ (text) | [C] `fillActionFormField(page, 'Comment', 'text')` | `fill` vào ô input |
| ngày (date) | [C] `fillActionFormField(page, 'New Requested Date', '2030-01-31')` | Ô chữ có placeholder `YYYY-MM-DD`, không phải date picker |
| dropdown | [C] `chooseActionFormValue(page, 'Reason', 'Customer request')` | Mở dropdown, bấm đúng lựa chọn, **kiểm tra** nút đã hiện lựa chọn đó |
| checkbox | [C] `tickActionFormCheckbox(page, 'Visible to customer')` | `check()` (B3: gọi hai lần vẫn là đã tick, không bị đảo ngược) |
| (đọc) | [C] `actionFormOptions(page, 'Reason')` | Mở dropdown, đọc các lựa chọn, rồi đóng lại |

```ts
await fillActionFormField(page, 'New Requested Date', inDays(90));
await chooseActionFormValue(page, 'Reason', 'Customer request');
```

## Ngày: đừng hard-code

`'2026-03-01'` là ngày tương lai **hôm nay**, và sẽ thành quá khứ vào một ngày nào đó. Khi đó server từ chối ("cannot be in the past") và test tự dưng đỏ. Hãy tính từ hôm nay:

```ts
function inDays(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);   // YYYY-MM-DD
}
```

(Hàm này có sẵn trong spec.)

## Đề bài

Spec có hai test. Hàm `submitAndWait` (Submit → Yes → chờ toast) đã có sẵn.

1. Test 1 (Change requested date): kiểm tra các lựa chọn của Reason là `['Customer request', 'Supply delay']`. Điền ngày cách hôm nay 90 ngày. Chọn Reason `Customer request`.
2. Test 2 (Add comment): điền Comment `Customer informed by phone` và tick `Visible to customer`.

Nếu thiếu trường bắt buộc, server từ chối ngay khi Submit, nên hộp "Are you sure?" không hiện. Đọc lỗi của bạn để thấy điều đó.

## Kiểm tra ẩn

- Cả hai test đều chạy.
- Server chạy đúng hai action, với đúng các giá trị đã điền.
- Không hard-code ngày.
