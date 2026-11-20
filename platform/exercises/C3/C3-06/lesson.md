# C3-06 — `panelWhen`: mở lại hàng cho tới khi panel sẵn sàng

Ở C3-05 bạn đã tự viết khối "mở lại hàng → đọc → chưa đúng thì thử lại". Mẫu này lặp lại trong rất nhiều spec, nên framework gói nó thành một helper.

## [C] `panelWhen(page, grid, ready, what, timeout = 60_000)`

```ts
export async function panelWhen(page, grid, ready, what, timeout = 60_000) {
  let values = {};
  await expect(async () => {
    await openFirstRow(page, grid);                 // mở lại: panel tải lại từ backend
    values = await rowDetailValues(page);           // đọc CẢ panel trong một lượt
    if (!ready(values)) throw new Error(`${what} — the panel shows ${JSON.stringify(values)}`);
  }).toPass({ timeout: patience(timeout), intervals: [2_000] });
  return values;                                    // đúng lần đọc đã thoả ready
}
```

- `ready` là một [A] **predicate**: hàm nhận object `values` và trả `true` khi panel đã ở trạng thái bạn chờ.
- `what` là câu mô tả *chưa đạt được gì*, và sẽ thành thông điệp lỗi nếu hết giờ, kèm nội dung panel lúc đó. Viết nó như một nguyên nhân: `'SO-10001 does not show the new requested date yet'`.
- Helper trả về **chính lần đọc** đã thoả `ready`, nên bạn đọc các trường khác từ đó mà không phải mở lại.
- Nó mở **hàng đầu tiên** của grid. Trong spec thật, grid thường đã được lọc để chỉ còn đúng đơn cần xem (C4).

```ts
const values = await panelWhen(page, grid, (v) => v['Active Stage'] === 'In Transit', 'SO-10001 is not in transit yet', 30_000);
expect(values['Linked Purchase Order']).not.toBe('');
```

## Đề bài

Spec đổi **ngày giao yêu cầu** (`Requested Date`) của SO-10001 sang một ngày cách hôm nay 90 ngày, bằng API. Backend xử lý mất vài giây. File mẫu chỉ đọc panel một lần nên thấy ngày cũ.

1. Dùng `panelWhen` chờ tới khi `Requested Date` bằng ngày mới (timeout 30 giây).
2. Từ object trả về, in ra `SO-10001 is now due <Requested Date>`, và kiểm tra `Sales Order Number` vẫn là `SO-10001`.

## Kiểm tra ẩn

- Backend đổi ngày đúng một lần; SO-10001 được mở lại.
- Log có `SO-10001 is now due YYYY-MM-DD`; không dùng `expect.poll` hay `waitForTimeout`.
