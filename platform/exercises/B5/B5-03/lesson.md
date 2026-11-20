# B5-03 — Debug: link nuốt cú click đầu tiên

Bài **debug**. Trang Order tracker có link **Open order SO-10042**. Người dùng thật hay kể: "phải bấm hai lần mới chịu chạy". Lý do là app chưa gắn xong bộ điều hướng (router) khi cú click đầu tới. Spec của đồng nghiệp bấm **một** lần rồi chờ URL đổi.

## Đọc log

```
Error: expect(page).toHaveURL(expected) failed
Expected pattern: /view=order/
Received string:  "http://localhost:…/"
Timeout: 5000ms
```

Hãy tự hỏi:

1. Dòng nào fail? → `toHaveURL`, **không phải** `click()`. Click đã chạy xong mà không lỗi.
2. `click()` xong mà không lỗi nghĩa là gì? → Playwright **đã bấm được** link (link có thật, hiển thị, enabled).
3. Vậy vì sao URL không đổi? → App **nhận** cú click nhưng **không làm gì**. Mở screenshot lúc fail: trang vẫn là Order tracker, link vẫn nằm đó.

Chờ lâu hơn (`timeout: 30_000`, `waitForTimeout`) **không** giúp gì: cú click đó đã mất rồi.

## Cách sửa ở bài này

Bấm, cho URL một khoảng ngắn để đổi; **chưa đổi thì bấm lại**:

```ts
await link.click();
try {
  await expect(page).toHaveURL(/view=order/, { timeout: 2_000 });
} catch {
  await link.click();                          // lần đầu bị nuốt: bấm lại
  await expect(page).toHaveURL(/view=order/);
}
```

[A] `try { … } catch { … }`: nếu khối `try` ném lỗi thì khối `catch` chạy. Bài sau (B5-04) sẽ viết lại ý này gọn và tổng quát hơn bằng `toPass`.

## Đề bài

1. Chạy starter, đọc log như trên.
2. Sửa để test bấm lại khi URL chưa đổi (như mẫu trên).
3. Khẳng định trang đơn hàng đã mở: `#order-key` là `SO-10042`.
4. Trả lời quiz.

## Kiểm tra ẩn

- Cú click đầu bị nuốt; trang đơn hàng được mở **đúng một lần**.
- Luật: không dùng `waitForTimeout`, `dblclick`, hay `page.goto` thẳng tới trang đơn.
