# C2-09 — Di chuột, cuộn canvas và tránh popover che nút

Bài này gom 3 thao tác chuột còn lại hay dùng với canvas grid.

## 1. Popover của tiêu đề cột

Rê chuột lên tiêu đề cột sẽ hiện một **popover** mô tả cột. Popover này là con của ô tiêu đề và nằm **đè lên thanh công cụ** phía trên.

Khi chuột còn ở trên popover thì app vẫn coi là đang hover tiêu đề, nên popover **không đóng**. Một lệnh `click()` vào nút Export lúc này sẽ chờ hết thời gian với lỗi *"… intercepts pointer events"*: popover đang nhận cú click thay cho nút.

Cách sửa: **đưa chuột ra chỗ khác** trước khi bấm.

```ts
await page.mouse.move(5, 700);   // [B] move the pointer away
// or the kit helper, which does the same thing:
await parkPointer(page);         // [C]
```

> Không dùng `click({ force: true })` để "ép" click xuyên qua. Người dùng thật không làm được vậy, và test sẽ che mất một vấn đề có thật.

## 2. Cuộn canvas

Canvas chỉ vẽ phần đang nhìn thấy (8 hàng, 5 cột). Dữ liệu còn lại chỉ hiện khi **cuộn**, mà không có thanh cuộn HTML nào để kéo. Phải gửi sự kiện bánh xe chuột khi con trỏ đang **nằm trên canvas**:

```ts
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.wheel(0, 200);     // down
await page.mouse.wheel(1200, 0);    // right
```

## 3. Bằng chứng: [C] `attachStepShot(page, step, name)`

Hàm này chụp màn hình và đính vào kết quả test với tên `step-<số> — <tên>`, để người đọc báo cáo thấy đúng phần đã cuộn tới.

## Đề bài

1. Hover tiêu đề cột **Active Stage** và kiểm tra popover (`getByRole('tooltip')`) có chứa `the stage the order is currently in`.
2. Đưa chuột ra chỗ khác, rồi bấm **Export**.
3. Cuộn canvas xuống, chụp `attachStepShot(page, 1, 'scrolled down')`.
4. Cuộn sang phải, chụp `attachStepShot(page, 2, 'scrolled right')`.

## Kiểm tra ẩn

- Export đã được bấm thật.
- Canvas đã được cuộn xuống và sang phải.
- Có screenshot đặt tên theo step.
