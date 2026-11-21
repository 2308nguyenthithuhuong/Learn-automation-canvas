---
id: pw-auto-waiting
title: Auto-waiting — Playwright tự chờ phần tử sẵn sàng trước khi thao tác
cat: B
summary: Trước mỗi hành động Playwright tự kiểm tra phần tử có mặt, hiển thị, đứng yên, nhận được chuột và được bật, thử lại tới actionTimeout.
related: pw-click, pw-fill, pw-timeouts, pw-web-first-assertions, pw-wait-for, pw-reading-errors
---

## Là gì

Ứng dụng web luôn **chậm hơn code test**: nút xuất hiện sau khi API trả lời, menu trượt ra mất 200 ms, nút "Save" chỉ bật khi form hợp lệ. Nếu test bấm ngay, nó sẽ bấm vào khoảng không.

Playwright giải quyết bằng **auto-waiting** (tự chờ): mỗi hành động (`click`, `fill`, `check`, `hover`…) **thử đi thử lại** các kiểm tra sau, cho tới khi tất cả đạt hoặc hết thời gian:

| Kiểm tra | Nghĩa |
|---|---|
| **Attached** | phần tử có trong DOM |
| **Visible** | có kích thước, không bị ẩn |
| **Stable** | đứng yên (không đang chạy hiệu ứng di chuyển) |
| **Receives events** | điểm bấm không bị phần tử khác che |
| **Enabled** | không bị `disabled` |
| **Editable** | (riêng `fill`) ô sửa được, không `readonly` |

Thời gian chờ tối đa là **`actionTimeout`** trong `use` của config (project luyện tập: 5 s), hoặc `{ timeout }` của riêng lần gọi.

## Cú pháp

Bạn không phải viết gì thêm — chỉ cần `await` hành động:

```ts
await locator.click();                    // tự chờ tới actionTimeout
await locator.click({ timeout: 10_000 }); // đổi thời gian chờ cho lần này
```

```ts
// playwright.config.ts
export default defineConfig({
  use: { actionTimeout: 5_000 },   // mọi click/fill/... chờ tối đa 5 s
});
```

## Ví dụ

```ts
await page.goto('/');
// Nút xuất hiện sau 1,5 s khi dữ liệu tải xong — không cần chờ thủ công:
await page.getByRole('button', { name: 'Refresh' }).click();
```

Phần tử cần **biến mất** hay dữ liệu cần **đúng** thì auto-waiting của hành động không lo — dùng assertion web-first:

```ts
await expect(page.locator('.loading')).toHaveCount(0);    // chờ hết spinner
await expect(page.locator('#status')).toHaveText('Saved'); // chờ nội dung đúng
```

## Những gì KHÔNG tự chờ

- Đọc giá trị: `textContent()`, `innerText()`, `count()`, `isVisible()`.
- Assertion trên giá trị thường: `expect(value).toBe(...)`.
- Code chạy trong trình duyệt bằng `page.evaluate`.

Với những thứ này, hãy chờ bằng [assertion web-first](#/syntax/pw-web-first-assertions), [`waitFor`](#/syntax/pw-wait-for) hoặc [`expect.poll`](#/syntax/pw-expect-poll).

## Lỗi hay gặp

- **Chèn `page.waitForTimeout(2000)` trước mỗi click "cho chắc"**: thừa (click đã tự chờ), làm test chậm, mà vẫn không chắc. Xoá đi.
- **Tăng `actionTimeout` lên 60 s để hết lỗi**: nếu phần tử không bao giờ sẵn sàng, bạn chỉ chờ lâu hơn rồi vẫn fail. Đọc call log để biết kiểm tra nào không đạt (xem [pw-click](#/syntax/pw-click)).
- **Nghĩ rằng auto-waiting chờ dữ liệu đúng**: click chờ *nút* sẵn sàng, không chờ *bảng* có dữ liệu mới. Sau hành động, khẳng định kết quả bằng `await expect(...)`.
- **`force: true`**: tắt các kiểm tra trên; chỉ dùng khi bạn hiểu rõ vì sao.
