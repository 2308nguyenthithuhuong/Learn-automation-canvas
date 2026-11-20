# B3-05 — `pressSequentially()`: typeahead chỉ mở khi gõ phím

Màn **Filter** có widget "Sales Orders" với nút funnel mở hộp thoại **Advanced Filter**. Mỗi **rule** (điều kiện lọc) gồm ba phần: **property** (cột cần lọc) → **operator** (phép so sánh, mặc định "Contains") → **value**.

Ô chọn property là một **typeahead** (ô gõ-để-gợi-ý): bạn gõ vài chữ, một danh sách gợi ý hiện ra, bạn bấm vào một gợi ý. Typeahead này **chỉ mở danh sách khi có sự kiện phím** (`keyup`).

## Khái niệm

| | `fill(value)` | `pressSequentially(text)` |
|---|---|---|
| Cách làm | đặt cả giá trị một lần, phát sự kiện `input` | gõ **từng ký tự**: keydown → keypress → input → keyup cho mỗi phím |
| App nghe phím có thấy không? | **không** | có |
| Tốc độ | nhanh | chậm hơn (có thể thêm `{ delay: 50 }` ms giữa các phím) |

[B] Quy tắc thực tế: dùng `fill()` cho ô nhập bình thường; dùng `pressSequentially()` khi app **phản ứng theo từng phím** — typeahead, autocomplete, ô tìm kiếm "gõ tới đâu lọc tới đó".

```ts
const city = page.getByPlaceholder('City');
await city.pressSequentially('Han');                 // the suggestion list opens
await page.getByRole('option', { name: 'Hanoi' }).click();
```

## Đề bài

1. Mở funnel (nút "Advanced filter"), bấm **"Add Rule"** (đã viết sẵn).
2. Gõ `Material` vào ô property `.property-selector__typeahead input` bằng `pressSequentially`.
3. Bấm gợi ý **"Material Number"** (`.typeahead-single__options--item__label`).
4. Operator để mặc định "Contains". Điền value `1020` vào `.rule-entry__comparison input` (ô này là ô thường — `fill()` là đủ).
5. Bấm **Save** (đã viết sẵn).

## Kiểm tra ẩn

- Luật: có `pressSequentially(`; không dùng `waitForTimeout`.
- App ghi nhận bộ lọc được lưu với **đúng một** rule: `Material Number` · `Contains` · `1020`.
