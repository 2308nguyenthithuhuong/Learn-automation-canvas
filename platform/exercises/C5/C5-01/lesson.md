# C5-01 — Mở row action bằng id, không bằng nhãn

**Row action** là thao tác nghiệp vụ trên **một** hàng: đánh dấu ưu tiên, thêm comment, đổi ngày giao... Trên Ops app có hai lối vào: chuột phải hàng → "Show Actions", hoặc nút **Actions** trên details panel. Cả hai đều mở **action menu**. Trong menu:

- action được phép là một nút có **id** `Action_<id>`, ví dụ `#Action_mark_prioritized`;
- action bị chặn với role hiện tại chỉ là chữ có ổ khoá (`.action-select__locked`), **không** có id;
- không có action nào thì menu hiện tiêu đề "No available actions".

Chọn action menu nghĩa là mở **action dialog**: một form, bấm Submit, xác nhận, rồi chờ toast.

## Vì sao chọn theo id?

Nhãn (label) là câu chữ cho người đọc. Nó đổi theo bản dịch, theo đợt sửa chính tả, theo cách viết hoa. Test case ghi "Mark as **P**rioritized" nhưng app hiện "Mark as **p**rioritized". Id thì là **hợp đồng** giữa app và code, rất ít khi đổi.

## [C] `openRowActionViaContextMenu(page, grid, action, row = 0)` (`@utils/grid`)

1. `openRowContextActions(page, grid, row)` (C2): chuột phải hàng, rồi "Show Actions" (có retry).
2. Bấm `action` (một CSS selector, ví dụ `'#Action_mark_prioritized'`) **trong** action menu.
3. Chờ dialog hiện, rồi chờ **form** tải xong (bài C5-03/04 sẽ nói vì sao).

```ts
await openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized');
expect(await actionFormLabels(page)).toEqual(['Reason', 'Comment']);
```

[C] `actionDialog(page)` là locator của dialog đang mở. [C] `actionFormLabels(page)` trả về nhãn các trường theo thứ tự, đã bỏ dấu `*` của trường bắt buộc.

## Đề bài

Spec đã thu hẹp grid tới `SO-10002` (và trả lại trong `finally`).

1. Chạy thử: bước tìm nút theo nhãn "Mark as Prioritized" fail. Vì sao?
2. Thay ba dòng mở action bằng **một** lời gọi `openRowActionViaContextMenu(page, grid, '#Action_mark_prioritized')`.
3. Giữ hai assertion: dialog đang mở, form có `['Reason', 'Comment']`.

## Kiểm tra ẩn

- Dialog "mark_prioritized" của `SO-10002` đã mở, qua chuột phải trên đúng hàng đó.
- Không tìm action theo nhãn. Bộ lọc chung như ban đầu.
