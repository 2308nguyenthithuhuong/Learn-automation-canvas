# C5-09 — submitActionTryingEachReason: thử từng Reason tới khi được chấp nhận

Test case ghi "Reason: Tender". Nhưng **server** mới quyết định Reason nào hợp với đơn nào:

- `Tender` chỉ được chấp nhận với đơn **có tender** (ở mock: đơn có số lẻ);
- `Stock Shortage` chỉ được chấp nhận với đơn đang **Pending Confirmation**;
- các Reason khác thì đơn nào cũng được.

Khi Reason bị từ chối, dialog **vẫn mở**, lỗi hiện trong `.action-layout__error`, và hộp xác nhận **không** hiện. Spec chọn cứng "Tender" sẽ fail trên mọi đơn số chẵn, dù mục đích của test (đánh dấu ưu tiên một đơn) chẳng liên quan gì tới tender.

## [C] `submitActionTryingEachReason(page, preferredFirst = [], label = 'Reason')` (`@utils/grid`)

1. Đọc các lựa chọn của dropdown `label` (`actionFormOptions`).
2. Sắp thứ tự thử: trước hết là các Reason trong `preferredFirst` (nếu form có), sau đó là các Reason còn lại.
3. Với từng Reason: chọn, Submit, rồi chờ **một trong hai**: hộp xác nhận, hoặc lỗi trong dialog.
   - hộp xác nhận → bấm Yes, chờ dialog đóng, **trả về** Reason đó;
   - lỗi → thử Reason tiếp theo.
4. Không Reason nào qua thì báo `No Reason was accepted — tried: …`.

```ts
const reason = await submitActionTryingEachReason(page, ['Tender', 'Stock Shortage']);
await expect(page.locator('#toast-container')).toContainText('Mark as prioritized has been applied to SO-10002', { timeout: 20_000 });
```

Helper **không** chờ toast hoàn tất. Nó dừng khi action đã được gửi đi. Bạn tự chờ toast có tên đơn.

> Đây là một kỹ thuật cho dữ liệu mà spec **không** kiểm soát được (ví dụ đơn có sẵn trên môi trường chung). Nếu điều cần kiểm tra **chính là** luật "Tender bị từ chối", thì hãy viết một test riêng để khẳng định lỗi đó.

## Đề bài

Spec mở "Mark as prioritized" trên `SO-10002`.

1. Chạy thử bản có sẵn: nó chọn cứng `Tender`. Đọc lỗi.
2. Thay ba dòng chọn Reason + submit bằng `submitActionTryingEachReason(page, ['Tender', 'Stock Shortage'])`, gán kết quả cho `reason`, và in `accepted reason: <reason>`.
3. Giữ hai assertion cuối: toast của `SO-10002`, và `reason` là `Customer Escalation`.

## Kiểm tra ẩn

- Đúng hai Reason bị từ chối, và server chạy đúng một action với `Customer Escalation`.
- Log có `accepted reason: Customer Escalation`.
