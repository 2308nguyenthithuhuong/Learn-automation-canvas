# B4-03 — Trạng thái phần tử: class, enabled, checked, value, attached

Không phải lúc nào cũng kiểm tra **chữ**. Thường ta cần kiểm tra **trạng thái**: tab nào đang mở, nút có bấm được không, ô có giá trị gì. Mỗi trạng thái có một web-first assertion riêng (tất cả đều tự thử lại):

| [B] Assertion | Hỏi gì |
|---|---|
| `toHaveClass(/selected/)` | thuộc tính `class` có chứa `selected` không |
| `toBeEnabled()` / `toBeDisabled()` | nút, ô nhập có đang bấm/gõ được không |
| `toBeChecked()` | checkbox, radio có đang được tick không |
| `toHaveValue('PO-7781')` | giá trị **hiện tại** của ô nhập (không phải chữ hiển thị) |
| `toBeAttached()` | phần tử có **trong DOM** không, kể cả khi bị ẩn |

## Bẫy của `toHaveClass`

```ts
// class="detail-tabs-area__tabs--title selected"
await expect(tab).toHaveClass('selected');    // FAIL: chuỗi thường phải khớp TOÀN BỘ thuộc tính class
await expect(tab).toHaveClass(/selected/);    // pass: regex chỉ cần khớp một phần
```

(Bản Playwright mới còn có `toContainClass('selected')`, so từng class một. Bài này dùng regex.)

## Đề bài

Ở tab **Details**, dưới các section có một form nhỏ: checkbox **Reviewed**, ô **Customer reference** và nút **Submit**. Submit chỉ bấm được sau khi tick Reviewed.

1. Chạy starter. Đọc log của dòng `toHaveClass('selected')` (so sánh `Expected` với `Received`), rồi sửa bằng regex.
2. Khẳng định Submit đang **disabled**.
3. Tick Reviewed bằng `check()`, khẳng định nó **checked**, và Submit giờ đã **enabled**.
4. Khẳng định ô Customer reference có giá trị `PO-7781`.
5. Section **Logistics** đang thu gọn. Khẳng định hàng `Incoterms` vẫn **attached** bằng `page.locator('tr:has(th:text-is("Incoterms"))')`.
6. Bấm Submit, rồi khẳng định chữ `.details-review__result` là `Submitted`.

Gợi ý locator: `page.getByRole('checkbox', { name: 'Reviewed' })`, `page.getByRole('button', { name: 'Submit' })`, `page.getByRole('textbox', { name: 'Customer reference' })`.

## Kiểm tra ẩn

- Luật: có đủ `toHaveClass`, `toBeEnabled`, `toBeChecked`, `toHaveValue`, `toBeAttached`; không còn `toHaveClass('selected')`.
- App ghi nhận form được Submit **đúng một lần**, với Reviewed đã tick và reference `PO-7781`.
