# B3-09 — `keyboard.press('Escape')`: đóng modal và mất rule chưa lưu

Người dùng hay nhấn **Escape** để "thoát" một menu hay popup. Nhưng **Escape đóng cái gì** là do từng app quyết định. Trong Advanced Filter của Mini Ops, Escape **đóng cả modal** và **bỏ** mọi rule chưa lưu. Một spec định "nhấn Escape để đóng dropdown rồi bấm Save" sẽ mất trắng dữ liệu.

## Khái niệm

[B] `page.keyboard.press('Escape')` nhấn phím vào phần tử đang có focus; sự kiện phím "nổi bọt" (bubble — lan dần lên các phần tử cha) tới tận `document`, nơi app thường lắng nghe phím tắt toàn trang.

[B] `expect(locator).toBeHidden()` chờ tới khi phần tử **biến mất** (không còn trong DOM hoặc không hiển thị). [B] `expect(locator).toHaveCount(0)` chờ tới khi **không còn** phần tử nào khớp.

```ts
await page.keyboard.press('Escape');
await expect(page.getByRole('dialog')).toBeHidden();      // the modal is gone
```

Bài học: sau một phím có tác dụng "toàn cục", luôn **khẳng định** trạng thái mình mong đợi.

## Đề bài

1. Mở funnel, **Add Rule**, chọn property **Plant**, tick **B200** (đã viết sẵn — rule chưa lưu).
2. Nhấn **Escape** bằng `page.keyboard.press`. Kiểm tra modal đã đóng (`toBeHidden`).
3. Mở lại funnel. Kiểm tra modal có **0** `.rule-entry` — rule chưa lưu đã mất.
4. Thêm lại rule Plant · B200 (gọi lại hàm `addPlantRule` có sẵn) và bấm **Save**.
5. Trả lời quiz.

## Kiểm tra ẩn

- Luật: có `keyboard.press('Escape')`; không bấm nút "Cancel".
- Bộ lọc chỉ được lưu **một lần**, với đúng một rule `Plant` · `Is` · `[B200]`.
