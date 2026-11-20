# C4-04 — Thêm một rule có operator và nhiều giá trị

Mỗi grid widget có một **Advanced Filter** (bộ lọc nâng cao), mở bằng nút phễu trên header. Bộ lọc gồm nhiều **rule**, mỗi rule là một bộ `property` + `operator` + `value`. Các rule nối với nhau bằng **AND**.

Điều quan trọng: bộ lọc được **lưu trên server và dùng chung**. Mọi người mở dashboard này đều thấy cùng một bộ lọc. Grid "Sales Order Items" có sẵn rule `Material Number Contains 1020` do **đội khác** đặt. Spec của bạn chỉ được **thêm** rule, không được xoá rule của người khác. Thêm rồi thì cuối test phải gỡ ra.

## Helper (`@utils/grid`)

| Helper | Làm gì |
|---|---|
| [C] `openAdvancedFilter(page, grid)` | Bấm nút phễu, chờ dialog "Advanced Filter" mở (có retry) |
| [C] `addFilterRule(page, property, { operator, value })` | "Add Rule", gõ tên property **từng phím** (typeahead chỉ mở khi có sự kiện phím), chọn operator, rồi điền giá trị |
| [C] `saveAdvancedFilter(page)` | Kiểm tra **Save đang enabled** rồi mới bấm, sau đó chờ dialog đóng |

```ts
await openAdvancedFilter(page, grid);
await addFilterRule(page, 'Plant', { operator: 'Is not', value: ['A301', 'B200'] });
await saveAdvancedFilter(page);
```

- `value` là **mảng** khi property có danh sách lựa chọn cố định (checkbox). Nhiều giá trị nghĩa là **OR** trong cùng một rule. Ví dụ `Is not [A301, B200]` nghĩa là "không phải A301 **và** không phải B200".
- Property dạng chữ tự do (như `Material Number`) chỉ nhận **một** giá trị. Truyền mảng hai phần tử thì helper báo lỗi.
- Nếu không truyền `operator`, rule dùng operator mặc định của property (`Is` cho danh sách, `Contains` cho chữ).

## Đề bài

1. Điền TODO: thêm **một** rule `Plant` / `Is not` / `A301`, `B200`. Không xoá rule có sẵn.
2. Sau khi lưu, grid phải còn **8** hàng (trước đó là 20).
3. Khối `finally` đã viết sẵn: gỡ rule Plant ra, trả bộ lọc về như cũ.

## Kiểm tra ẩn

- Bộ lọc đã lưu gồm **cả** rule chung lẫn rule Plant mới.
- Cuối test, bộ lọc trên server trở lại đúng như ban đầu.
