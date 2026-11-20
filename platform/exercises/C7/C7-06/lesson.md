# C7-06 — Sửa một spec vi phạm convention (bài debug)

Một spec **chạy xanh** chưa chắc đã được **merge**. Trong các bộ test doanh nghiệp thật, mỗi spec còn được review theo một danh sách quy ước (convention), thường có cả một công cụ "spec linter" tự kiểm tra. Lý do: spec được **đọc** nhiều hơn được viết — bởi người phân loại lỗi lúc 7 giờ sáng, bởi người sửa nó nửa năm sau.

## Danh sách quy ước của bài này

1. **Header** ở đầu file, trong một comment `/** … */`:
   ```ts
   /**
    * TC-9600 — <tên test case>
    * Rule: <quy tắc nghiệp vụ được kiểm tra>
    * Out of scope: <những gì KHÔNG kiểm tra ở đây>
    */
   ```
2. **`automatedOn('practice-test')`** — spec nói rõ nó chạy được ở môi trường nào.
3. **Mọi assertion có message nêu nguyên nhân**: `expect(value, 'the grid did not draw the Customer column')`. Với `expect.poll(fn, { message: '…' })`. Thông điệp tốt làm cho việc phân loại lỗi (C7-05) khả thi.
4. **Trạng thái dùng chung được trả lại trong `finally`**, bọc bằng `restoreQuietly` — kể cả khi test fail giữa chừng.
5. **Không chờ cứng**: không `waitForTimeout`. Chờ một điều kiện.
6. **Ngân sách**: `test.setTimeout(...)` ≥ tổng các `timeout:` bên trong + 30 s cho đăng nhập và dọn dẹp. Ở bài này hãy viết nó dưới dạng **tổng các số**, ví dụ `test.setTimeout(30_000 + 30_000)`, để công cụ kiểm tra cộng được.

## Đề bài

Spec trong editor (thêm cột *Customer* vào grid *Sales Order Items*, mở hàng đầu và đọc Customer trên panel) **đang pass**, nhưng vi phạm cả 6 quy ước. Sửa nó cho tới khi mọi kiểm tra pass. Đọc kỹ các test ẩn bị fail: mỗi cái nói rõ quy ước nào bị vi phạm và ở dòng nào.

Gợi ý cho header: test case **TC-9600 — The Customer column shows the order's customer**; rule: *a column added to the grid is drawn, and the panel shows the same order's Customer*; out of scope: *the column order, the other dashboards*.

## Kiểm tra ẩn

- Một bộ kiểm tra convention đọc file của bạn: header (`TC-…`, `Rule:`, `Out of scope:`), message cho mọi `expect`, ngân sách `test.setTimeout`.
- Luật: có `automatedOn('practice-test')`; `removeGridColumn` nằm trong `finally` qua `restoreQuietly`; không `waitForTimeout`.
- Bố cục cột dùng chung được trả lại như lúc đầu.
