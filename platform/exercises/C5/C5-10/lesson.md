# C5-10 — Action theo role: rowActionIds, blockedRowActionLabels và switchRole

Cùng một đơn, nhưng mỗi **role** (vai trò) được làm những việc khác nhau. Action menu cho thấy điều đó theo hai cách:

- action **được phép**: nút có id `Action_<id>`;
- action **có áp dụng cho đơn này nhưng role không được chạy**: chữ có ổ khoá `🔒` (`.action-select__locked`), không có id.

Action không áp dụng cho đơn (ví dụ "Remove prioritization" trên đơn chưa ưu tiên) thì không hiện ở đâu cả.

## Helper

| Helper | Làm gì |
|---|---|
| [C] `rowActionIds(page, grid)` (`@utils/grid`) | Chuột phải hàng 0 → Show Actions, đọc **id** các action được phép, đóng menu |
| [C] `blockedRowActionLabels(page, grid)` (`@utils/grid`) | Như trên nhưng đọc **nhãn** các action bị khoá (đã bỏ `🔒`) |
| [C] `switchRole(page, role)` (`@utils/role`, C1) | Đổi role và chờ **token mới**, app khởi động lại, picker đúng role. Trả về role cũ |

```ts
await switchRole(page, Role.ReadOnly);
const grid = await openDashboardGrid(page, 'keep', 'Sales Orders');   // mở lại: trang đã được vẽ lại
expect(await rowActionIds(page, grid)).toEqual([]);
```

## Ma trận quyền là dữ liệu

Thay vì viết ba test gần giống nhau, hãy viết **ma trận** (role → kỳ vọng) thành một object rồi lặp qua nó. `Record<Role, …>` (A5) bắt bạn khai báo đủ **mọi** role của enum: quên một role là TypeScript báo lỗi ngay.

Đổi role là đổi **trạng thái phiên**. Test tiếp theo (hoặc người dùng tiếp theo của tài khoản test) cần thấy role mặc định, nên phải trả về `Role.Super` trong `finally`.

## Đề bài

Ma trận `EXPECTED` và vòng lặp đã có. Mỗi vòng in một dòng như `Planner Role: Action_mark_prioritized,Action_add_comment | locked: Change requested date`.

1. TODO 1: đầu mỗi bước, `switchRole(page, role)`.
2. TODO 2: bọc vòng lặp trong `try/finally`, và trong `finally` gọi `switchRole(page, Role.Super)` (bọc `restoreQuietly`).

## Kiểm tra ẩn

- Mỗi role in ra đúng danh sách action được phép và bị khoá theo ma trận quyền của app.
- Action menu của `SO-10001` được mở cho mọi role.
