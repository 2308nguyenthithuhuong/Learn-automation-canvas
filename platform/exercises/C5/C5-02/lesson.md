# C5-02 — openRowAction: lối vào thứ hai qua nút Actions của panel

Lối vào thứ hai của action menu là nút **Actions** trên details panel. Nút này chỉ có khi panel đang mở một hàng. Lối này hợp khi bạn **đã** mở hàng để đọc dữ liệu: mở hàng, đọc mã đơn, rồi chạy action trên chính hàng đó.

## [C] `openRowAction(page, grid, { action, keyField })` (`@utils/grid`)

1. `openFirstRow(page, grid)`: mở hàng đầu.
2. `rowDetailValue(page, keyField)`: đọc **khoá** của hàng, ví dụ `Sales Order Number`.
3. Bấm nút **Actions** trên panel, rồi bấm `action` (id, như ở C5-01) trong menu.
4. Chờ form tải xong, rồi **trả về khoá** đã đọc.

```ts
const key = await openRowAction(page, grid, { action: '#Action_add_comment', keyField: 'Sales Order Number' });
// key === mã của đơn mà dialog đang thao tác
```

Giá trị trả về có ích khi grid được lọc theo **điều kiện** (không theo mã). Bạn chỉ biết đơn nào được mở **sau khi** mở nó, và các bước sau (toast, trạng thái) cần chính mã đó.

So sánh hai lối:

| | `openRowActionViaContextMenu` | `openRowAction` |
|---|---|---|
| Lối vào | Chuột phải → Show Actions | Mở hàng → nút Actions của panel |
| Hàng | tham số `row` (mặc định 0) | luôn là hàng đầu |
| Trả về | không | khoá của hàng |

## Đề bài

1. Thay TODO bằng **một** lời gọi `openRowAction` với action `#Action_add_comment` và `keyField: 'Sales Order Number'`. Gán kết quả cho `key`.
2. Các assertion đã có: `key` có dạng `SO-xxxxx`, panel cùng tên với `key`, dialog tên "Add comment" có 2 trường.

## Kiểm tra ẩn

- Panel đã mở hàng đầu (`SO-10001`), action menu được mở **qua nút Actions** chứ không qua chuột phải.
- Dialog Add comment của `SO-10001` đã mở.
- Không hard-code mã đơn.
