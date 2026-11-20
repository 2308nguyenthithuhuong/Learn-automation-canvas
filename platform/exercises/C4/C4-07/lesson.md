# C4-07 — addGridFilterRules / removeGridFilterRules

Ở C4-06 bạn đã tự làm: đọc bộ lọc, thay bằng `[...cũ, mới]`, rồi trả lại `cũ`. Cách đó vẫn **ghi đè cả bộ lọc** hai lần. Nếu đúng lúc đó có người khác sửa bộ lọc thì bạn ghi đè mất thay đổi của họ. Framework có một cặp helper **chỉ đụng tới phần của mình**.

## Helper (`@utils/grid`)

| Helper | Làm gì |
|---|---|
| [C] `addGridFilterRules(page, grid, rules)` | Đọc bộ lọc. Rule nào có **property** chưa có thì thêm, rule cũ giữ nguyên. Trả về danh sách **property đã thực sự thêm** (`string[]`), có thể là `[]` |
| [C] `removeGridFilterRules(page, grid, properties)` | Mở bộ lọc, chỉ xoá các rule có property nằm trong danh sách, rồi lưu. Danh sách rỗng thì không làm gì |

```ts
let added: string[] = [];
try {
  added = await addGridFilterRules(page, grid, [{ property: 'Plant', value: ['A310'] }]);
  // ...
} finally {
  await restoreQuietly(() => removeGridFilterRules(page, grid, added), 'the rules this test added');
}
```

- `added` khai báo **ngoài** `try`, nên `finally` vẫn thấy nó. Nếu `addGridFilterRules` lỗi giữa chừng, `added` vẫn là `[]` và `finally` không gỡ nhầm gì.
- Helper so theo **property**: nếu bộ lọc đã có rule `Material Number`, rule `Material Number` bạn đưa vào bị bỏ qua và **không** nằm trong `added`.

## Đề bài

Danh sách `wanted` có 3 rule. `Material Number` đã có sẵn trong bộ lọc chung.

1. TODO 1: gọi `addGridFilterRules` và gán kết quả vào `added`. Phải đúng bằng `['Plant', 'Active Stage']`.
2. Grid phải còn **2** hàng (đơn Order Confirmed ở plant A310).
3. TODO 2: trong `finally`, gỡ **đúng** `added` bằng `removeGridFilterRules`, bọc trong `restoreQuietly`.

## Kiểm tra ẩn

- Bộ lọc đã lưu có rule chung và đúng hai rule mới, không có rule trùng.
- Cuối test, bộ lọc trên server như ban đầu.
