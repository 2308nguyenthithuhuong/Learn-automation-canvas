# C4-10 — addGridColumn / removeGridColumn: thêm hai lần không được nhân đôi

Các **cột** của grid cũng là trạng thái **dùng chung** lưu trên server, giống bộ lọc. Cột còn quyết định dữ liệu: feed chỉ gửi các attribute đang là cột (`$select`). Muốn đọc một attribute không có trong layout (ví dụ `is_prioritized`) thì phải **thêm cột** trước. Thêm rồi thì cuối test phải gỡ.

Hộp **Column options** (menu `⋯` → "Column options") có một đặc điểm: nó **cho thêm trùng**. Thêm "Is Prioritized" hai lần thì có hai cột "Is Prioritized", và không có lỗi nào. Một helper "thêm cột" gọi hai lần (ví dụ setup gọi, rồi một bước sau lại gọi) sẽ làm layout chung bị nhân đôi.

## Helper (`@utils/grid`)

| Helper | Làm gì |
|---|---|
| [C] `addGridColumn(page, grid, property)` | Mở Column options. Nếu cột **đã có** thì đóng lại, không làm gì. Nếu chưa: "Add column", gõ tên từng phím, chọn trong typeahead, Apply, rồi chờ header vẽ cột mới |
| [C] `removeGridColumn(page, grid, property)` | Gỡ **mọi** cột tên đó (kể cả bản trùng), rồi Apply. Không có cột đó thì không làm gì |
| [C] `gridColumnNames(grid)` | Tên các cột đang **hiện** trên header (header chỉ hiện 5 cột đầu) |

Tính chất "gọi hai lần cũng như gọi một lần" gọi là **idempotent**. Helper thêm trạng thái dùng chung nên có tính chất này.

```ts
try {
  await addGridColumn(page, grid, 'Is Prioritized');
  await addGridColumn(page, grid, 'Is Prioritized');   // không làm gì
} finally {
  await restoreQuietly(() => removeGridColumn(page, grid, 'Is Prioritized'), 'the Is Prioritized column');
}
```

## Đề bài

Spec có một hàm tự viết là `addColumnEveryTime`, và hai bước cùng gọi nó.

1. Chạy thử: bước "the grid shows it once" fail. Đọc lỗi.
2. Thay cả hai lời gọi bằng `addGridColumn`. Hàm `addColumnEveryTime` có thể giữ hoặc xoá, miễn là không còn ai gọi nó.
3. Giữ `removeGridColumn` trong `finally`.

## Kiểm tra ẩn

- Layout có thêm "Is Prioritized" được lưu đúng **một** lần, và không có lúc nào chứa hai cột đó.
- Cuối test, layout cột chung như ban đầu.
